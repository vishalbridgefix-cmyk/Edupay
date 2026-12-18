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
  );//Used for learning page subtitle dynamically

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
      title: "Welcome back, Instructor",
      subtitle: "Here's your teaching activity at a glance.",
    },
    learner: {
      title: "Welcome back, Learner",
      subtitle: "Continue learning and explore your courses.",
    },
  };
  
const currentNavbarContent =
  role === "instructor" &&
  location.pathname === "/instructor/earnings"
    ? {
        title: "Earnings & Analytics",
        subtitle: "Track revenue, payouts and course performance.",
      }
    : role === "learner" &&
        location.pathname === "/learner/explore-courses"
      ? {
          title: "Explore courses",
          subtitle:
            "Discover your next skill and learn from industry experts.",
        }
      : role === "learner" &&
          location.pathname === "/learner/my-learning"
        ? {
            title: "My Learning",
            subtitle: learningSubtitle,
          }
        : role === "learner" &&
            location.pathname === "/learner/assignments"
          ? {
              title: "Assignments & grades",
              subtitle:
                "Track deadlines, submit your work and review instructor feedback.",
            }
          : navbarContent[role];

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
            role === "learner" &&
            [
              "Welcome back, Learner",
              "Explore courses",
              "My Learning",
              "Assignments & grades",
            ].includes(currentNavbarContent?.title)
          }
          keepTitleOnOneLineOnMobile={
            role === "learner" &&
            ["Explore courses", "My Learning", "Assignments & grades"].includes(
              currentNavbarContent?.title,
            )
          }
          hideSearchOnMobile={
            role === "learner" &&
            [
              "/learner/explore-courses",
              "/learner/my-learning",
              "/learner/assignments",
            ].includes(
              location.pathname,
            )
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
