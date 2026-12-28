import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import { getNavigation } from "../helper/Navigation";
import { logoutUser } from "../store/slice/authSlice";

function MainLayout({ role }) {
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [learningSubtitle, setLearningSubtitle] = useState(
    "Choose a course and module to begin.",
  );

  const navigation = getNavigation(role);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navbarContent = {
    admin: {
      title: "Platform overview",
      subtitle: "Monitor platform health, growth and activity.",
    },
    instructor: {
      title: "Dashboard",
      subtitle: "Here's your teaching activity at a glance.",
    },
    learner: {
      title: "Welcome back, Learner",
      subtitle: "Continue learning and explore your courses.",
    },
  };

  const instructorPages = {
    "/instructor/my-courses": {
      title: "My Courses",
      subtitle: "Manage and track your courses.",
    },
    "/instructor/course-builder": {
      title: "Course Builder",
      subtitle: "Create and manage your course content.",
    },
    "/instructor/curriculum/lesson-editor": {
      title: "Lesson editor",
      subtitle:
        "Add lesson content, learning materials and a short knowledge check.",
    },
    "/instructor/curriculum": {
      title: "Curriculum",
      subtitle: "Organize your course modules and lessons.",
    },
    "/instructor/assignments": {
      title: "Assignments & Grading",
      subtitle: "Review assignments and manage grading.",
    },
    "/instructor/learners": {
      title: "Learners",
      subtitle: "View and manage your learners.",
    },
    "/instructor/earnings": {
      title: "Earnings",
      subtitle: "Track your course earnings.",
    },
    "/instructor/messages": {
      title: "Messages",
      subtitle: "Manage your conversations.",
    },
    "/instructor/settings": {
      title: "Settings",
      subtitle: "Manage your account settings.",
    },
  };

  const instructorPage = Object.entries(instructorPages).find(
    ([path]) =>
      location.pathname === path || location.pathname.startsWith(`${path}/`),
  );

  const currentNavbarContent =
    role === "instructor"
      ? instructorPage?.[1] || navbarContent.instructor
      : role === "learner" && location.pathname === "/learner/explore-courses"
        ? {
            title: "Explore courses",
            subtitle:
              "Discover your next skill and learn from industry experts.",
          }
        : role === "learner" && location.pathname === "/learner/my-learning"
          ? {
              title: "My Learning",
              subtitle: learningSubtitle,
            }
        : role === "learner" && location.pathname === "/learner/schedule"
          ? {
              title: "Schedule",
              subtitle: "View and manage your upcoming learning sessions.",
            }
        : role === "learner" && location.pathname === "/learner/certificates"
          ? {
              title: "Certificates & achievements",
              subtitle: "Celebrate your progress with earned certificates and achievement milestones.",
            }
        : role === "learner" && location.pathname === "/learner/settings"
          ? {
              title: "Settings",
              subtitle: "Manage your profile and account information.",
            }
        : role === "learner" && location.pathname === "/learner/messages"
          ? {
              title: "Messages",
              subtitle: "Connect with your instructors and learning community.",
            }
        : role === "instructor" && location.pathname === "/instructor/settings"
          ? {
              title: "Settings",
              subtitle: "Manage your profile and account information.",
            }
        : role === "instructor" && location.pathname === "/instructor/messages"
          ? {
              title: "Messages",
              subtitle: "Connect with your learners and teaching community.",
            }
        : navbarContent[role];
           role === "learner" && location.pathname === "/learner/assignments"
            ? {
                title: "Assignments & grades",
                subtitle:
                  "Track deadlines, submit your work and review instructor feedback.",
              }
            : navbarContent[role];

  const isDashboardPage =
    (role === "learner" && location.pathname === "/learner/dashboard") ||
    (role === "instructor" && location.pathname === "/instructor/dashboard") ||
    (role === "admin" && location.pathname === "/admin/dashboard");

  return (
    <div className="min-h-screen w-full bg-[#f5f5f5]">
      <Sidebar
        navigation={navigation}
        user={user}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="ml-0 min-w-0 p-3 sm:ml-56 sm:p-5 lg:ml-65">
        <Navbar
          user={user}
          title={currentNavbarContent?.title}
          subtitle={currentNavbarContent?.subtitle}
          hideTitleOnMobile={
            role === "learner" &&
            currentNavbarContent?.title === "Welcome back, Learner"
          }
          hideSubtitleOnMobile={
            [
              "Welcome back, Learner",
              "Explore courses",
              "My Learning",
              "Assignments & grades",
              "Schedule",
              "Certificates & achievements",
              "Settings",
              "Messages",
            ].includes(currentNavbarContent?.title)
          }
          keepTitleOnOneLineOnMobile={
            ["Explore courses", "My Learning", "Assignments & grades", "Settings"].includes(
              currentNavbarContent?.title,
            )
          }
          hideSearchOnMobile={
            role === "learner" &&
            [
              "/learner/explore-courses",
              "/learner/my-learning",
              "/learner/assignments",
            ].includes(location.pathname)
          }
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
          onLogout={handleLogout}
        />

        <main className="mt-4 w-full min-w-0">
          <Outlet context={{ setLearningSubtitle }} />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
