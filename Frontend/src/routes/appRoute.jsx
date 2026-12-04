import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRoutes, Navigate } from "react-router-dom";

import secureLocalStorage from "react-secure-storage";
import { restoreAuth } from "../store/slice/authSlice";

import MainLayout from "../layout/mainLayout";
import AuthLayout from "../layout/AuthLayout";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import MyCourses from "../pages/instructor/MyCourses";
import CourseBuilder from "../pages/instructor/CourseBuilder";
import Dashboard from "../pages/instructor/Dashboard";

import Curriculum, {
  CurriculumOverview,
  CurriculumLessonEditor,
} from "../pages/instructor/Curriculum";
function AppRoutes() {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const [authInitialized, setAuthInitialized] = useState(false);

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
          element: <h1>Dashboard Page</h1>,
        },
      ],
    },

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
          path: "my-courses",
          element: <MyCourses />,
        },
        {
          path: "course-builder",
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
      ],
    },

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
          element: <h1>Dashboard Page</h1>,
        },
      ],
    },
  ]);
  if (!authInitialized) {
    return null;
  }

  return routes;
}
export default AppRoutes;
