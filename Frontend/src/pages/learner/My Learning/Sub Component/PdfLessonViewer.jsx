import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

import api from "../../../../service/api";

const toAbsoluteUrl = (url) => {
  if (!url || !url.startsWith("/")) {
    return url || "";
  }

  const baseUrl = (api.defaults.baseURL || "").replace(/\/$/, "");
  return `${baseUrl}${url}`;
};

function PdfLessonViewer({ title, url }) {
  const isApiResourceUrl = Boolean(url?.startsWith("/"));
  const openPdfUrl = toAbsoluteUrl(url);

  const [pdfState, setPdfState] = useState({
    url: "",
    blobUrl: "",
    error: "",
  });

  useEffect(() => {
    if (!url || !isApiResourceUrl) {
      return undefined;
    }

    const controller = new AbortController();
    let objectUrl = "";

    const loadPdf = async () => {
      try {
        const response = await api.get(url, {
          responseType: "blob",
          signal: controller.signal,
        });

        const pdfBlob = new Blob([response.data], { type: "application/pdf" });
        objectUrl = URL.createObjectURL(pdfBlob);

        if (!controller.signal.aborted) {
          setPdfState({ url, blobUrl: objectUrl, error: "" });
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch {
        if (!controller.signal.aborted) {
          setPdfState({
            url,
            blobUrl: "",
            error: "Unable to load this PDF right now.",
          });
        }
      }
    };

    loadPdf();

    return () => {
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isApiResourceUrl, url]);

  const isCurrentUrl = pdfState.url === url;
  const loading = isApiResourceUrl && Boolean(url) && !isCurrentUrl;
  const error = isApiResourceUrl && isCurrentUrl ? pdfState.error : "";
  const viewerSrc = isApiResourceUrl
    ? isCurrentUrl
      ? pdfState.blobUrl
      : ""
    : url;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileText size={16} className="shrink-0 text-violet-600" />
          <span className="truncate text-xs font-medium text-gray-700">
            {title}
          </span>
        </div>
        <a
          href={openPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs font-semibold text-violet-600 hover:text-violet-800"
        >
          Open PDF
        </a>
      </div>

      {loading ? (
        <div className="flex h-[min(70vh,640px)] items-center justify-center px-4 text-sm text-gray-500">
          Loading PDF...
        </div>
      ) : error ? (
        <div className="flex h-[min(70vh,640px)] flex-col items-center justify-center gap-2 px-4 text-center">
          <p className="text-sm text-red-600">{error}</p>
          <a
            href={openPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-violet-600 hover:text-violet-800"
          >
            Open PDF in a new tab
          </a>
        </div>
      ) : viewerSrc ? (
        <iframe
          title={`${title} PDF`}
          src={viewerSrc}
          className="h-[min(70vh,640px)] w-full border-0"
        />
      ) : null}
    </div>
  );
}

export default PdfLessonViewer;
