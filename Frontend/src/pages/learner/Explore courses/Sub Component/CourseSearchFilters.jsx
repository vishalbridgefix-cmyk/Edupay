import { Search, SlidersHorizontal } from "lucide-react";

import FormInput from "../../../../components/auth/FormInput";

function FilterSelect({ id, label, value, onChange, options, className }) {
  return (
    <>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={className}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </>
  );
}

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
      <div className="relative min-w-0 flex-1">
        <Search
          size={14}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-gray-400"
        />
        <FormInput
          name="course-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search courses, topics, instructors..."
          aria-label="Search courses"
          className="w-full"
          inputClassName="!h-9 !rounded-lg !border-gray-100 !bg-white !px-3 !py-0 !pl-9 !text-xs !text-gray-700 !outline-none !transition-none placeholder:!text-gray-400 focus:!border-violet-300 focus:!ring-0"
        />
      </div>

      <div className="flex items-center gap-2">
        <FilterSelect
          id="course-category"
          label="Filter by category"
          value={category}
          onChange={onCategoryChange}
          className="h-9 min-w-0 flex-1 rounded-full bg-[#f0edff] px-3 text-xs font-medium text-violet-600 outline-none sm:flex-none"
          options={[
            "All categories",
            "Development",
            "Design",
            "Data",
            "Business",
          ]}
        />

        <FilterSelect
          id="course-level"
          label="Filter by level"
          value={level}
          onChange={onLevelChange}
          className="h-9 min-w-0 flex-1 rounded-full bg-[#f7f7fb] px-3 text-xs font-medium text-gray-500 outline-none sm:flex-none"
          options={["All levels", "Beginner", "Intermediate", "Advanced"]}
        />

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
