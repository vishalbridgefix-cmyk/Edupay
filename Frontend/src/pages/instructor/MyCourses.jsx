import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMyCourses,
  deleteCourse as deleteCourseAPI,
} from "../../store/slice/instructorSlice";
import { useNavigate } from "react-router-dom";
import { Plus, MoreHorizontal, BookOpen, Pencil, Trash2 } from "lucide-react";

import { tabs } from "../../helper/coursesData";
import { COURSE_MESSAGES } from "../../enums/courseEnums";

function MyCourses() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { courses } = useSelector((state) => state.instructor);

  useEffect(() => {
    const loadCourses = async () => {
      setError("");

      try {
        await dispatch(fetchMyCourses(setLoading));
      } catch (error) {
        setError(
          error.response?.data?.message ||
            error.message ||
            COURSE_MESSAGES.COURSES_FETCH_FAILED,
        );
      }
    };

    loadCourses();
  }, [dispatch]);

  const [activeTab, setActiveTab] = useState("All courses");
  const [openMenuId, setOpenMenuId] = useState(null);

  const filteredCourses =
    activeTab === "All courses"
      ? courses
      : courses.filter((course) => {
          const status = activeTab === "Drafts" ? "Draft" : activeTab;

          return course.status === status;
        });

  // Open curriculum page
  const openCurriculum = (course) => {
    navigate("/instructor/curriculum", {
      state: {
        selectedCourse: course,
        modules: course.modules,
      },
    });

    setOpenMenuId(null);
  };

  // Open CourseBuilder for editing
  const handleEditCourse = (course) => {
    navigate("/instructor/course-builder", {
      state: {
        selectedCourse: course,
        modules: course.modules,
      },
    });

    setOpenMenuId(null);
  };

  // Delete selected course
  const handleDeleteCourse = async (courseId) => {
    const confirmDelete = window.confirm(
      COURSE_MESSAGES.COURSE_DELETE_CONFIRMATION,
    );

    if (!confirmDelete) return;

    try {
      setError("");
      await dispatch(deleteCourseAPI(courseId));
      setOpenMenuId(null);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          COURSE_MESSAGES.COURSE_DELETE_FAILED,
      );
    }
  };

  // Navigate to create course
  const openCourseBuilder = () => {
    navigate("/instructor/course-builder");
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">My courses</h1>

          <p className="text-xs text-gray-400 mt-1">
            Manage drafts, published courses and performance.
          </p>
        </div>

        <button
          onClick={openCourseBuilder}
          className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium px-5 py-3 rounded-lg"
        >
          <Plus size={15} />
          Create course
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-full text-xs font-medium transition ${
              activeTab === tab
                ? "bg-violet-600 text-white"
                : "bg-white text-gray-500 hover:bg-violet-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 min-h-105 p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-800">
            Course library
          </h2>

          <p className="text-[11px] text-gray-400 mt-1">
            Your course catalog and publishing status
          </p>
        </div>

        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-175 text-left">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] uppercase text-gray-400">
                <th className="py-3 font-medium">Course title</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Learners</th>
                <th className="py-3 font-medium">Rating</th>
                <th className="py-3 font-medium">Updated</th>
                <th className="py-3 font-medium text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-xs text-gray-400"
                  >
                    Loading courses...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-xs text-red-500"
                  >
                    {error}
                  </td>
                </tr>
              ) : filteredCourses.length > 0 ? (
                filteredCourses.map((course) => (
                  <tr
                    key={course._id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="py-4 pr-4 text-xs font-semibold text-gray-700">
                      {course.title}
                    </td>

                    <td className="py-4">
                      <span
                        className={`text-[10px] font-medium ${
                          course.status === "Published"
                            ? "text-green-600"
                            : course.status === "Draft"
                              ? "text-gray-500"
                              : course.status === "Archived"
                                ? "text-gray-400"
                                : "text-orange-500"
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>

                    <td className="py-4 text-xs text-gray-500">
                      {course.learners ?? "-"}
                    </td>

                    <td className="py-4 text-xs text-gray-500">
                      {course.rating ?? "-"}
                    </td>

                    <td className="py-4 text-xs text-gray-400">
                      {course.updatedAt
                        ? new Date(course.updatedAt).toLocaleDateString()
                        : "-"}
                    </td>

                    {/* Three Dot Menu */}
                    <td className="py-4 text-center relative">
                      <button
                        type="button"
                        aria-label={`Actions for ${course.title}`}
                        onClick={() =>
                          setOpenMenuId(
                            openMenuId === course._id ? null : course._id,
                          )
                        }
                        className="text-gray-500 hover:text-violet-600"
                      >
                        <MoreHorizontal size={17} />
                      </button>

                      {openMenuId === course._id && (
                        <div className="absolute right-4 top-12 z-20 w-48 bg-white border border-gray-100 rounded-lg shadow-lg py-2 text-left">
                          <button
                            onClick={() => handleEditCourse(course)}
                            className="w-full flex items-center gap-2 px-4 py-3 text-xs text-gray-700 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <Pencil size={15} />
                            Edit course
                          </button>

                          <button
                            onClick={() => openCurriculum(course)}
                            className="w-full flex items-center gap-2 px-4 py-3 text-xs text-gray-700 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <BookOpen size={15} />
                            Manage curriculum
                          </button>

                          <button
                            onClick={() => handleDeleteCourse(course._id)}
                            className="w-full flex items-center gap-2 px-4 py-3 text-xs text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                            Delete course
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-xs text-gray-400"
                  >
                    No courses found.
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

export default MyCourses;
