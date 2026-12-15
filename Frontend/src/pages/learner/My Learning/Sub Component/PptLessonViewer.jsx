import { FileDown } from "lucide-react";
import { PPT_VIEWER_URL } from "../../../../service/apiConstant";

function PptLessonViewer({ title, url }) {
  const presentationUrl = url || "";
  const viewerUrl = PPT_VIEWER_URL?.includes("{{url}}")
    ? PPT_VIEWER_URL.replace(
        "{{url}}",
        encodeURIComponent(presentationUrl),
      )
    : "";

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileDown size={16} className="shrink-0 text-violet-600" />
          <span className="truncate text-xs font-medium text-gray-700">
            {title}
          </span>
        </div>
        <a
            href={presentationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs font-semibold text-violet-600 hover:text-violet-800"
        >
          Open presentation
        </a>
      </div>
      {viewerUrl ? (
        <iframe
          title={`${title} presentation`}
          src={viewerUrl}
          allowFullScreen
          className="h-[min(70vh,640px)] w-full"
        />
      ) : (
        <div className="flex h-[min(70vh,640px)] items-center justify-center px-4 text-center">
          <a
            href={presentationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white"
          >
            Open presentation
          </a>
        </div>
      )}
    </div>
  );
}

export default PptLessonViewer;
