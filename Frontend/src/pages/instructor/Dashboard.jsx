import StatsCards from "../../components/dashboard/StatsCards.jsx";
import LearnerEngagement from "../../components/dashboard/LearnerEngagement.jsx";
import RecentActivity from "../../components/dashboard/RecentActivity.jsx";
import TopCourses from "../../components/dashboard/TopCourses.jsx";
import { useSelector } from "react-redux";
import {
  instructorStats,
  learnerEngagementData,
  recentActivities,
  topCourses,
} from "../../helper/instructor/dashboardData.js";

function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-700 sm:pl-2">Welcome back, {user?.fullName || user?.name}</h1>
      <StatsCards stats={instructorStats} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <LearnerEngagement data={learnerEngagementData} />

        <RecentActivity activities={recentActivities} />
      </div>

      <TopCourses courses={topCourses} />
    </div>
  );
}

export default Dashboard;
