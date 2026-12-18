
import { useState } from "react";
import {
  MoreVertical,
  Pencil,
  Trash2,
  Check,
  X,
  Plus,
  ClipboardList,
} from "lucide-react";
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
  onDeleteLesson,
  selectedLessonId,
  onAddAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(module?.title || "");
  const [description, setDescription] = useState(module?.description || "");

  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [assignmentData, setAssignmentData] = useState({
    title: "",
    instruction: "",
    format: "pdf",
    url: "",
    duration: "",
    level: "easy",
    totalMarks: "",
    passingMarks: "",
    deadline: "",
  });
  const [assignmentFile, setAssignmentFile] = useState(null);

  const lessons = Array.isArray(module?.lessons) ? module.lessons : [];
  const assignments = Array.isArray(module?.assignments)
    ? module.assignments
    : [];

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

  const handleAssignmentChange = (e) => {
    const { name, value } = e.target;

    setAssignmentData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "format" && value === "github" ? { url: "" } : {}),
    }));

    if (name === "format") {
      setAssignmentFile(null);
    }
  };

  const resetAssignmentForm = () => {
    setAssignmentData({
      title: "",
      instruction: "",
      format: "pdf",
      url: "",
      duration: "",
      level: "easy",
      totalMarks: "",
      passingMarks: "",
      deadline: "",
    });
    setAssignmentFile(null);
    setEditingAssignment(null);
    setShowAssignmentForm(false);
  };

  const handleEditAssignment = (assignment) => {
    setEditingAssignment(assignment);

    setAssignmentData({
      title: assignment?.title || "",
      instruction: assignment?.instruction || "",
      format: assignment?.format || "pdf",
      url: assignment?.url || "",
      duration: assignment?.duration || "",
      level: assignment?.level || "easy",
      totalMarks: assignment?.totalMarks || "",
      passingMarks: assignment?.passingMarks ?? "",
      deadline: assignment?.deadline
        ? (() => {
            const date = new Date(assignment.deadline);
            return new Date(
              date.getTime() - date.getTimezoneOffset() * 60000,
            )
              .toISOString()
              .slice(0, 16);
          })()
        : "",
    });

    setAssignmentFile(null);
    setShowAssignmentForm(true);
  };

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();

    if (
      assignmentData.format !== "github" &&
      !assignmentFile &&
      (!editingAssignment ||
        editingAssignment.format !== assignmentData.format ||
        !editingAssignment.url)
    ) {
      return;
    }

    const data = {
      title: assignmentData.title.trim(),
      instruction: assignmentData.instruction.trim(),
      format: assignmentData.format,
      duration: Number(assignmentData.duration),
      level: assignmentData.level,
      totalMarks: Number(assignmentData.totalMarks),
      passingMarks: Number(assignmentData.passingMarks),
      deadline: new Date(assignmentData.deadline).toISOString(),
      ...(assignmentData.format === "github"
        ? { url: assignmentData.url.trim() }
        : {}),
    };

    let success;

    if (editingAssignment) {
      success = await onUpdateAssignment?.(
        editingAssignment._id,
        module?._id,
        data,
        assignmentFile,
      );
    } else {
      success = await onAddAssignment?.(
        module?._id,
        data,
        assignmentFile,
      );
    }

    if (success) {
      resetAssignmentForm();
    }
  };

  return (
    <div
      className={`rounded-xl p-4 ${
        isSelected ? "bg-violet-50" : "bg-gray-50"
      }`}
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

          <p className="text-xs text-gray-500 mt-2">
            {lessons.length} lessons
          </p>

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
                  <div
                    key={item?._id}
                    className={`w-full rounded-lg px-3 py-3 flex justify-between items-center gap-3 text-xs ${
                      selectedLessonId === item?._id
                        ? "bg-violet-100 border border-violet-200 text-violet-700"
                        : "bg-white"
                    }`}
                  >
                    <button
                      onClick={() => onSelectLesson(module, item)}
                      className="flex-1 text-left"
                    >
                      {lessonIndex + 1}. {item?.title}
                    </button>

                    <span className="text-gray-400 shrink-0">
                      {item?.duration} min
                    </span>

                    <button
                      onClick={() =>
                        onDeleteLesson?.(item?._id, module?._id)
                      }
                      className="text-gray-400 hover:text-red-500"
                      title="Delete lesson"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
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

              <div className="border-t border-gray-200 pt-3 mt-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <ClipboardList size={16} />
                    Assignments ({assignments.length})
                  </h4>

                  <button
                    onClick={() => {
                      resetAssignmentForm();
                      setShowAssignmentForm(true);
                    }}
                    className="flex items-center gap-1 text-xs text-violet-600"
                  >
                    <Plus size={14} />
                    Add assignment
                  </button>
                </div>

                {assignments.length > 0 ? (
                  <div className="space-y-2 mt-3">
                    {assignments.map((assignment) => (
                      <div
                        key={assignment?._id}
                        className="bg-white rounded-lg border border-gray-100 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800">
                              {assignment?.title}
                            </p>

                            <p className="text-[10px] text-gray-500 mt-1">
                              {assignment?.format?.toUpperCase()} ·{" "}
                              {assignment?.totalMarks} marks ·{" "}
                              {assignment?.level}
                            </p>

                            {assignment?.url && (
                              <a
                                href={assignment.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-violet-600 mt-2 inline-block break-all"
                              >
                                View assignment file
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() =>
                                handleEditAssignment(assignment)
                              }
                              className="text-gray-500 hover:text-violet-600"
                              title="Edit assignment"
                            >
                              <Pencil size={14} />
                            </button>

                            <button
                              onClick={() =>
                                onDeleteAssignment?.(
                                  assignment?._id,
                                  module?._id,
                                )
                              }
                              className="text-gray-500 hover:text-red-600"
                              title="Delete assignment"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 px-3 py-3">
                    No assignments added yet.
                  </p>
                )}

                {showAssignmentForm && (
                  <form
                    onSubmit={handleAssignmentSubmit}
                    className="bg-white border border-violet-100 rounded-xl p-4 mt-3 space-y-3"
                  >
                    <h4 className="text-sm font-semibold text-gray-800">
                      {editingAssignment
                        ? "Edit assignment"
                        : "New assignment"}
                    </h4>

                    <input
                      type="text"
                      name="title"
                      value={assignmentData.title}
                      onChange={handleAssignmentChange}
                      placeholder="Assignment title"
                      required
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-violet-500"
                    />

                    <textarea
                      name="instruction"
                      value={assignmentData.instruction}
                      onChange={handleAssignmentChange}
                      placeholder="Assignment instructions"
                      rows={3}
                      required
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-violet-500 resize-none"
                    />

                    <div>
                      <label className="text-xs text-gray-600">
                        Assignment format
                      </label>

                      <select
                        name="format"
                        value={assignmentData.format}
                        onChange={handleAssignmentChange}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mt-1 outline-none focus:border-violet-500"
                      >
                        <option value="video">Video</option>
                        <option value="github">GitHub</option>
                        <option value="pdf">PDF</option>
                        <option value="ppt">PPT</option>
                      </select>
                    </div>

                    {assignmentData.format === "github" ? (
                      <input
                        type="url"
                        name="url"
                        value={assignmentData.url}
                        onChange={handleAssignmentChange}
                        placeholder="GitHub repository URL"
                        required
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-violet-500"
                      />
                    ) : (
                      <div>
                        <label className="text-xs text-gray-600">
                          Assignment file
                        </label>

                        <input
                          type="file"
                          accept={
                            assignmentData.format === "pdf"
                              ? ".pdf"
                              : assignmentData.format === "ppt"
                                ? ".ppt,.pptx"
                                : ".mp4,.mov,.m4v,.webm,.avi"
                          }
                          onChange={(e) =>
                            setAssignmentFile(e.target.files?.[0] || null)
                          }
                          className="w-full text-xs mt-1"
                          required={
                            !editingAssignment ||
                            editingAssignment.format !==
                              assignmentData.format ||
                            !editingAssignment.url
                          }
                        />

                        {editingAssignment?.url && !assignmentFile && (
                          <p className="text-[10px] text-gray-400 mt-1">
                            Leave empty to keep the existing file.
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-gray-600">
                          Duration (minutes)
                        </label>

                        <input
                          type="number"
                          name="duration"
                          min="1"
                          value={assignmentData.duration}
                          onChange={handleAssignmentChange}
                          required
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mt-1 outline-none focus:border-violet-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-gray-600">
                          Difficulty
                        </label>

                        <select
                          name="level"
                          value={assignmentData.level}
                          onChange={handleAssignmentChange}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mt-1 outline-none focus:border-violet-500"
                        >
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-gray-600">
                          Total marks
                        </label>

                        <input
                          type="number"
                          name="totalMarks"
                          min="1"
                          value={assignmentData.totalMarks}
                          onChange={handleAssignmentChange}
                          required
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mt-1 outline-none focus:border-violet-500"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-gray-600">
                          Passing marks
                        </label>

                        <input
                          type="number"
                          name="passingMarks"
                          min="0"
                          max={assignmentData.totalMarks || undefined}
                          value={assignmentData.passingMarks}
                          onChange={handleAssignmentChange}
                          required
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mt-1 outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs text-gray-600">
                        Deadline
                      </label>

                      <input
                        type="datetime-local"
                        name="deadline"
                        value={assignmentData.deadline}
                        onChange={handleAssignmentChange}
                        required
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mt-1 outline-none focus:border-violet-500"
                      />
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={
                          !assignmentData.title.trim() ||
                          !assignmentData.instruction.trim() ||
                          Number(assignmentData.passingMarks) >
                            Number(assignmentData.totalMarks)
                        }
                        className="flex items-center gap-1 bg-violet-600 text-white rounded-lg px-4 py-2 text-xs disabled:opacity-50"
                      >
                        <Check size={14} />
                        {editingAssignment
                          ? "Update"
                          : "Create assignment"}
                      </button>

                      <button
                        type="button"
                        onClick={resetAssignmentForm}
                        className="flex items-center gap-1 text-gray-500 text-xs px-3 py-2"
                      >
                        <X size={14} />
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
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
