import { Upload, FileText, Trash2 } from "lucide-react";
import FormInput from "../auth/FormInput";
import { LESSON_FORMATS } from "../../enums/curriculumEnums";

function LessonEditor({
  lesson = {},
  selectedModule,
  currentModuleIndex,
  currentLessonIndex,
  selectedFiles = {},
  onUpdateLesson,
  onFormatChange,
  onUploadFiles,
  onRemoveFile,
  onCancel,
  onSave,
}) {
  const fileKey = lesson?.format === "slides" ? "slides" : "resource";
  const selectedFilesForField = Array.isArray(selectedFiles?.[fileKey])
    ? selectedFiles[fileKey]
    : selectedFiles?.[fileKey]
      ? [selectedFiles[fileKey]]
      : [];
  const uploadedFile =
    lesson?.format === "slides" ? lesson?.slidesUrl : "";

  return (
    <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 p-5 sm:p-6">
      <h2 className="font-semibold text-gray-900">Lesson content</h2>

      <p className="text-xs text-gray-400 mt-2 mb-7">
        Module {String((currentModuleIndex ?? 0) + 1).padStart(2, "0")} /{" "}
        {selectedModule?.title} / Lesson{" "}
        {String((currentLessonIndex ?? 0) + 1).padStart(2, "0")}
      </p>

      <div className="space-y-5">
        <FormInput
          label="Lesson title"
          name="title"
          value={lesson?.title || ""}
          onChange={onUpdateLesson}
        />

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Learning objective
          </label>
          <textarea
            name="description"
            value={lesson?.description || ""}
            onChange={onUpdateLesson}
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none resize-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-3">
            Lesson format
          </label>

          <div className="flex flex-wrap gap-2">
            {LESSON_FORMATS?.map((format) => (
              <button
                key={format?.value}
                type="button"
                onClick={() => onFormatChange(format?.value)}
                className={`rounded-full px-5 py-2 text-xs ${
                  lesson?.format === format?.value
                    ? "bg-violet-600 text-white"
                    : "text-gray-500 hover:bg-violet-50"
                }`}
              >
                {format?.label}
              </button>
            ))}
          </div>
        </div>

        {lesson?.format === "video" && (
          <FormInput
            label="Video URL"
            name="videoUrl"
            value={lesson?.videoUrl || ""}
            onChange={onUpdateLesson}
            placeholder="Enter video URL"
          />
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Lesson notes / description
          </label>
          <textarea
            name="notes"
            value={lesson?.notes || ""}
            onChange={onUpdateLesson}
            rows={6}
            className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none resize-none focus:border-violet-500"
          />
        </div>

        {(lesson?.format === "slides" || lesson?.format === "resources") && (
          <div>
            <label className="flex flex-col items-center justify-center border border-dashed border-violet-300 rounded-lg p-8 cursor-pointer hover:bg-violet-50">
              <Upload size={22} className="text-violet-600 mb-2" />

              <span className="text-xs text-violet-600">
                Upload{" "}
                {lesson?.format === "slides"
                  ? "PPT/PPTX slides"
                  : "PDF resource files"}
              </span>

              <input
                key={`${fileKey}-${selectedFilesForField.length}`}
                type="file"
                name={fileKey}
                accept={lesson?.format === "slides" ? ".ppt,.pptx" : ".pdf"}
                multiple={lesson?.format === "resources"}
                onChange={onUploadFiles}
                className="hidden"
              />
            </label>

            {selectedFilesForField.map((file, index) => (
              <div
                key={`${file.name}-${file.lastModified}-${index}`}
                className="flex items-center justify-between gap-3 mt-3 text-xs text-gray-600"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={16} className="text-violet-600 shrink-0" />
                  <span className="truncate">{file.name}</span>
                  <span className="text-violet-600 shrink-0">(Selected)</span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveFile(fileKey, index)}
                  className="text-red-500 hover:text-red-700"
                  title="Remove selected file"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {uploadedFile && selectedFilesForField.length === 0 && (
              <div className="flex items-center gap-2 mt-3 text-xs text-gray-600">
                <FileText size={16} className="text-violet-600 shrink-0" />
                <span className="truncate">
                  {uploadedFile.split("/")?.pop() || "Uploaded slides"}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between gap-3 mt-7 pt-5 border-t border-gray-100">
        <button
          type="button"
          onClick={onCancel}
          className="border border-gray-200 rounded-lg px-6 py-3 text-xs font-semibold"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onSave}
          className="bg-violet-600 text-white rounded-lg px-7 py-3 text-xs font-semibold"
        >
          Save lesson
        </button>
      </div>
    </div>
  );
}

export default LessonEditor;