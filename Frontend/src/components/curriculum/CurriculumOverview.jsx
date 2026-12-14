import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FileText } from "lucide-react";

import CourseSteps from "./CourseSteps";
import CourseOutline from "./CourseOutline";
import LessonDetails from "./LessonDetails";
import LearningResources from "./LearningResources";

import {
  createModule,
  fetchModules,
  updateModule,
  deleteModule,
  fetchLessonsByModule,
  deleteLesson,
} from "../../store/slice/instructorSlice";

const cloneData = (data) => JSON.parse(JSON.stringify(data ?? []));

export function CurriculumOverview() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const selectedCourse = location.state?.selectedCourse;
  const courseId = selectedCourse?._id;

  const modules = useSelector((state) => state.instructor.modules || []);

  const [selectedModuleId, setSelectedModuleId] = useState(
    location.state?.selectedModuleId || null,
  );
  const [selectedLessonId, setSelectedLessonId] = useState(
    location.state?.selectedLessonId || null,
  );

  const loadedModuleIds = useRef(new Set());

  useEffect(() => {
    if (!courseId) return;

    loadedModuleIds.current.clear();
    dispatch(fetchModules(courseId));
  }, [courseId, dispatch]);

  useEffect(() => {
    if (!courseId) return;

    modules.forEach((module) => {
      const moduleCourseId = module?.courseId?._id || module?.courseId;

      if (
        module?._id &&
        String(moduleCourseId) === String(courseId) &&
        !loadedModuleIds.current.has(module._id)
      ) {
        loadedModuleIds.current.add(module._id);
        dispatch(fetchLessonsByModule(module._id));
      }
    });
  }, [modules, courseId, dispatch]);

  useEffect(() => {
    if (!modules.length) return;

    const selectedModule = modules.find(
      (module) => module?._id === selectedModuleId,
    );

    if (!selectedModule) {
      setSelectedModuleId(modules[0]?._id || null);
      setSelectedLessonId(null);
      return;
    }

    if (!selectedLessonId && selectedModule?.lessons?.length) {
      setSelectedLessonId(selectedModule.lessons[0]?._id || null);
    }
  }, [modules, selectedModuleId, selectedLessonId]);

  const selectedModule = modules.find(
    (module) => module?._id === selectedModuleId,
  );

  const selectedLesson = selectedModule?.lessons?.find(
    (item) => item?._id === selectedLessonId,
  );

  const lesson = selectedLesson || {};

  const addModule = (title, description) => {
    if (!courseId || !title?.trim()) return;

    dispatch(
      createModule(courseId, {
        title: title.trim(),
        description: description?.trim() || "",
      }),
    );
  };

  const updateModuleTitle = (moduleId, moduleData) => {
    if (!moduleId || !moduleData?.title?.trim()) return;

    dispatch(
      updateModule(moduleId, {
        title: moduleData.title.trim(),
        description: moduleData.description?.trim() || "",
      }),
    );
  };

  const removeModule = (moduleId) => {
    if (!moduleId) return;

    dispatch(deleteModule(moduleId));

    loadedModuleIds.current.delete(moduleId);

    if (selectedModuleId === moduleId) {
      setSelectedModuleId(null);
      setSelectedLessonId(null);
    }
  };

  const removeLesson = (lessonId, moduleId) => {
    if (!lessonId || !moduleId) return;

    dispatch(deleteLesson(lessonId, moduleId));

    if (selectedLessonId === lessonId) {
      setSelectedLessonId(null);
    }

    dispatch(fetchLessonsByModule(moduleId));
  };

  const openLessonEditor = (moduleId, lessonId = null) => {
    const module = modules.find((item) => item?._id === moduleId);
    const selected = module?.lessons?.find((item) => item?._id === lessonId);

    navigate("/instructor/curriculum/lesson-editor", {
      state: {
        selectedCourse,
        modules: cloneData(modules),
        selectedModuleId: moduleId,
        selectedLessonId: lessonId,
        lesson: selected || {},
      },
    });
  };

  const addLesson = () => {
    if (!selectedModuleId) return;

    openLessonEditor(selectedModuleId);
  };

  const selectLesson = (module, selected) => {
    setSelectedModuleId(module?._id || null);
    setSelectedLessonId(selected?._id || null);
  };

  const openCourseBuilder = (showPreview = false) => {
    navigate("/instructor/course-builder", {
      state: {
        selectedCourse: {
          ...selectedCourse,
          modules: cloneData(modules),
        },
        modules: cloneData(modules),
        showPreview,
      },
    });
  };

  if (!selectedCourse) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="bg-white border border-gray-100 rounded-xl p-8 text-center max-w-md w-full">
          <div className="w-14 h-14 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText size={24} className="text-violet-600" />
          </div>

          <h2 className="text-lg font-semibold text-gray-900">
            No course selected
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Please select a course from My Courses to manage its curriculum.
          </p>

          <button
            type="button"
            onClick={() => navigate("/instructor/my-courses")}
            className="bg-violet-600 text-white rounded-lg px-6 py-3 text-xs font-semibold mt-6"
          >
            Go to My Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {selectedCourse?.title} - Curriculum
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Organize modules, lessons and learning resources into a clear learning
          path.
        </p>
      </div>

      <CourseSteps
        onCourseDetails={() => openCourseBuilder(false)}
        onPreview={() => openCourseBuilder(true)}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <CourseOutline
            modules={modules}
            selectedModuleId={selectedModuleId}
            selectedLessonId={selectedLessonId}
            onAddModule={addModule}
            onUpdateModuleTitle={updateModuleTitle}
            onDeleteModule={removeModule}
            onDeleteLesson={removeLesson}
            onViewLessons={(moduleId) => {
              setSelectedModuleId(moduleId);
              setSelectedLessonId(null);
            }}
            onSelectLesson={selectLesson}
            onAddLesson={addLesson}
          />
        </div>

        <div className="space-y-5">
          <LessonDetails
            selectedModule={selectedModule}
            lesson={lesson}
            selectedLessonId={selectedLessonId}
            onEditLesson={() => {
              if (selectedLesson) {
                openLessonEditor(selectedModuleId, selectedLessonId);
              }
            }}
            onDeleteLesson={() =>
              removeLesson(selectedLessonId, selectedModuleId)
            }
          />

          <LearningResources lesson={lesson} />
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button
          type="button"
          onClick={() => openCourseBuilder(true)}
          className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg text-sm font-medium"
        >
          Continue to Preview →
        </button>
      </div>
    </div>
  );
}
