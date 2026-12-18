
import { useEffect, useState } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";

import api from "../../../../service/api";
import { API_URL } from "../../../../service/apiConstant.jsx";
import { LESSON_MESSAGES } from "../../../../enums/lessonEnums";
import PdfLessonViewer from "./PdfLessonViewer.jsx";
import PptLessonViewer from "./PptLessonViewer.jsx";

function LessonVideoPlayer({
  courseId,
  moduleId,
  onProgressUpdated,
  onActivityRecorded,
}) {
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [selectedResourceId, setSelectedResourceId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [completingLessonId, setCompletingLessonId] = useState("");
  const [activityStartedAt, setActivityStartedAt] = useState(Date.now());

  const selectedLesson =
    lessons.find((lesson) => String(lesson._id) === selectedLessonId) ||
    lessons[0];
  const lessonFormat = String(selectedLesson?.format || "").toLowerCase();
  const isPdfResource = ["resource", "resources"].includes(lessonFormat);
  const pdfResources = isPdfResource
    ? [
        ...(selectedLesson?.resources || []).map((resource, index) => ({
          id: String(resource?._id || resource?.publicId || `resource-${index}`),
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
  const moduleCompletedLessons = lessons.filter((lesson) =>
    completedLessonIds.includes(String(lesson._id)),
  ).length;
  const moduleProgress = lessons.length
    ? Math.round((moduleCompletedLessons / lessons.length) * 100)
    : 0;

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

  useEffect(() => {
    if (!courseId) return;

    const controller = new AbortController();

    api
      .get(`/learner/courses/${courseId}/progress`, {
        signal: controller.signal,
      })
      .then((response) => {
        setCompletedLessonIds(response.data?.data?.completedLessonIds || []);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted && requestError?.response?.status !== 404) {
          console.error(
            requestError?.response?.data?.message ||
              requestError?.message ||
              "Unable to load lesson progress.",
          );
        }
      });

    return () => controller.abort();
  }, [courseId]);

  useEffect(() => {
    setActivityStartedAt(Date.now());
  }, [selectedLessonId, moduleId]);

  useEffect(() => {
    const recordActivity = async () => {
      const elapsedMinutes = Math.floor((Date.now() - activityStartedAt) / 60000);
      if (elapsedMinutes < 1) return;

      try {
        await api.post("/learner/learning-activity", {
          durationMinutes: elapsedMinutes,
          activityDate: new Date().toISOString(),
        });
        onActivityRecorded?.();
      } catch (requestError) {
        console.error(
          requestError?.response?.data?.message ||
            requestError?.message ||
            "Unable to record learning activity.",
        );
      }
    };

    return () => {
      recordActivity();
    };
  }, [selectedLessonId, moduleId, activityStartedAt]);

  return (
    <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="order-2 min-w-0 lg:order-1">
        {lessonFormat === "video" && mediaUrl ? (
          <video
            key={selectedLesson._id}
            src={mediaUrl}
            controls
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

        {error && (
          <p className="mt-3 text-xs text-red-600">{error}</p>
        )}

        {selectedLesson && (
          <div className="mt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#24213d]">
                  {selectedLesson.title}
                </h2>

                {lessonFormat !== "article" &&
                  (selectedLesson.notes || selectedLesson.description) && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-500">
                    {selectedLesson.notes || selectedLesson.description}
                  </p>
                  )}
              </div>

              {completedLessonIds.includes(String(selectedLesson._id)) ? (
                <button
                  type="button"
                  disabled
                  className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 text-xs font-bold text-emerald-700"
                >
                  <CheckCircle2 size={16} />
                  Completed
                </button>
              ) : (
                <button
                  type="button"
                  disabled={
                    !courseId ||
                    completingLessonId === String(selectedLesson._id)
                  }
                  onClick={async () => {
                    const lessonId = String(selectedLesson._id);
                    setCompletingLessonId(lessonId);
                    try {
                      const response = await api.post(
                        `/learner/courses/${courseId}/lessons/${lessonId}/complete`,
                      );
                      setCompletedLessonIds(
                        response.data?.data?.completedLessonIds || [],
                      );
                      onProgressUpdated?.();
                      toast.success(
                        response.data?.message ||
                          "Lesson marked as completed.",
                      );
                    } catch (requestError) {
                      toast.error(
                        requestError?.response?.data?.message ||
                          requestError?.message ||
                          "Unable to mark lesson as completed.",
                      );
                    } finally {
                      setCompletingLessonId("");
                    }
                  }}
                  className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#6554c0] px-4 text-xs font-bold text-white shadow-[0_6px_16px_rgba(101,84,192,0.18)] transition hover:bg-[#5948af] disabled:cursor-wait disabled:opacity-70"
                >
                  <Check size={16} />
                  Mark as completed
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <aside className="order-1 rounded-xl border border-gray-100 p-4 lg:order-2">
        <h2 className="text-sm font-bold text-[#24213d]">
          {LESSON_MESSAGES.HEADING}
        </h2>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500">
            <span>Module progress</span>
            <span>{moduleProgress}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#7054ed] transition-[width]"
              style={{ width: `${moduleProgress}%` }}
            />
          </div>
        </div>

        {loading ? (
          <p className="mt-3 text-xs text-gray-500">
            {LESSON_MESSAGES.LOADING_LESSONS}
          </p>
        ) : lessons.length > 0 ? (
          <div className="mt-3 max-h-80 space-y-1 overflow-y-auto">
            {lessons.map((lesson, index) => {
              const isSelected =
                String(lesson._id) === String(selectedLesson?._id);
              const isCompleted = completedLessonIds.includes(
                String(lesson._id),
              );

              return (
                <button
                  key={lesson._id}
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(String(lesson._id));
                    setSelectedResourceId("");
                  }}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs transition ${
                    isSelected
                      ? "bg-violet-50 font-semibold text-violet-700"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {isCompleted ? (
                      <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
                    ) : (
                      <span className="w-[14px] shrink-0 text-center text-[10px] text-gray-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    )}
                    <span className="truncate">{lesson.title}</span>
                  </span>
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
