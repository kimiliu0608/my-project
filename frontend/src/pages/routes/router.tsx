import { createBrowserRouter } from "react-router"; // Keeping your requested import

// --- Page Imports ---
import Home from "@/pages/Home";
import Login from "@/pages/login";
import Dashboard from "@/pages/Dashboard";
import PrivateRoute from "./PrivateRoute";
import ActivitiesLog from "@/pages/activities-log";

// --- Academics Placeholders ---
import Classes from "@/pages/academics/Classes";
import Subjects from "@/pages/academics/Subjects";
import Timetable from "@/pages/academics/Timetable";
// import Attendance from "@/pages/academics/Attendance";

// --- LMS Placeholders ---
import Assignments from "@/pages/lms/assignments";
import ExamPage from "@/pages/lms/examPage";
import Materials from "@/pages/lms/materials";
import Quizzes from "@/pages/lms/quizzes";

// --- People/Users Placeholders ---
import UserManagementPage from "@/pages/users";

// --- Finance Placeholders ---
// import Fees from "@/pages/finance/Fees";
// import Expenses from "@/pages/finance/Expenses";
// import Salary from "@/pages/finance/Salary";

// --- Settings Placeholders ---
import AcademicYears from "@/pages/settings/academic-years";
// import RolesPermissions from "@/pages/settings/RolesPermissions";

// For now, we reuse 'Home' or a simple <div> for missing pages so the app doesn't crash
const Placeholder = ({ title }: { title: string }) => (
  <div className="p-4">
    <h1 className="text-2xl font-bold mb-4">{title}</h1>
    <p className="text-muted-foreground">This module is under construction.</p>
  </div>
);

export const router = createBrowserRouter([
  {
    children: [
      // ----------------------------------------------------------------------
      // PUBLIC ROUTES
      // ----------------------------------------------------------------------
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },

      // ----------------------------------------------------------------------
      // PROTECTED ROUTES (Wrapped in Sidebar Layout)
      // ----------------------------------------------------------------------
      {
        element: <PrivateRoute />,
        children: [
          // 1. Dashboard
          { path: "dashboard", element: <Dashboard /> },
          { path: "activies-log", element: <ActivitiesLog /> },

          // 2. Academics (SMS)
          { path: "classes", element: <Classes /> }, // Replace with <Classes />
          {
            path: "subjects",
            element: <Subjects />,
          },
          { path: "timetable", element: <Timetable /> },
          { path: "attendance", element: <Placeholder title="Attendance" /> },

          // 3. Learning (LMS)
          { path: "lms/quizzes", element: <Quizzes /> },
          { path: "lms/assignments", element: <Assignments /> },
          { path: "lms/materials", element: <Materials /> },
          { path: "lms/exams/:id", element: <ExamPage /> },

          // 4. People Management
          {
            path: "users/students",
            element: (
              <UserManagementPage
                role="student"
                title="Students"
                description="Manage student directory and class assignments."
              />
            ),
          },
          {
            path: "users/teachers",
            element: (
              <UserManagementPage
                role="teacher"
                title="Teachers"
                description="Manage teaching staff."
              />
            ),
          },
          {
            path: "users/parents",
            element: (
              <UserManagementPage
                role="parent"
                title="Parents"
                description="Manage Parents."
              />
            ),
          },
          {
            path: "users/admins",
            element: (
              <UserManagementPage
                role="admin"
                title="Administrators"
                description="Manage system access and control."
              />
            ),
          },

          // 5. Finance
          {
            path: "finance/fees",
            element: <Placeholder title="Fee Collection" />,
          },
          {
            path: "finance/expenses",
            element: <Placeholder title="Expense Tracking" />,
          },
          { path: "finance/salary", element: <Placeholder title="Payroll" /> },

          // 6. System Settings
          {
            path: "settings/academic-years",
            element: <AcademicYears />,
          },
          {
            path: "settings/general",
            element: <Placeholder title="School Settings" />,
          },
          {
            path: "settings/roles",
            element: <Placeholder title="Roles & Permissions" />,
          },

          // 7. Extra Projects (Sidebar extras)
          {
            path: "library",
            element: <Placeholder title="Library Management" />,
          },
          {
            path: "exams",
            element: <Placeholder title="Examination Control" />,
          },
          { path: "staff", element: <Placeholder title="Staff Portal" /> },
        ],
      },
    ],
  },
]);
