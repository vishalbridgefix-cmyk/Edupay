import { useEffect, useState } from "react";

import api from "../../../../service/api";
import { API_URL } from "../../../../service/apiConstant.jsx";
import { LESSON_MESSAGES } from "../../../../enums/lessonEnums";
import PdfLessonViewer from "./PdfLessonViewer.jsx";
import PptLessonViewer from "./PptLessonViewer.jsx";

function LessonVideoPlayer({ moduleId, courseId }) {
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [selectedResourceId, setSelectedResourceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedLessons, setCompletedLessons] = useState([]);
  const [completionLoading, setCompletionLoading] = useState(false);

  const selectedLesson =
    lessons.find((lesson) => String(lesson._id) === selectedLessonId) ||
    lessons[0];

  const isLessonCompleted = completedLessons.includes(
    String(selectedLesson?._id),
  );

  const handleLessonComplete = async (lessonId = selectedLesson?._id) => {
    if (!courseId || !lessonId || completedLessons.includes(String(lessonId))) {
      return;
    }

    setCompletionLoading(true);

    try {
      await api.patch(`/enrollments/${courseId}/lessons/${lessonId}/complete`);

      setCompletedLessons((previous) => [...previous, String(lessonId)]);
    } catch (error) {
      console.error(
        "Failed to mark lesson as completed:",
        error.response?.data?.message || error.message,
      );

      setError(
        error.response?.data?.message || "Failed to mark lesson as completed.",
      );
    } finally {
      setCompletionLoading(false);
    }
  };

  const lessonFormat = String(selectedLesson?.format || "").toLowerCase();
  const isPdfResource = ["resource", "resources"].includes(lessonFormat);

  const pdfResources = isPdfResource
    ? [
        ...(selectedLesson?.resources || []).map((resource, index) => ({
          id: String(
            resource?._id || resource?.publicId || `resource-${index}`,
          ),
          resourceId: resource?._id || resource?.publicId || "",
          name:
            resource?.name ||
            `${selectedLesson?.title || "Resource"} ${index + 1}`,
          url: resource?.url?.trim() || "",
        })),
        ...(!selectedLesson?.resources?.length &&
        (selectedLesson?.resourceUrl?.trim() ||
          selectedLesson?.videoUrl?.trim())
          ? [
              {
                id: selectedLesson?.resourcePublicId || "primary",
                resourceId: selectedLesson?.resourcePublicId || "",
                name: selectedLesson?.title || "Lesson PDF",
                url:
                  selectedLesson?.resourceUrl?.trim() ||
                  selectedLesson?.videoUrl?.trim(),
              },
            ]
          : []),
      ].filter((item) => item.url)
    : [];

  const activePdfResource =
    pdfResources.find((item) => item.id === selectedResourceId) ||
    pdfResources[0];

  const mediaUrl =
    lessonFormat === "slides"
      ? selectedLesson?.slidesUrl?.trim() || selectedLesson?.videoUrl?.trim()
      : isPdfResource
        ? activePdfResource && selectedLesson?._id
          ? API_URL.Lesson.getResourceFile(
              selectedLesson._id,
              activePdfResource.resourceId,
            )
          : ""
        : selectedLesson?.videoUrl?.trim();

  const hasArticleContent =
    lessonFormat === "article" &&
    Boolean(selectedLesson?.notes || selectedLesson?.description);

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
      setSelectedResourceId("");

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
      <div className="order-2 min-w-0 lg:order-1">
        {lessonFormat === "video" && mediaUrl ? (
          <video
            key={selectedLesson._id}
            src={mediaUrl}
            controls
            onEnded={() => handleLessonComplete(selectedLesson._id)}
            playsInline
            preload="metadata"
            aria-label={selectedLesson.title}
            className="aspect-video w-full rounded-xl bg-[#252143] object-contain"
          >
            {LESSON_MESSAGES.VIDEO_NOT_SUPPORTED}
          </video>
        ) : lessonFormat === "slides" && mediaUrl ? (
          <PptLessonViewer title={selectedLesson.title} url={mediaUrl} />
        ) : isPdfResource && mediaUrl ? (
          <div className="space-y-3">
            {pdfResources.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {pdfResources.map((resource) => {
                  const isActive = resource.id === activePdfResource?.id;

                  return (
                    <button
                      key={resource.id}
                      type="button"
                      onClick={() => setSelectedResourceId(resource.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                        isActive
                          ? "border-violet-600 bg-violet-50 text-violet-700"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {resource.name}
                    </button>
                  );
                })}
              </div>
            )}

            <PdfLessonViewer
              key={`${selectedLesson._id}-${activePdfResource?.id}`}
              title={activePdfResource?.name || selectedLesson.title}
              url={mediaUrl}
            />
          </div>
        ) : hasArticleContent ? (
          <article className="min-h-64 rounded-xl border border-gray-200 bg-white p-5">
            <p className="whitespace-pre-line text-sm leading-6 text-gray-600">
              {selectedLesson.notes || selectedLesson.description}
            </p>
          </article>
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-xl bg-[#252143] px-5 text-center text-sm text-white">
            {loading
              ? LESSON_MESSAGES.LOADING
              : selectedLesson
                ? "No lesson content is available."
                : LESSON_MESSAGES.NO_LESSONS}
          </div>
        )}

        {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

        {selectedLesson && (
          <div className="mt-4">
            <h2 className="text-base font-bold text-[#24213d]">
              {selectedLesson.title}
            </h2>

            {lessonFormat !== "article" &&
              (selectedLesson.notes || selectedLesson.description) && (
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-500">
                  {selectedLesson.notes || selectedLesson.description}
                </p>
              )}

            {lessonFormat !== "video" && (
              <button
                type="button"
                onClick={() => handleLessonComplete(selectedLesson._id)}
                disabled={isLessonCompleted || completionLoading}
                className={`mt-4 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isLessonCompleted
                    ? "cursor-not-allowed bg-green-50 text-green-700"
                    : "bg-violet-600 text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                }`}
              >
                {isLessonCompleted
                  ? "Completed"
                  : completionLoading
                    ? "Saving..."
                    : "Mark as Completed"}
              </button>
            )}
          </div>
        )}
      </div>

      <aside className="order-1 rounded-xl border border-gray-100 p-4 lg:order-2">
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
                  onClick={() => {
                    setSelectedLessonId(String(lesson._id));
                    setSelectedResourceId("");
                    setError("");
                  }}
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
