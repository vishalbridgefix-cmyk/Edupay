import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import CourseSearchFilters from "./Sub Component/CourseSearchFilters.jsx";
import ExploreCourseCard from "./Sub Component/ExploreCourseCard.jsx";
import ExploreCoursesLoader from "./Sub Component/ExploreCoursesLoader.jsx";

import {
  fetchUnenrolledCourseIds,
  fetchPublishedCourses,
} from "../../../store/slice/learnerSlice";

function ExploreCourses() {
  const dispatch = useDispatch();//use to execute redux actions

  const {
    publishedCourses,
    publishedCoursesLoading,
    publishedCoursesError,
    unenrolledCourseIds,
    unenrolledCourseIdsLoading,
    unenrolledCourseIdsError,
  } = useSelector((state) => state?.learner ?? {});//Using for access the data from redux to learner

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [level, setLevel] = useState("All levels");

  // Fetch Published Courses
  useEffect(() => {
    dispatch(fetchPublishedCourses());
    dispatch(fetchUnenrolledCourseIds());
  }, [dispatch]);

  // Filter Courses
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const unenrolledCourseIdSet = new Set(unenrolledCourseIds);

    return publishedCourses?.filter((course) => {
      if (!unenrolledCourseIdSet.has(String(course?._id))) {
        return false;
      }

      const instructorName =
        course?.instructor?.fullName || course?.instructor?.name || "";

      const matchesSearch =
        !query ||
        [course?.title, course?.category, instructorName]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        category === "All categories" || course?.category === category;

      const matchesLevel =
        level === "All levels" || course?.difficultyLevel === level;

      return matchesSearch && matchesCategory && matchesLevel;
    }) ?? [];
  }, [publishedCourses, unenrolledCourseIds, search, category, level]);

  return (
    <div className="w-full min-w-0 space-y-5 pb-2">
      <CourseSearchFilters
        search={search}
        category={category}
        level={level}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onLevelChange={setLevel}
      />

      <section aria-labelledby="popular-courses-heading">
        <div className="mb-3">
          <h1
            id="popular-courses-heading"
            className="text-lg font-bold text-[#24213d] sm:text-xl"
          >
            Popular courses
          </h1>

          <p className="mt-1 text-xs text-gray-400">
            Hand-picked courses to help you grow your skills.
          </p>
        </div>

        {publishedCoursesLoading || unenrolledCourseIdsLoading ? (
          <ExploreCoursesLoader />
        ) : publishedCoursesError || unenrolledCourseIdsError ? (
          <div className="rounded-xl border border-red-100 bg-white px-4 py-10 text-center text-sm text-red-500">
            {publishedCoursesError || unenrolledCourseIdsError}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <ExploreCourseCard
                key={course?._id}
                course={{
                  ...course,
                  id: course?._id,
                  title: course?.title,
                  category: course?.category,
                  level: course?.difficultyLevel,
                  instructor:
                    course?.instructor?.fullName ||
                    course?.instructor?.name ||
                    "Instructor",
                  price: course?.price,
                  label: course?.difficultyLevel,
                  rating: "—",
                  learners: "—",
                  accent: "bg-violet-50",
                  color: "bg-violet-300",
                }}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-100 bg-white px-4 py-10 text-center text-sm text-gray-500">
            No courses match your search.
          </div>
        )}
      </section>
    </div>
  );
}

export default ExploreCourses;
