import { useState } from "react";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import { FileText } from "lucide-react";
import { curriculumData } from "../../helper/instructor/curriculumData.js";
import CourseSteps from "../../components/curriculum/CourseSteps";
import CourseOutline from "../../components/curriculum/CourseOutline";
import LessonDetails from "../../components/curriculum/LessonDetails";
import LearningResources from "../../components/curriculum/LearningResources";
import LessonEditor from "../../components/curriculum/LessonEditor";
import LessonSettings from "../../components/curriculum/LessonSettings";
import { DEFAULT_LESSON } from "../../enums/curriculumEnums";

const cloneData = (data) => JSON.parse(JSON.stringify(data));

const prepareLesson = (lesson) => ({
  ...DEFAULT_LESSON,
  ...lesson,
  format: lesson.type || lesson.format || "Video",
});

function Curriculum() {
  return <Outlet />;
}

export function CurriculumOverview() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedCourse = location.state?.selectedCourse;

  const [modules, setModules] = useState(() =>
    cloneData(location.state?.modules || curriculumData),
  );

  const [selectedModuleId, setSelectedModuleId] = useState(
    modules[0]?.id || null,
  );

  const [selectedLessonId, setSelectedLessonId] = useState(
    modules[0]?.lessons?.[0]?.id || null,
  );

  const [files, setFiles] = useState(location.state?.files || []);

  const selectedModule = modules?.find(
    (module) => module.id === selectedModuleId,
  );

  const selectedLesson = selectedModule?.lessons?.find(
    (lesson) => lesson.id === selectedLessonId,
  );

  const lesson = selectedLesson
    ? prepareLesson(selectedLesson)
    : { ...DEFAULT_LESSON };

  const currentModuleIndex = modules.findIndex(
    (module) => module.id === selectedModuleId,
  );

  const currentLessonIndex = selectedModule?.lessons?.findIndex(
    (item) => item.id === selectedLessonId,
  );

  const addModule = () => {
    const newModule = {
      id: Date.now(),
      title: `New module ${modules.length + 1}`,
      lessons: [],
    };
    setModules((prev) => [...prev, newModule]);
    setSelectedModuleId(newModule.id);
    setSelectedLessonId(null);
  };

  const updateModuleTitle = (moduleId, value) => {
    setModules((prev) =>
      prev.map((module) =>
        module.id === moduleId ? { ...module, title: value } : module,
      ),
    );
  };

  const openLessonEditor = (
    updatedModules,
    moduleId,
    lessonId,
    selectedFiles = files,
  ) => {
    const module = updatedModules.find((item) => item.id === moduleId);

    const selected = module?.lessons?.find((item) => item.id === lessonId);

    navigate("/instructor/curriculum/lesson-editor", {
      state: {
        selectedCourse,
        modules: updatedModules,
        selectedModuleId: moduleId,
        selectedLessonId: lessonId,
        lesson: selected ? prepareLesson(selected) : { ...DEFAULT_LESSON },
        files: selectedFiles,
      },
    });
  };
  
  const addLesson = () => {
    if (!selectedModuleId) {
      return;
    }

    const newLesson = {
      ...DEFAULT_LESSON,
      id: Date.now(),
      title: "New lesson",
      type: DEFAULT_LESSON.format,
    };

    const updatedModules = modules.map((module) =>
      module.id === selectedModuleId
        ? {
            ...module,
            lessons: [...module.lessons, newLesson],
          }
        : module,
    );

    openLessonEditor(updatedModules, selectedModuleId, newLesson.id);
  };

  const selectLesson = (module, selected) => {
    setSelectedModuleId(module.id);
    setSelectedLessonId(selected.id);
  };

  const uploadFiles = (e) => {
    const selected = Array.from(e.target.files || []);

    setFiles((prev) => [
      ...prev,
      ...selected.map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        type: file.name.split(".").pop().toUpperCase(),
      })),
    ]);

    e.target.value = "";
  };

  const removeFile = (id) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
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
          {selectedCourse.title} - Curriculum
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
                openLessonEditor(modules, selectedModuleId, selectedLessonId);
              }
            }}
          />
          <LearningResources files={files} />
        </div>
      </div>
      <div className="flex justify-end mt-6">
        <button
          onClick={() => openCourseBuilder(true)}
          className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg text-sm font-medium"
        >
          Continue to Preview →
        </button>
      </div>
    </div>
  );
}

export function CurriculumLessonEditor() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    selectedCourse,
    modules = [],
    selectedModuleId,
    selectedLessonId,
    lesson: initialLesson,
    files: initialFiles = [],
  } = location.state || {};

  const [lesson, setLesson] = useState(() =>
    prepareLesson(initialLesson || DEFAULT_LESSON),
  );

  const [files, setFiles] = useState(initialFiles);
  const selectedModule = modules.find(
    (module) => module.id === selectedModuleId,
  );
  const currentModuleIndex = modules.findIndex(
    (module) => module.id === selectedModuleId,
  );

  const currentLessonIndex = selectedModule?.lessons?.findIndex(
    (item) => item.id === selectedLessonId,
  );

  const updateLesson = (e) => {
    const { name, value } = e.target;

    setLesson((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const uploadFiles = (e) => {
    const selected = Array.from(e.target.files || []);

    setFiles((prev) => [
      ...prev,
      ...selected.map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        type: file.name.split(".").pop().toUpperCase(),
      })),
    ]);

    e.target.value = "";
  };

  const removeFile = (id) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const goBack = (updatedModules = modules) => {
    navigate("/instructor/curriculum", {
      state: {
        selectedCourse,
        modules: updatedModules,
        files,
      },
    });
  };

  const saveLesson = () => {
    if (!lesson.title.trim()) {
      return;
    }

    const updatedModules = modules.map((module) =>
      module.id === selectedModuleId
        ? {
            ...module,
            lessons: module.lessons.map((item) =>
              item.id === selectedLessonId
                ? {
                    ...item,
                    ...lesson,
                    type: lesson.format,
                  }
                : item,
            ),
          }
        : module,
    );

    goBack(updatedModules);
  };

  if (!selectedCourse || !selectedModule) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-gray-500">No lesson selected.</p>

        <button
          onClick={() => navigate("/instructor/my-courses")}
          className="text-violet-600 text-sm mt-4"
        >
          Go to My Courses
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Lesson editor</h1>

        <p className="text-sm text-gray-500 mt-1">
          Add lesson content, learning materials and a short knowledge check.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => goBack()}
          className="text-sm text-violet-600 font-medium"
        >
          ← Back to curriculum
        </button>

        <span className="text-xs bg-violet-50 text-violet-600 px-3 py-2 rounded-full">
          Editing lesson
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <LessonEditor
            lesson={lesson}
            selectedModule={selectedModule}
            currentModuleIndex={currentModuleIndex}
            currentLessonIndex={currentLessonIndex}
            onUpdateLesson={updateLesson}
            onFormatChange={(format) =>
              setLesson((prev) => ({ ...prev, format }))
            }
            onUploadFiles={uploadFiles}
            onCancel={() => goBack()}
            onSave={saveLesson}
          />
        </div>

        <div className="space-y-5">
          <LessonSettings lesson={lesson} onUpdateLesson={updateLesson} />

          <LearningResources
            files={files}
            editable={true}
            onUploadFiles={uploadFiles}
            onRemoveFile={removeFile}
          />
        </div>
      </div>
    </div>
  );
}

export default Curriculum;
