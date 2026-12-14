import { useState } from "react";
import { MoreVertical, Pencil, Trash2, Check, X } from "lucide-react";
import FormInput from "../auth/FormInput";

function ModuleItem({
  module,
  index,
  isSelected,
  onUpdateTitle,
  onViewLessons,
  onSelectLesson,
  onAddLesson,
  onDeleteModule,
  selectedLessonId,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(module?.title || "");
  const [description, setDescription] = useState(module?.description || "");

  const lessons = Array.isArray(module?.lessons) ? module.lessons : [];

  const handleSave = () => {
    if (!title.trim()) return;

    onUpdateTitle(module?._id, {
      title: title.trim(),
      description: description.trim(),
    });

    setIsEditing(false);
  };

  const handleCancel = () => {
    setTitle(module?.title || "");
    setDescription(module?.description || "");
    setIsEditing(false);
  };

  const handleEdit = () => {
    setTitle(module?.title || "");
    setDescription(module?.description || "");
    setIsEditing(true);
    setMenuOpen(false);
  };

  return (
    <div
      className={`rounded-xl p-4 ${isSelected ? "bg-violet-50" : "bg-gray-50"}`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xs font-semibold text-violet-500 mt-1">
          {String((index ?? 0) + 1).padStart(2, "0")}
        </span>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-2">
              <FormInput
                name={`module-${module?._id}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                inputClassName="!bg-white !text-sm !font-semibold"
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter module description"
                rows={3}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-violet-500 resize-none"
              />

              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={!title.trim()}
                  className="flex items-center gap-1 text-xs text-green-600 disabled:opacity-50"
                >
                  <Check size={14} />
                  Save
                </button>

                <button
                  onClick={handleCancel}
                  className="flex items-center gap-1 text-xs text-gray-500"
                >
                  <X size={14} />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold text-gray-900">
                {module?.title}
              </p>

              {module?.description && (
                <p className="text-xs text-gray-500 mt-1">
                  {module.description}
                </p>
              )}
            </>
          )}

          <p className="text-xs text-gray-500 mt-2">{lessons.length} lessons</p>

          <p className="text-[10px] text-gray-400 mt-3">
            {lessons
              .slice(0, 4)
              .map((item) => item?.title)
              .filter(Boolean)
              .join(" · ")}
          </p>

          <button
            onClick={() => onViewLessons(module?._id)}
            className="text-[10px] text-violet-600 mt-3"
          >
            View lessons
          </button>

          {isSelected && (
            <div className="space-y-2 mt-3">
              {lessons.length > 0 ? (
                lessons.map((item, lessonIndex) => (
                  <button
                    key={item?._id}
                    onClick={() => onSelectLesson(module, item)}
                    className={`w-full rounded-lg px-3 py-3 flex justify-between items-center gap-3 text-left text-xs ${
                      selectedLessonId === item?._id
                        ? "bg-violet-100 border border-violet-200 text-violet-700"
                        : "bg-white hover:text-violet-600"
                    }`}
                  >
                    <span>
                      {lessonIndex + 1}. {item?.title}
                    </span>

                    <span className="text-gray-400 shrink-0">
                      {item?.duration} min
                    </span>
                  </button>
                ))
              ) : (
                <p className="text-xs text-gray-400 px-3 py-2">
                  No lessons added yet.
                </p>
              )}

              <button
                onClick={onAddLesson}
                className="text-xs text-violet-600 px-3 py-2"
              >
                + Add lesson
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1 rounded-lg hover:bg-gray-200"
          >
            <MoreVertical size={20} className="text-gray-500" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 z-20 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1">
              <button
                onClick={handleEdit}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                onClick={() => {
                  onDeleteModule(module?._id);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModuleItem;
