
import { useEffect, useState } from "react";

import api from "../../../../service/api";
import { LESSON_MESSAGES } from "../../../../enums/lessonEnums";

function LessonVideoPlayer({ moduleId }) {
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedLesson =
    lessons.find((lesson) => String(lesson._id) === selectedLessonId) ||
    lessons[0];

  useEffect(() => {
    if (!moduleId) {
      return undefined;
    }

    const controller = new AbortController();

    const loadLessons = async () => {
      setLoading(true);
      setError("");
      setLessons([]);
      setSelectedLessonId("");

      try {
        const response = await api.get(
          `/instructor/lessons/module/${moduleId}`,
          { signal: controller.signal },
        );

        const moduleLessons = response.data.data || [];

        if (!controller.signal.aborted) {
          setLessons(moduleLessons);
          setSelectedLessonId(moduleLessons[0]?._id || "");
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              LESSON_MESSAGES.LOAD_ERROR,
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadLessons();

    return () => controller.abort();
  }, [moduleId]);

  return (
    <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        {selectedLesson?.videoUrl ? (
          <video
            key={selectedLesson._id}
            src={selectedLesson.videoUrl}
            controls
            playsInline
            preload="metadata"
            aria-label={selectedLesson.title}
            className="aspect-video w-full rounded-xl bg-[#252143] object-contain"
          >
            {LESSON_MESSAGES.VIDEO_NOT_SUPPORTED}
          </video>
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-xl bg-[#252143] px-5 text-center text-sm text-white">
            {loading
              ? LESSON_MESSAGES.LOADING
              : selectedLesson
                ? LESSON_MESSAGES.NO_VIDEO
                : LESSON_MESSAGES.NO_LESSONS}
          </div>
        )}

        {error && (
          <p className="mt-3 text-xs text-red-600">{error}</p>
        )}

        {selectedLesson && (
          <div className="mt-4">
            <h2 className="text-base font-bold text-[#24213d]">
              {selectedLesson.title}
            </h2>

            {(selectedLesson.notes || selectedLesson.description) && (
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-500">
                {selectedLesson.notes || selectedLesson.description}
              </p>
            )}
          </div>
        )}
      </div>

      <aside className="rounded-xl border border-gray-100 p-4">
        <h2 className="text-sm font-bold text-[#24213d]">
          {LESSON_MESSAGES.HEADING}
        </h2>

        {loading ? (
          <p className="mt-3 text-xs text-gray-500">
            {LESSON_MESSAGES.LOADING_LESSONS}
          </p>
        ) : lessons.length > 0 ? (
          <div className="mt-3 max-h-80 space-y-1 overflow-y-auto">
            {lessons.map((lesson, index) => {
              const isSelected =
                String(lesson._id) === String(selectedLesson?._id);

              return (
                <button
                  key={lesson._id}
                  type="button"
                  onClick={() =>
                    setSelectedLessonId(String(lesson._id))
                  }
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs transition ${
                    isSelected
                      ? "bg-violet-50 font-semibold text-violet-700"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")} - {lesson.title}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-xs text-gray-500">
            {LESSON_MESSAGES.EMPTY_MODULE}
          </p>
        )}
      </aside>
    </div>
  );
}

export default LessonVideoPlayer;
