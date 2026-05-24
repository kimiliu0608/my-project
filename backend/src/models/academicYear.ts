import mongoose, { Schema, Document } from "mongoose";

export interface IAcademicYear extends Document {
  name: string; // "2024-2025"
  fromYear: Date; // "2024-09-01"
  toYear: Date; // "2025-06-30"
  isCurrent: boolean; // true/false
  term?: string; // e.g "semester 1" "semester 2" "semester 3"
  createdAt?: Date;
  updatedAt?: Date;
}

enum Term {
  SEMESTER_1 = "semester 1",
  SEMESTER_2 = "semester 2",
  SEMESTER_3 = "semester 3",
}

const academicYearSchema = new Schema(
  {
    name: { type: String, required: true },
    fromYear: { type: Date, required: true },
    toYear: { type: Date, required: true },
    isCurrent: { type: Boolean, default: false },
    term: {
      type: String,
      enum: Object.values(Term),
      default: Term.SEMESTER_1,
    },
  },
  { timestamps: true },
);

export default mongoose.model<IAcademicYear>(
  "AcademicYear",
  academicYearSchema,
);
