import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";//used for recive parent layout data or function

import api from "../../../service/api";
import { fetchContinueLearning } from "../../../store/slice/learnerSlice";
import LessonVideoPlayer from "./Sub Component/LessonVideoPlayer";

function MyLearning() {
  const dispatch = useDispatch();
  const { setLearningSubtitle } = useOutletContext();
  const { continueLearning, continueLearningError, continueLearningLoading } =
    useSelector((state) => state.learner);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [modules, setModules] = useState([]);//module list fetched from backend
  const [modulesLoading, setModulesLoading] = useState(false);//Check that module is fetched or not
  const [modulesError, setModulesError] = useState("");//Check that any error comes or not in module fetched time

  const selectedCourse =
    continueLearning.find(
      (course) => String(course.courseId) === selectedCourseId,
    ) || continueLearning[0];
  const selectedModule =
    modules.find((module) => String(module._id) === selectedModuleId) ||
    modules[0];

  useEffect(() => {
    dispatch(fetchContinueLearning());
  }, [dispatch]);

  useEffect(() => {
    if (!selectedCourse?.courseId) {
      return undefined;
    }

    const controller = new AbortController();

    const loadModules = async () => {
      setModulesLoading(true);
      setModulesError("");
      setModules([]);
      setSelectedModuleId("");

      try {
        const response = await api.get(
          `/instructor/modules/get-modules/${selectedCourse.courseId}`,
          { signal: controller.signal },
        );
        const courseModules = response.data.data || [];

        if (!controller.signal.aborted) {
          setModules(courseModules);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setModulesError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load course modules.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setModulesLoading(false);
        }
      }
    };

    loadModules();

    return () => controller.abort();
  }, [selectedCourse?.courseId]);

  useEffect(() => {
    if (!selectedCourse || !selectedModule) {
      setLearningSubtitle("Choose a course and module to begin.");
      return;
    }

    const moduleIndex = modules.findIndex(
      (module) => String(module._id) === String(selectedModule._id),
    );
    const moduleNumber = selectedModule.order || moduleIndex + 1;

    setLearningSubtitle(
      `${selectedCourse.courseTitle} / Module ${String(moduleNumber).padStart(2, "0")}`,
    );
  }, [modules, selectedCourse, selectedModule, setLearningSubtitle]);

  if (continueLearningLoading && continueLearning.length === 0) {
    return <p className="text-sm text-gray-500">Loading your courses...</p>;
  }

  if (continueLearningError && continueLearning.length === 0) {
    return <p className="text-sm text-red-600">{continueLearningError}</p>;
  }

  if (continueLearning.length === 0) {
    return (
      <p className="rounded-xl bg-white p-5 text-sm text-gray-500">
        You don't have any courses in progress yet.
      </p>
    );
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5">
      <h1 className="text-lg font-bold text-[#24213d]">Course content</h1>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-medium text-gray-600">
          Course
          <select
            value={selectedCourse?.courseId || ""}
            onChange={(event) => setSelectedCourseId(event.target.value)}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-violet-400"
          >
            {continueLearning.map((course) => (
              <option key={course.courseId} value={course.courseId}>
                {course.courseTitle}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-xs font-medium text-gray-600">
          Module
          <select
            value={selectedModule?._id || ""}
            onChange={(event) => setSelectedModuleId(event.target.value)}
            disabled={modulesLoading || modules.length === 0}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-violet-400 disabled:bg-gray-50"
          >
            {modules.length === 0 ? (
              <option value="">
                {modulesLoading ? "Loading modules..." : "No modules found"}
              </option>
            ) : (
              modules.map((module, index) => (
                <option key={module._id} value={module._id}>
                  Module {String(module.order || index + 1).padStart(2, "0")} -{" "}
                  {module.title}
                </option>
              ))
            )}
          </select>
        </label>
      </div>

      {modulesError && (
        <p className="mt-3 text-xs text-red-600">{modulesError}</p>
      )}

      {selectedModule && (
        <LessonVideoPlayer moduleId={selectedModule._id} />
      )}
    </section>
  );
}

export default MyLearning