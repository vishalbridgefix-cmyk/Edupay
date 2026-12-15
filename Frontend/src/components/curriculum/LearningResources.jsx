
import { FileText, Trash2 } from "lucide-react";
import { API_URL } from "../../service/apiConstant.jsx";

const getLessonResourceViewUrl = (lessonId, resourceId, fallbackUrl) => {
  if (!lessonId) {
    return fallbackUrl;
  }

  const baseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
  return `${baseUrl}${API_URL.Lesson.getResourceFile(lessonId, resourceId)}`;
};

function LearningResources({
  lesson = {},
  editable = false,
  onDeleteResource,
}) {
  const resources = [
    ...(lesson?.slidesUrl
      ? [
          {
            id: lesson?.slidesPublicId || "slides",
            resourceId: lesson?.slidesPublicId,
            name: "Slides",
            url: lesson.slidesUrl,
          },
        ]
      : []),
    ...(lesson?.resources || []).map((resource, index) => {
      const resourceId = resource?._id || resource?.publicId;

      return {
        id: resourceId || `resource-${index}`,
        resourceId,
        name: resource?.name || `Resource ${index + 1}`,
        url: getLessonResourceViewUrl(lesson?._id, resourceId, resource?.url),
      };
    }),
    ...(lesson?.resourceUrl &&
    !lesson?.resources?.some(
      (resource) => resource?.publicId === lesson?.resourcePublicId,
    )
      ? [
          {
            id: lesson?.resourcePublicId || "resource",
            resourceId: lesson?.resourcePublicId,
            name: "Resource",
            url: getLessonResourceViewUrl(
              lesson?._id,
              lesson?.resourcePublicId,
              lesson.resourceUrl,
            ),
          },
        ]
      : []),
  ].filter((file) => file?.url);

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 min-h-[280px]">
      <h2 className="font-semibold text-sm text-gray-900">
        Learning resources
      </h2>

      <p className="text-xs text-gray-400 mt-1">
        Files attached to this lesson.
      </p>

      {resources.length === 0 ? (
        <p className="text-xs text-gray-400 mt-6">
          No resources uploaded yet.
        </p>
      ) : (
        <div className="space-y-4 mt-6">
          {resources.map((file) => (
            <div
              key={file?.id}
              className="flex items-center justify-between gap-3"
            >
              <a
                href={file?.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 min-w-0 text-xs font-medium text-gray-700 hover:text-violet-600"
              >
                <span className="w-8 h-8 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <FileText size={14} />
                </span>
                <span className="truncate">{file?.name}</span>
              </a>

              {editable && (
                <button
                  type="button"
                  onClick={() => onDeleteResource?.(file?.resourceId)}
                  disabled={!file?.resourceId || !onDeleteResource}
                  className="text-red-500 hover:text-red-700 disabled:opacity-50"
                  title="Delete resource"
                  aria-label={`Delete ${file?.name}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default LearningResources;
