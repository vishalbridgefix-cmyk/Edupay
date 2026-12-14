import { FileDown } from "lucide-react";

function PptLessonViewer({ title, url }) {
  const viewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;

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
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs font-semibold text-violet-600 hover:text-violet-800"
        >
          Open presentation
        </a>
      </div>
      <iframe
        title={`${title} presentation`}
        src={viewerUrl}
        allowFullScreen
        className="h-[min(70vh,640px)] w-full"
      />
    </div>
  );
}

export default PptLessonViewer;
