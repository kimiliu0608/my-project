import { inngest } from "../inngest";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import Class from "../models/class";
import User from "../models/user";
import Timetable from "../models/timetable";
import Exam from "../models/exam";
import { NonRetriableError } from "inngest";
import ReportCard from "../models/ReportCard";
import { sendCustomEmail, sendReportCardEmail } from "../utils/mailer";
import Submission from "../models/Submission";

interface GenSettings {
  startTime: string;
  endTime: string;
  periods: number;
}

// generate time Timetable
export const generateTimetable = inngest.createFunction(
  { id: "generate-timetable-ai" }, // Unique Function ID
  { event: "timetable/generate" }, // The event name we will trigger
  async ({ event, step }) => {
    const { classId, academicYearId, settings } = event.data as {
      classId: string;
      academicYearId: string;
      settings: GenSettings;
    };

    // STEP 1: Fetch Data (Class, Subjects, Teachers)
    const contextData = await step.run("fetch-class-context", async () => {
      // 1. Fetch Class
      const classData = await Class.findById(classId).populate("subjects");
      if (!classData) throw new Error("Class not found");

      // 2. Fetch Teachers
      const allTeachers = await User.find({ role: "teacher" });

      // 3. Filter Qualified Teachers
      // Logic: Teacher MUST have the subject ID in their 'teacherSubjects' array
      const classSubjectIds = classData.subjects.map((s: any) =>
        s._id.toString(),
      );

      const qualifiedTeachers = allTeachers
        .filter((teacher) => {
          if (!teacher.teacherSubjects) return false;
          return teacher.teacherSubjects.some((subId) =>
            classSubjectIds.includes(subId.toString()),
          );
        })
        .map((t) => ({
          id: t._id,
          name: t.name,
          subjects: t.teacherSubjects, // Critical for AI logic
        }));

      const subjectsPayload = classData.subjects.map((s: any) => ({
        id: s._id,
        name: s.name,
        code: s.code,
      }));

      return {
        className: classData.name,
        subjects: subjectsPayload,
        teachers: qualifiedTeachers,
      };
    });

    // STEP 2: Generate with AI (The slow part)
    const aiSchedule = await step.run("generate-with-gemini", async () => {
      const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      if (!apiKey) {
        throw new NonRetriableError("GOOGLE_GENERATIVE_AI_API_KEY is missing");
      }

      const allTimetables = await Timetable.find({
        academicYear: academicYearId,
      });

      const prompt = `
        You are a school scheduler. Generate a weekly timetable (Monday to Friday).

        CONTEXT:
        - Class: ${contextData.className}
        - Hours: ${settings.startTime} to ${settings.endTime} (${
          settings.periods
        } periods/day).

        RESOURCES:
        - Subjects: ${JSON.stringify(contextData.subjects)}
        - Teachers: ${JSON.stringify(contextData.teachers)}
        - Other Timetables: ${JSON.stringify(allTimetables)}

        STRICT RULES:
        1. Assign a Teacher to every Subject period.
        2. Teacher MUST have the subject ID in their list.
        3. Break Time/Free Period after every 2 periods(10 minutes), Lunch Time after 5 periods(at 12:00)(30 minutes).
        4. Avoid clashes with other classes(teacher can't be in two classes at the same time).
        5. Output strict JSON only. Schema:
           {
             "schedule": [
               {
                 "day": "Monday",
                 "periods": [
                   { "subject": "SUBJECT_ID", "teacher": "TEACHER_ID", "startTime": "HH:MM", "endTime": "HH:MM" }
                 ]
               }
             ]
           }
      `;

      const google = createGoogleGenerativeAI({
        apiKey: apiKey,
      });
      const activeModel = google("gemini-3-flash-preview");

      const { text } = await generateText({
        model: activeModel,
        prompt: prompt,
      });

      // Clean markdown
      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "");
      return JSON.parse(cleanJson);
    });

    // STEP 3: Save to Database
    await step.run("save-timetable", async () => {
      // Delete existing to avoid duplicates
      await Timetable.findOneAndDelete({
        class: classId,
        academicYear: academicYearId,
      });

      await Timetable.create({
        class: classId,
        academicYear: academicYearId,
        schedule: aiSchedule.schedule,
      });

      return { success: true, classId };
    });

    return { message: "Timetable generated successfully" };
  },
);

// generate exam
export const generateExamFunction = inngest.createFunction(
  { id: "generate-exam-ai" },
  { event: "exam/generate" },
  async ({ event, step }) => {
    const { examId, topic, subjectName, difficulty, count } = event.data;

    // STEP 1: Generate Questions using Gemini
    const generatedData = await step.run("generate-questions-ai", async () => {
      const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      if (!apiKey) {
        throw new NonRetriableError("GOOGLE_GENERATIVE_AI_API_KEY is missing");
      }
      const prompt = `
        You are a strict teacher. Create a JSON array of ${count} multiple-choice questions for a high school exam.

        CONTEXT:
        - Subject: ${subjectName}
        - Topic: ${topic}
        - Difficulty: ${difficulty}

        STRICT JSON SCHEMA (Array of Objects):
        [
          {
            "questionText": "Question string",
            "type": "MCQ",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "The exact string of the correct option",
            "points": 1
          }
        ]

        RULES:
        1. Output ONLY raw JSON. No Markdown.
        2. Ensure correct answer matches one of the options exactly.
      `;

      const google = createGoogleGenerativeAI({
        apiKey: apiKey,
      });
      const activeModel = google("gemini-3-flash-preview");

      const { text } = await generateText({
        model: activeModel,
        prompt: prompt,
      });

      // Sanitize JSON
      const cleanJson = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      return JSON.parse(cleanJson);
    });

    // STEP 2: Save Questions to the Database
    await step.run("save-to-db", async () => {
      const exam = await Exam.findById(examId);

      if (!exam) {
        throw new Error(`Exam ${examId} not found`);
      }

      // Update the exam with the new questions
      exam.questions = generatedData;
      exam.isActive = false; // Keep it inactive until teacher reviews it

      await exam.save();

      return { success: true, count: generatedData.length };
    });

    return { message: "Exam generated successfully", examId };
  },
);

// handle submission inside inngest
// Important because we don't want the student's submission to be have issues
// with server timeouts or other problems
export const handleExamSubmission = inngest.createFunction(
  { id: "Handle-Exam-Submission" },
  { event: "exam/submit" }, //name
  async ({ event, step }) => {
    const { examId, studentId, answers } = event.data;

    await step.run("process-exam-submission", async () => {
      // 1. Check if already submitted
      const existingSubmission = await Submission.findOne({
        exam: examId,
        student: studentId,
      });
      if (existingSubmission) {
        throw new NonRetriableError("Exam already submitted");
      }

      // 2. Fetch full exam (with answers)
      const exam = await Exam.findById(examId).select(
        "+questions.correctAnswer",
      );
      if (!exam) {
        throw new NonRetriableError(`Exam ${examId} not found`);
      }

      // 3. Calculate Score
      let score = 0;
      let totalPoints = 0;

      exam.questions.forEach((question) => {
        totalPoints += question.points;
        const studentAns = answers.find(
          (a: any) => a.questionId === question._id.toString(),
        );
        if (studentAns && studentAns.answer === question.correctAnswer) {
          score += question.points;
        }
      });

      // 4. Save Submission
      await Submission.create({
        exam: examId,
        student: studentId,
        answers,
        score,
      });
    });
    return { message: "Exam submitted successfully" };
  },
);

const calculateGrade = (score: number) => {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 50) return "D";
  return "F";
};

export const generateReportCardsFunction = inngest.createFunction(
  { id: "generate-report-cards-batch", retries: 2 },
  { event: "reports/generate-batch" },
  async ({ event, step }) => {
    const { classId, term } = event.data;

    // 1. Fetch Students
    const students = await step.run("fetch-students", async () => {
      return await User.find({ studentClass: classId, role: "student" });
    });

    if (students.length === 0)
      throw new NonRetriableError("No students found in class");

    let processedCount = 0;

    // 2. Process Each Student
    for (const student of students) {
      await step.run(`process-${student._id}`, async () => {
        // A. Fetch all submissions for this student
        // In a real app, filter by date range for the Term
        const submissions = await Submission.find({
          student: student._id,
        }).populate({ path: "exam", populate: { path: "subject" } });

        // B. Calculate Subject Averages
        const subjectMap: any = {};
        submissions.forEach((sub: any) => {
          if (!sub.exam?.subject) return;
          const subName = sub.exam.subject.name;

          if (!subjectMap[subName])
            subjectMap[subName] = { total: 0, count: 0 };
          subjectMap[subName].total += sub.score;
          subjectMap[subName].count += 1;
        });

        const results = Object.keys(subjectMap).map((name) => {
          const avg = Math.round(
            subjectMap[name].total / subjectMap[name].count,
          );
          return {
            subjectName: name,
            score: avg,
            grade: calculateGrade(avg),
            remarks: avg >= 50 ? "Pass" : "Fail",
          };
        });

        // C. Calculate Totals
        const totalScore = results.reduce((acc, curr) => acc + curr.score, 0);
        const averageScore =
          results.length > 0 ? Math.round(totalScore / results.length) : 0;

        // D. Create/Update Report Card
        const report = await ReportCard.findOneAndUpdate(
          { student: student._id, term },
          {
            student: student._id,
            class: classId,
            term,
            results,
            totalScore,
            averageScore,
            attendance: 95, // Mock attendance for now
            teacherComment:
              averageScore > 50 ? "Good performance." : "Needs improvement.",
            generatedAt: new Date(),
          },
          { upsert: true, new: true },
        );

        // E. Send Email
        if (student.email) {
          try {
            await sendReportCardEmail(student.email, student.name, report);
          } catch (e) {
            console.error(`Failed to send email to ${student.email}`);
          }
        }

        return report._id;
      });
      processedCount++;
    }

    return { message: `Generated ${processedCount} reports` };
  },
);

export const sendCustomEmailFunction = inngest.createFunction(
  { id: "send-custom-email" },
  { event: "email/send-custom" },
  async ({ event, step }) => {
    const { subject, content, role } = event.data;

    const users = await step.run("fetch-users", async () => {
      return await User.find({ role });
    });

    if (users.length === 0)
      throw new NonRetriableError("No students found in class");

    let processedCount = 0;

    // 2. Process Each Student
    for (const user of users) {
      await step.run("send-email", async () => {
        // Reuse existing mailer utility
        await sendCustomEmail(user.email, subject, content);
      });
      processedCount++;
    }
    return { message: "Custom email sent successfully" };
  },
);
