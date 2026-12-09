import { Link } from "react-router-dom";

function ExploreCourseCard({ course }) {
  const instructorName =
    typeof course?.instructor === "object"
      ? course?.instructor?.fullName ||
        course?.instructor?.name ||
        "Instructor"
      : course?.instructor || "Instructor";

  return (
    <Link
      to={`/learner/courses/${course?.id}`}
      className="block min-w-0 rounded-xl border border-gray-100 bg-white p-2.5 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-violet-500"
      aria-label={`View course details for ${course?.title}`}
    >
      <div
        className={`relative flex h-[82px] items-center justify-between overflow-hidden rounded-lg px-3 sm:h-[200px] sm:px-4 ${
          course?.thumbnail ? "" : course?.accent
        }`}
      >
        {course?.thumbnail ? (
          <img
            src={course?.thumbnail}
            alt={course?.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <>
            <span className="text-sm font-bold tracking-wide text-violet-500">
              {course?.label}
            </span>

            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white sm:h-11 sm:w-11"
            >
              <span
                className={`h-6 w-6 rounded-full sm:h-7 sm:w-7 ${course?.color}`}
              />
            </span>
          </>
        )}
      </div>

      <div className="px-1 pb-1 pt-2">
        <span className="inline-flex rounded-full bg-[#f0edff] px-2 py-1 text-[10px] font-medium uppercase text-violet-600">
          {course?.category}
        </span>

        <h3 className="mt-1.5 truncate text-m font-semibold text-[#24213d]">
          {course?.title}
        </h3>

        <p className="mt-0.5 truncate text-xs text-gray-500">
          By {instructorName}
        </p>

        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-orange-500">
            {course?.rating} · {course?.learners} learners
          </p>

          <p className="shrink-0 text-m font-bold text-[#24213d]">
            ₹{course?.price}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default ExploreCourseCard;
