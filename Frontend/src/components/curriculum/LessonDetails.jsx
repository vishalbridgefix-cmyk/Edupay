import { Pencil, Trash2 } from "lucide-react";
import FormInput from "../auth/FormInput";

function LessonDetails({
  selectedModule,
  lesson = {},
  selectedLessonId,
  onEditLesson,
  onDeleteLesson,
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5">
      <h2 className="font-semibold text-sm text-gray-900">Lesson details</h2>

      <p className="text-xs text-gray-500 mt-1">
        View and manage the selected lesson.
      </p>

      {selectedLessonId ? (
        <>
          <div className="flex items-center justify-between mt-5 mb-4">
            <h3 className="font-medium text-sm text-gray-800">
              {lesson?.title || "Lesson"}
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEditLesson?.(lesson)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                <Pencil size={16} />
              </button>

              <button
                type="button"
                onClick={() =>
                  onDeleteLesson?.(selectedLessonId, selectedModule?._id)
                }
                disabled={!selectedLessonId || !onDeleteLesson}
                className="p-2 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <FormInput
              label="Lesson title"
              value={lesson?.title || ""}
              disabled
            />

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Description
              </label>
              <p className="text-sm text-gray-700">
                {lesson?.description || "No description added."}
              </p>
            </div>

            <FormInput label="Format" value={lesson?.format || ""} disabled />
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-500 mt-5">
          Select a lesson to view its details.
        </p>
      )}
    </div>
  );
}

export default LessonDetails;
