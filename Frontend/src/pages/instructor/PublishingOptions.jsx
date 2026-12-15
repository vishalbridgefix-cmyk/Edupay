import {
  visibilityOptions,
  enrollmentOptions,
} from "../../helper/courseBuilderData";

function PublishingOptions({
  visibility,
  setVisibility,
  enrollment,
  setEnrollment,
  onPublish,
  isEditing,
  loading,
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5">
      <h2 className="font-semibold text-sm">Publishing options</h2>

      <label className="block text-[10px] text-gray-500 mt-6 mb-3">
        Course visibility
      </label>

      <div className="flex gap-2">
        {visibilityOptions.map((item) => (
          <button
            key={item}
            onClick={() => setVisibility(item)}
            className={`rounded-full px-5 py-2 text-xs ${
              visibility === item ? "bg-violet-600 text-white" : "text-gray-500"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <label className="block text-[10px] text-gray-500 mt-6 mb-3">
        Enrollment
      </label>

      <select
        value={enrollment}
        onChange={(e) => setEnrollment(e.target.value)}
        className="w-full bg-violet-50 rounded-lg px-3 py-3 text-xs text-violet-600 outline-none"
      >
        {enrollmentOptions.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <p className="text-[10px] text-gray-400 mt-6">
        After publishing, learners can discover and enroll in this course.
      </p>

      <button
        onClick={onPublish}
        disabled={loading}
        className="w-full bg-violet-600 text-white rounded-lg py-3 mt-7 text-xs font-semibold disabled:opacity-50"
      >
        {loading ? "Saving..." : isEditing ? "Update course" : "Publish course"}
      </button>

      <p className="text-[10px] text-gray-400 mt-4">
        You can unpublish or edit the course later.
      </p>
    </div>
  );
}

export default PublishingOptions;
