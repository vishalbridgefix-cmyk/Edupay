import { Download } from "lucide-react";

function CertificateCard({ certificate, onDownload }) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-3 transition hover:border-violet-200 hover:shadow-[0_8px_24px_rgba(54,47,94,0.06)]">
      <div className="flex gap-3">
        <div className="flex h-[82px] w-[82px] shrink-0 flex-col items-center justify-center rounded-lg border border-violet-100 bg-[#fbfaff] text-violet-600">
          <span className="text-[9px] font-bold uppercase tracking-[0.12em]">Edupay</span>
          <span className="my-2 text-[16px] font-serif font-bold">A+</span>
          <span className="text-[8px] font-bold uppercase text-gray-400">Certificate</span>
        </div>

        <div className="min-w-0 flex-1">
          <span
            className={`rounded-full px-2 py-1 text-[8px] font-bold ${
              certificate.type === "COURSE"
                ? "bg-violet-50 text-violet-600"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {certificate.type}
          </span>

          <h3 className="mt-2 truncate text-[14px] font-bold text-[#302d44]">
            {certificate.title}
          </h3>
          <p className="mt-1 text-[11px] font-medium text-violet-500">
            {certificate.course}
          </p>
          <p className="mt-2 truncate text-[10px] text-gray-400">
            {certificate.achievement}
          </p>
          <p className="mt-2 text-[9px] font-medium uppercase text-gray-400">
            Issued {certificate.date}
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
        <button
          type="button"
          onClick={() => onDownload(certificate)}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-[11px] font-bold text-gray-600 transition hover:bg-gray-50"
        >
          <Download size={12} />
          Download
        </button>
      </div>
    </article>
  );
}

export default CertificateCard;
