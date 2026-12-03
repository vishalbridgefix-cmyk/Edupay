import { Search, SlidersHorizontal } from "lucide-react";

function CourseSearchFilters({
  search,
  category,
  level,
  onSearchChange,
  onCategoryChange,
  onLevelChange,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-3 sm:flex-row sm:items-center sm:gap-2 sm:px-4">
      <label className="relative min-w-0 flex-1">
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <span className="sr-only">Search courses</span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search courses, topics, instructors..."
          className="h-9 w-full rounded-lg border border-gray-100 bg-white pl-9 pr-3 text-xs text-gray-700 outline-none placeholder:text-gray-400 focus:border-violet-300"
        />
      </label>

      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="course-category">
          Filter by category
        </label>
        <select
          id="course-category"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-full bg-[#f0edff] px-3 text-xs font-medium text-violet-600 outline-none sm:flex-none"
        >
          <option value="All categories">All categories</option>
          <option value="Development">Development</option>
          <option value="Design">Design</option>
          <option value="Data">Data</option>
          <option value="Business">Business</option>
        </select>

        <label className="sr-only" htmlFor="course-level">
          Filter by level
        </label>
        <select
          id="course-level"
          value={level}
          onChange={(event) => onLevelChange(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-full bg-[#f7f7fb] px-3 text-xs font-medium text-gray-500 outline-none sm:flex-none"
        >
          <option value="All levels">All levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <div
          aria-hidden="true"
          className="hidden h-9 items-center gap-1.5 rounded-full bg-[#f7f7fb] px-3 text-xs font-medium text-gray-500 sm:flex"
        >
          <SlidersHorizontal size={12} />
          Filter
        </div>
      </div>
    </div>
  );
}

export default CourseSearchFilters;
