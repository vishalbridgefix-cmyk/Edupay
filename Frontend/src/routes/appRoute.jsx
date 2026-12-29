import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRoutes, Navigate } from "react-router-dom";
import secureLocalStorage from "react-secure-storage";
import { restoreAuth } from "../store/slice/authSlice";
import MainLayout from "../layout/mainLayout.jsx";
import AuthLayout from "../layout/authLayout.jsx";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import MyCourses from "../pages/instructor/MyCourses";
import CourseBuilder from "../pages/instructor/CourseBuilder";
import Dashboard from "../pages/instructor/Dashboard";
import LearnerDashboard from "../pages/learner/Dashboard/index.jsx";
import ExploreCourses from "../pages/learner/Explore courses/ExploreCourses.jsx";
import CourseDetail from "../pages/learner/Course Detail/CourseDetail.jsx";
import MyLearning from "../pages/learner/My Learning/MyLearning.jsx";
import AssignmentPage from "../pages/learner/Assignments/AssignmentPage.jsx";
import SchedulePage from "../pages/learner/Schedule/SchedulePage.jsx";
import CertificatesPage from "../pages/learner/Certificates/CertificatesPage.jsx";
import Learners from "../pages/instructor/Learners.jsx"
import Curriculum from "../pages/instructor/Curriculum";
import { CurriculumOverview } from "../components/curriculum/CurriculumOverview.jsx";
import { CurriculumLessonEditor } from "../components/curriculum/CurriculumLessonEditor.jsx";
import Settings from "../pages/Settings/Settings.jsx";
import Messages from "../pages/messages/Messages.jsx";
import Earnings from "../pages/instructor/Earnings";

import Assignments from "../pages/instructor/Assignments";
function AppRoutes() {
  const dispatch = useDispatch();

  const { user, token } = useSelector((state) => state.auth);

  const [authInitialized, setAuthInitialized] = useState(false);

  // Restore authentication on page refresh
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = secureLocalStorage.getItem("token");

    dispatch(
      restoreAuth({
        user: user && token ? user : null,
        token: user && token ? token : null,
      }),
    );

    setAuthInitialized(true);
  }, [dispatch]);

  const isAuthenticated = Boolean(user && token);
  const role = user?.role;

  const routes = useRoutes([
    // Authentication routes
    {
      path: "/",
      element: isAuthenticated ? (
        <Navigate to={`/${role}/dashboard`} replace />
      ) : (
        <AuthLayout />
      ),
      children: [
        {
          index: true,
          element: <Login />,
        },
        {
          path: "register",
          element: <Register />,
        },
      ],
    },

    // Learner routes
    {
      path: "/learner",
      element:
        isAuthenticated && role === "learner" ? (
          <MainLayout role="learner" />
        ) : (
          <Navigate to="/" replace />
        ),
      children: [
        {
          path: "dashboard",
          element: <LearnerDashboard />,
        },

        {
          path: "explore-courses",
          element: <ExploreCourses />,
        },
        {
          path: "courses/:courseId",
          element: <CourseDetail />,
        },
        {
          path: "my-learning",
          element: <MyLearning />,
        },
        {
          path: "assignments",
          element: <AssignmentPage />,
        },
        {
          path: "schedule",
          element: <SchedulePage />,
        },
        {
          path: "messages",
          element: <Messages />,
        },
        {
          path: "certificates",
          element: <CertificatesPage />,
        },
        {
          path: "settings",
          element: <Settings />,
        },
      ],
    },

    // Instructor routes
    {
      path: "/instructor",
      element:
        isAuthenticated && role === "instructor" ? (
          <MainLayout role="instructor" />
        ) : (
          <Navigate to="/" replace />
        ),
      children: [
        {
          path: "dashboard",
          element: <Dashboard />,
        },
        {
          path: "earnings",
          element: <Earnings />,
        },

        {
          path: "my-courses",
          element: <MyCourses />,
        },
        {
          path: "learners",
          element: <Learners />,
        },
        {
          path: "messages",
          element: <Messages />,
        },
        {
          path: "assignments",
          element: <Assignments />,
        },
        {
          path: "course-builder",
          element: <CourseBuilder />,
        },
        {
          path: "course-builder/:courseId",
          element: <CourseBuilder />,
        },
        {
          path: "curriculum",
          element: <Curriculum />,
          children: [
            {
              index: true,
              element: <CurriculumOverview />,
            },
            {
              path: "lesson-editor",
              element: <CurriculumLessonEditor />,
            },
          ],
        },
        {
          path: "settings",
          element: <Settings />,
        },
      ],
    },

    // Admin routes
    {
      path: "/admin",
      element:
        isAuthenticated && role === "admin" ? (
          <MainLayout role="admin" />
        ) : (
          <Navigate to="/" replace />
        ),
      children: [
        {
          path: "dashboard",
          element: <h1>Admin Dashboard</h1>,
        },
      ],
    },

    // Fallback route
    {
      path: "*",
      element: <Navigate to="/" replace />,
    },
  ]);
  if (!authInitialized) {
    return null;
  }

  return routes;
}

export default AppRoutes;
