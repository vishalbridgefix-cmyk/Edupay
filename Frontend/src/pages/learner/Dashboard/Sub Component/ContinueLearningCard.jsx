import { BookOpen, Play } from "lucide-react";
import { Link } from "react-router-dom";

function ContinueLearningCard({ course }) {
  const theme =
    course?.category?.toLowerCase() === "development"
      ? "bg-[#ded9ff]"
      : "bg-[#fce3ee]";

  return (
    <Link
      to="/learner/my-learning"
      state={{ courseId: course?.courseId }}
      aria-label={
        course?.enrollmentStatus === "Completed"
          ? `View completed course ${course?.courseTitle}`
          : `Continue learning ${course?.courseTitle}`
      }
      className="block min-w-0 rounded-xl border border-gray-200 bg-white p-3 mx-1 text-left transition hover:shadow-sm"
    >
      {/* Course Thumbnail */}
      <div
        className={`relative h-[120px] overflow-hidden rounded-lg sm:h-[140px] ${theme}`}
      >
        {course?.courseThumbnail ? (
          <img
            src={course?.courseThumbnail}
            alt={course?.courseTitle || "Course thumbnail"}
            className="h-full w-full object-cover"
          />
        ) : (
          <>
            <div className="absolute left-3 top-4 space-y-2">
              <div className="h-2.5 w-[85px] rounded-full bg-white" />
              <div className="h-2 w-[55px] rounded-full bg-white" />
            </div>

            <div className="absolute right-5 top-4 h-12 w-12 rounded-full bg-white" />
            <div className="absolute right-2 top-8 h-9 w-9 rounded-full bg-white/80" />
          </>
        )}
      </div>

      <div className="px-1 pt-3">
        <span className="inline-block rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-600">
          {course?.category || "General"}
        </span>

        <h3 className="mt-2 truncate text-sm font-semibold text-[#25213d]">
          {course?.courseTitle}
        </h3>

        <p className="mt-1.5 truncate text-xs text-gray-500">
          {course?.instructorName || "Instructor"}
          <span className="mx-1">·</span>
          {course?.totalLessons ?? 0} lessons
        </p>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-[#7054ed]"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, Number(course?.progress) || 0),
              )}%`,
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-400">
            {course?.progress ?? 0}% completed
          </span>

          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-violet-600">
            {course?.enrollmentStatus === "Completed" ? (
              <>
                <BookOpen size={13} />
                View course
              </>
            ) : (
              <>
                <Play size={13} />
                Resume
              </>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ContinueLearningCard;
