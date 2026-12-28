import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import StatsCards from "../../components/dashboard/StatsCards.jsx";
import LearnerEngagement from "../../components/dashboard/LearnerEngagement.jsx";
import RecentActivity from "../../components/dashboard/RecentActivity.jsx";
import TopCourses from "../../components/dashboard/TopCourses.jsx";
import { fetchInstructorDashboard } from "../../store/slice/instructorSlice";

function Dashboard() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { dashboard } = useSelector((state) => state.instructor);

  useEffect(() => {
    dispatch(fetchInstructorDashboard());
  }, [dispatch]);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-700 sm:pl-2">
        Welcome back, {user?.fullName || user?.name}
      </h1>

      <StatsCards stats={dashboard.stats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <LearnerEngagement data={dashboard.learnerEngagement} />

        <RecentActivity activities={dashboard.recentActivities} />
      </div>

      <TopCourses courses={dashboard.topCourses} />
    </div>
  );
}

export default Dashboard;
