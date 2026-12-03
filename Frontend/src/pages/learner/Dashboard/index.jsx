
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CalendarDays } from "lucide-react";

import {
  fetchDashboardOverview,
  fetchContinueLearning,
  fetchUpcomingSchedule,
  fetchRecommendedCourses,
} from "../../../store/slice/learnerSlice";

import EmptyState from "./Sub Component/EmptyState.jsx";
import SectionHeading from "./Sub Component/SectionHeading.jsx";
import ContinueLearningCard from "./Sub Component/ContinueLearningCard.jsx";
import ScheduleItem from "./Sub Component/ScheduleItem.jsx";
import RecommendedCourseCard from "./Sub Component/RecommendedCourseCard.jsx";
import LearnerJourneyBanner from "./Sub Component/LearnerJourneyBanner.jsx";
import StatCard from "./Sub Component/StatCard.jsx";

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    overview,
    continueLearning,
    upcomingSchedule,
    recommendedCourses,

    overviewLoading,
    continueLearningLoading,
    upcomingScheduleLoading,
    recommendedLoading,

    overviewError,
    continueLearningError,
    upcomingScheduleError,
    recommendedError,
  } = useSelector((state) => state.learner);

  // Fetch all dashboard APIs
  useEffect(() => {
    dispatch(fetchDashboardOverview());
    dispatch(fetchContinueLearning());
    dispatch(fetchUpcomingSchedule());
    dispatch(fetchRecommendedCourses());
  }, [dispatch]);

  const handleContinueLearning = () => {
    navigate("/learner/my-learning");
  };

  const handleResumeCourse = (course) => {
    console.log("Resume course:", course.courseId);
  };

  const handleSelectRecommendedCourse = (course) => {
    console.log("Selected course:", course.courseId);
    navigate("/learner/explore-courses");
  };

  // Map Continue Learning API response
  const formattedContinueLearning = continueLearning.map((course) => ({
    ...course,
    category: course.courseCategory,
    progress: course.learningProgress,
  }));

  // Map Recommended Courses API response
  const formattedRecommendedCourses = recommendedCourses.map((course) => ({
    ...course,
    category: course.courseCategory,
    rating: course.courseRating,
    studentsCount: course.learnerCount,
  }));

  return (
    <div className="w-full min-w-0 space-y-5 pb-2 xl:space-y-5">

      <LearnerJourneyBanner onContinue={handleContinueLearning} />

      {/* Overview Statistics */}
      <section>
        <SectionHeading title="Your overview" />

        {overviewLoading && !overview ? (
          <p className="text-sm text-gray-500">
            Loading overview...
          </p>
        ) : overviewError ? (
          <p className="text-sm text-red-500">
            {overviewError}
          </p>
        ) : overview ? (
          <StatCard
            stats={{
              coursesInProgress: overview.coursesInProgress,
              totalHoursLearned: overview.totalHoursLearned,
              completedCourses: overview.completedCourses,
              currentStreak: overview.currentLearningStreak,
            }}
          />
        ) : null}
      </section>

      {/* Continue Learning and Upcoming Schedule */}
      <section>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.8fr_1fr]">

          {/* Continue Learning */}
          <div className="min-w-0">
            <SectionHeading
              title="Continue learning"
              action="View all"
              onActionClick={() =>
                navigate("/learner/my-learning")
              }
            />

            {continueLearningLoading ? (
              <p className="text-sm text-gray-500">
                Loading courses...
              </p>
            ) : continueLearningError ? (
              <p className="text-sm text-red-500">
                {continueLearningError}
              </p>
            ) : formattedContinueLearning.length === 0 ? (
              <EmptyState message="No courses in progress yet." />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {formattedContinueLearning.map((course) => (
                  <ContinueLearningCard
                    key={course.courseId}
                    course={course}
                    onResume={handleResumeCourse}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Schedule */}
          <div className="min-w-0">
            <SectionHeading
              title="Upcoming schedule"
              action="View all"
              onActionClick={() =>
                navigate("/learner/schedule")
              }
            />

            <div className="min-h-[220px] rounded-xl border border-gray-200 bg-white p-4 sm:p-5">

              <div className="mb-4 flex items-center gap-2">
                <CalendarDays
                  size={16}
                  className="text-violet-600"
                />

                <p className="text-xs font-semibold text-gray-400">
                  UPCOMING SESSIONS
                </p>
              </div>

              {upcomingScheduleLoading ? (
                <p className="text-sm text-gray-500">
                  Loading schedule...
                </p>
              ) : upcomingScheduleError ? (
                <p className="text-sm text-red-500">
                  {upcomingScheduleError}
                </p>
              ) : upcomingSchedule.length === 0 ? (
                <EmptyState message="No upcoming sessions." />
              ) : (
                <div className="space-y-4">
                  {upcomingSchedule.map((session) => (
                    <ScheduleItem
                      key={session.sessionId}
                      session={session}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* Recommended Courses */}
      <section>
        <SectionHeading
          title="Recommended for you"
          action="Explore all"
          onActionClick={() =>
            navigate("/learner/explore-courses")
          }
        />

        {recommendedLoading ? (
          <p className="text-sm text-gray-500">
            Loading recommended courses...
          </p>
        ) : recommendedError ? (
          <p className="text-sm text-red-500">
            {recommendedError}
          </p>
        ) : formattedRecommendedCourses.length === 0 ? (
          <EmptyState message="No recommended courses available." />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {formattedRecommendedCourses.map((course) => (
              <RecommendedCourseCard
                key={course.courseId}
                course={course}
                onSelect={handleSelectRecommendedCourse}
              />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default Dashboard;
