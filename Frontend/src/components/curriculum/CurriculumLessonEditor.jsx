import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import LessonEditor from "./LessonEditor";
import LessonSettings from "./LessonSettings";
import LearningResources from "./LearningResources";

import {
  createLesson,
  updateLesson as updateLessonApi,
  deleteLessonResource,
} from "../../store/slice/instructorSlice.jsx";

const prepareLessonData = (lesson, order) => ({
  ...lesson,
  duration:
    lesson?.duration !== undefined && lesson?.duration !== null
      ? Number(lesson.duration)
      : undefined,
  order,
});

export function CurriculumLessonEditor() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const {
    selectedCourse,
    modules: moduleData = [],
    selectedModuleId,
    selectedLessonId,
    lesson: initialLesson,
  } = location.state || {};

  const modules = Array.isArray(moduleData) ? moduleData : [];

  const [lesson, setLesson] = useState(initialLesson || {});
  const [lessonFiles, setLessonFiles] = useState({});

  const selectedModule = modules.find(
    (module) => module?._id === selectedModuleId,
  );

  const currentModuleIndex = modules.findIndex(
    (module) => module?._id === selectedModuleId,
  );

  const currentLessonIndex =
    selectedModule?.lessons?.findIndex(
      (item) => item?._id === selectedLessonId,
    ) ?? -1;

  const updateLessonField = (e) => {
    const { name, value } = e.target;

    setLesson((prev) => ({
      ...prev,
      [name]: name === "duration" && value !== "" ? Number(value) : value,
    }));
  };

  const selectLessonFile = (e) => {
    const { name, files: selectedFiles } = e.target;
    const files = Array.from(selectedFiles || []);

    if (name === "resource" && files.length > 0) {
      setLessonFiles((prev) => {
        const previousResources = Array.isArray(prev.resource)
          ? prev.resource
          : prev.resource
            ? [prev.resource]
            : [];

        return {
          ...prev,
          resource: [...previousResources, ...files],
        };
      });
    } else if (name === "slides" && files[0]) {
      setLessonFiles((prev) => ({ ...prev, slides: files[0] }));
    }

    e.target.value = "";
  };

  const removeLessonFile = (fileKey, fileIndex) => {
    if (fileKey === "resource") {
      setLessonFiles((prev) => ({
        ...prev,
        resource: (prev.resource || []).filter(
          (_, index) => index !== fileIndex,
        ),
      }));
      return;
    }

    setLessonFiles((prev) => ({ ...prev, [fileKey]: null }));
  };

  const removeUploadedResource = async (resourceId) => {
    if (!selectedLessonId || !resourceId) return;

    const updatedLesson = await dispatch(
      deleteLessonResource(selectedLessonId, resourceId, selectedModuleId),
    );

    if (updatedLesson) {
      setLesson(updatedLesson);
    }
  };

  const goBack = () => {
    navigate("/instructor/curriculum", {
      state: {
        selectedCourse,
        selectedModuleId,
        selectedLessonId,
      },
    });
  };

  const saveLesson = async () => {
    if (!lesson?.title?.trim() || !selectedModuleId) return;

    const order =
      currentLessonIndex >= 0
        ? currentLessonIndex + 1
        : (selectedModule?.lessons?.length || 0) + 1;

    const lessonData = prepareLessonData(lesson, order);

    let saved;

    if (selectedLessonId) {
      saved = await dispatch(
        updateLessonApi(
          selectedLessonId,
          lessonData,
          selectedModuleId,
          lessonFiles,
        ),
      );
    } else {
      saved = await dispatch(
        createLesson(selectedModuleId, lessonData, lessonFiles),
      );
    }

    if (saved !== false) {
      goBack();
    }
  };

  if (!selectedCourse || !selectedModule) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-gray-500">No lesson selected.</p>

        <button
          type="button"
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
          type="button"
          onClick={goBack}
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
            selectedFiles={lessonFiles}
            onUpdateLesson={updateLessonField}
            onFormatChange={(format) => {
              setLesson((prev) => ({ ...prev, format }));
              setLessonFiles({});
            }}
            onUploadFiles={selectLessonFile}
            onRemoveFile={removeLessonFile}
            onCancel={goBack}
            onSave={saveLesson}
          />
        </div>

        <div className="space-y-5">
          <LessonSettings lesson={lesson} onUpdateLesson={updateLessonField} />

          <LearningResources
            lesson={lesson}
            editable={Boolean(selectedLessonId)}
            onDeleteResource={removeUploadedResource}
          />
        </div>
      </div>
    </div>
  );
}
