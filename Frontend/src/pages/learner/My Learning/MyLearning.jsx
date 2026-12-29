import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useOutletContext } from "react-router-dom";//used for recive parent layout data or function
import { ChevronDown } from "lucide-react";

import {
  fetchContinueLearning,
  fetchCourseModules,
  fetchDashboardOverview,
} from "../../../store/slice/learnerSlice";
import LessonVideoPlayer from "./Sub Component/LessonVideoPlayer";

const EMPTY_MODULES = [];

function MyLearning() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { setLearningSubtitle } = useOutletContext();
  const {
    continueLearning = [],
    continueLearningError,
    continueLearningLoading,
    courseModules: storedCourseModules = [],
    courseModulesCourseId,
    courseModulesLoading: storedCourseModulesLoading,
    courseModulesError: storedCourseModulesError,
  } = useSelector((state) => state?.learner ?? {});
  const [selectedCourseId, setSelectedCourseId] = useState(
    () => String(location.state?.courseId || ""),
  );
  const [selectedModuleId, setSelectedModuleId] = useState("");

  const selectedCourse =
    continueLearning?.find?.(
      (course) => String(course?.courseId) === selectedCourseId,
    ) || continueLearning?.[0];
  const modules =
    courseModulesCourseId === selectedCourse?.courseId
      ? storedCourseModules
      : EMPTY_MODULES;
  const modulesLoading =
    courseModulesCourseId === selectedCourse?.courseId
      ? storedCourseModulesLoading
      : Boolean(selectedCourse?.courseId);
  const modulesError =
    courseModulesCourseId === selectedCourse?.courseId
      ? storedCourseModulesError
      : "";
  const selectedModule =
    modules?.find?.((module) => String(module?._id) === selectedModuleId) ||
    modules?.[0];

  useEffect(() => {
    dispatch(fetchContinueLearning({ limit: 50, allPages: true }));
  }, [dispatch]);

  useEffect(() => {
    if (!selectedCourse?.courseId) {
      return;
    }

    dispatch(fetchCourseModules(selectedCourse?.courseId));
  }, [dispatch, selectedCourse?.courseId]);

  useEffect(() => {
    if (!selectedCourse || !selectedModule) {
      setLearningSubtitle?.("Choose a course and module to begin.");
      return;
    }

    const moduleIndex =
      modules?.findIndex?.(
        (module) => String(module?._id) === String(selectedModule?._id),
      ) ?? -1;
    const moduleNumber = selectedModule?.order || moduleIndex + 1;

    setLearningSubtitle?.(
      `${selectedCourse?.courseTitle} / Module ${String(moduleNumber).padStart(2, "0")}`,
    );
  }, [modules, selectedCourse, selectedModule, setLearningSubtitle]);

  if (continueLearningLoading && !continueLearning?.length) {
    return <p className="text-sm text-gray-500">Loading your courses...</p>;
  }

  if (continueLearningError && !continueLearning?.length) {
    return <p className="text-sm text-red-600">{continueLearningError}</p>;
  }

  if (!continueLearning?.length) {
    return (
      <p className="rounded-xl bg-white p-5 text-sm text-gray-500">
        You don't have any enrolled courses yet.
      </p>
    );
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5">
      <h1 className="text-lg font-bold text-[#24213d]">Course content</h1>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-medium text-gray-600">
          Course
          <span className="relative">
          <select
            value={selectedCourse?.courseId || ""}
            onChange={(event) => {
              setSelectedCourseId(event.target.value);
              setSelectedModuleId("");
            }}
            className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-9 text-sm outline-none focus:border-violet-400"
          >
            {continueLearning?.map?.((course) => (
              <option key={course?.courseId} value={course?.courseId}>
                {course?.courseTitle}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          />
          </span>
        </label>

        <label className="grid gap-2 text-xs font-medium text-gray-600">
          Module
          <span className="relative">
            <select
              value={selectedModule?._id || ""}
              onChange={(event) => setSelectedModuleId(event.target.value)}
              disabled={modulesLoading || !modules?.length}
              className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-9 text-sm outline-none focus:border-violet-400 disabled:bg-gray-50"
            >
              {!modules?.length ? (
                <option value="">
                  {modulesLoading ? "Loading modules..." : "No modules found"}
                </option>
              ) : (
                modules?.map?.((module, index) => (
                  <option key={module?._id} value={module?._id}>
                    Module{" "}
                    {String(module?.order || index + 1).padStart(2, "0")} -{" "}
                    {module?.title}
                  </option>
                ))
              )}
            </select>
            <ChevronDown
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
          </span>
        </label>
      </div>

      {modulesError && (
        <p className="mt-3 text-xs text-red-600">{modulesError}</p>
      )}

      {selectedModule && (
        <LessonVideoPlayer
          courseId={selectedCourse?.courseId}
          moduleId={selectedModule?._id}
          onProgressUpdated={() =>
            dispatch(fetchContinueLearning({ limit: 50, allPages: true }))
          }
          onActivityRecorded={() =>
            dispatch(fetchDashboardOverview())
          }
        />
      )}
    </section>
  );
}

export default MyLearning