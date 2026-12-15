
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search } from "lucide-react";
import FormInput from "../../components/auth/FormInput";
import StatsCards from "../../components/dashboard/StatsCards";
import { fetchInstructorLearners } from "../../store/slice/instructorSlice";

const progressRanges = {
  "0-25%": [0, 25],
  "26-50%": [26, 50],
  "51-75%": [51, 75],
  "76-100%": [76, 100],
};

function Learners() {
  const dispatch = useDispatch();

  const { learners = [], learnerStats = [] } = useSelector(
    (state) => state?.instructor || {},
  );

  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("All courses");
  const [progress, setProgress] = useState("All progress");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchInstructorLearners(setLoading));
  }, [dispatch]);

  const learnerList = Array.isArray(learners) ? learners : [];

  const courses = [
    ...new Map(
      learnerList.map((item) => [item?.courseId, item?.course]),
    ).entries(),
  ];

  const filteredLearners = learnerList.filter((item) => {
    const name = item?.name || "";
    const email = item?.email || "";
    const itemProgress = Number(item?.progress) || 0;

    const matchesSearch = `${name} ${email}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCourse =
      course === "All courses" || item?.courseId === course;

    const [min, max] = progressRanges[progress] || [0, 100];

    return (
      matchesSearch &&
      matchesCourse &&
      itemProgress >= min &&
      itemProgress <= max
    );
  });

  const formatLastActive = (date) => {
    if (!date) {
      return "Never";
    }

    const lastActive = new Date(date);
    if (Number.isNaN(lastActive.getTime())) {
      return "Never";
    }

    const elapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - lastActive.getTime()) / 1000),
    );

    if (elapsedSeconds < 60) return "Just now";
    if (elapsedSeconds < 3600) {
      const minutes = Math.floor(elapsedSeconds / 60);
      return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
    }
    if (elapsedSeconds < 86400) {
      const hours = Math.floor(elapsedSeconds / 3600);
      return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    }

    const days = Math.floor(elapsedSeconds / 86400);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Your learners</h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage your learners and track their learning progress.
        </p>
      </div>

      <StatsCards stats={learnerStats} />

      <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-gray-800">
            Learner Directory
          </h2>
          <p className="text-[11px] text-gray-400 mt-1">
            View and manage learners enrolled in your courses.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1">
            <FormInput
              name="search"
              placeholder="Search learners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              rightElement={<Search size={16} className="text-gray-400" />}
              inputClassName="py-2.5 text-xs"
            />
          </div>

          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-xs text-gray-600 outline-none focus:border-violet-500 bg-white"
          >
            <option value="All courses">All courses</option>
            {courses.map(([courseId, courseName]) => (
              <option key={courseId} value={courseId}>
                {courseName}
              </option>
            ))}
          </select>

          <select
            value={progress}
            onChange={(e) => setProgress(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-xs text-gray-600 outline-none focus:border-violet-500 bg-white"
          >
            <option value="All progress">All progress</option>
            {Object.keys(progressRanges).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] uppercase text-gray-400">
                {[
                  "Learner",
                  "Course",
                  "Progress",
                  "Last Active",
                  "Status",
                  "Action",
                ].map((item) => (
                  <th key={item} className="py-3 font-medium">
                    {item}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-xs text-gray-400"
                  >
                    Loading learners...
                  </td>
                </tr>
              ) : filteredLearners.length ? (
                filteredLearners.map((item) => {
                  const name = item?.name || "Unknown Learner";
                  const progressValue = Number(item?.progress) || 0;

                  return (
                    <tr
                      key={item?.id}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 shrink-0 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-xs font-semibold">
                            {name
                              .split(" ")
                              .filter(Boolean)
                              .map((word) => word[0])
                              .join("")}
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              {name}
                            </p>
                            <p className="text-[10px] text-gray-400 mt-1">
                              {item?.email || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 pr-4 text-xs text-gray-600">
                        {item?.course || "-"}
                      </td>

                      <td className="py-4 text-xs text-gray-600">
                        {progressValue}%
                      </td>

                      <td className="py-4 text-xs text-gray-500">
                        {formatLastActive(item?.lastActive)}
                      </td>

                      <td className="py-4">
                        <span
                          className={`text-[10px] font-medium px-2.5 py-1 rounded-full ${
                            item?.status === "Active"
                              ? "bg-green-50 text-green-600"
                              : "bg-orange-50 text-orange-600"
                          }`}
                        >
                          {item?.status || "At risk"}
                        </span>
                      </td>

                      <td className="py-4 text-center">
                        <button
                          type="button"
                          className="text-xs font-medium text-violet-600 hover:text-violet-700"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-xs text-gray-400"
                  >
                    No learners found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Learners;
