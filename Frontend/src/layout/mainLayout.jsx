
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";
import { getNavigation } from "../helper/Navigation";

import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../store/slice/authSlice";

function MainLayout({ role }) {
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Get navigation according to user role
  const navigation = getNavigation(role);

  // Logout handler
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
      title: `Welcome back, ${user?.name || "Learner"}!`,
      subtitle:
        "Continue your learning journey and achieve your goals.",
    },
  };
  const currentNavbarContent =
    role === "learner" && location.pathname === "/learner/explore-courses"
      ? {
          title: "Explore courses",
          subtitle:
            "Discover your next skill and learn from industry experts.",
        }
      : navbarContent[role];

  return (
    <div className="flex min-h-screen w-full bg-[#f5f5f5]">

      {/* Sidebar */}
      <Sidebar
        navigation={navigation}
        user={user}
      />

      {/* Main Content */}
      <div className="ml-16 sm:ml-56 lg:ml-65 flex-1 min-w-0 p-3 sm:p-5">

        {/* Navbar */}
        <Navbar
          user={user}
          title={currentNavbarContent?.title}
          subtitle={currentNavbarContent?.subtitle}
          onLogout={handleLogout}
        />

        <main className="mt-4 w-full min-w-0">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default MainLayout;
