import { Award, X } from "lucide-react";

function CertificatePreview({ certificate, onClose }) {
  if (!certificate) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 grid place-items-center bg-[#211d3a]/40 p-4 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-preview-title"
        className="w-full max-w-xl rounded-2xl border border-gray-100 bg-white p-3 shadow-[0_24px_70px_rgba(32,27,67,0.24)] sm:p-4"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="certificate-preview-title" className="text-sm font-bold text-[#302d44]">
            Certificate preview
          </h2>
          <button
            type="button"
            aria-label="Close certificate preview"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
          >
            <X size={16} />
          </button>
        </div>

        <article className="relative aspect-[1.42/1] overflow-hidden rounded-xl border-[10px] border-[#edeaff] bg-white p-5 text-center shadow-inner sm:p-8">
          <div className="absolute inset-3 rounded-lg border border-violet-100" />
          <div className="relative flex h-full flex-col items-center justify-center">
            <div className="grid size-11 place-items-center rounded-full bg-violet-50 text-violet-600 sm:size-14">
              <Award size={26} />
            </div>
            <p className="mt-3 text-[8px] font-bold uppercase tracking-[0.28em] text-violet-500 sm:text-[10px]">
              Certificate of achievement
            </p>
            <p className="mt-4 text-[9px] text-gray-500 sm:text-xs">
              This certificate is awarded to
            </p>
            <p className="mt-1 font-serif text-lg font-bold text-[#302d44] sm:text-2xl">
              {certificate.learnerName || "Learner"}
            </p>
            <p className="mt-3 max-w-sm text-[10px] text-gray-500 sm:text-xs">
              for successfully completing
            </p>
            <p className="mt-1 text-sm font-bold text-violet-700 sm:text-base">
              {certificate.title}
            </p>
            <p className="mt-4 text-[9px] font-medium text-gray-400 sm:text-[10px]">
              {certificate.date}
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}

export default CertificatePreview;
