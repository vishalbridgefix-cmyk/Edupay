import { CheckCircle2 } from "lucide-react";

function CertificateEligibility() {
  return (
    <section className="mt-5 rounded-2xl border border-gray-100 bg-white px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-50 text-violet-600">
          <CheckCircle2 size={19} />
        </div>
        <div className="min-w-0">
          <h2 className="text-[13px] font-bold text-[#302d44]">
            How certificate eligibility works
          </h2>
          <p className="mt-1 text-[10px] leading-5 text-gray-400">
            Each course or certificate assignment can be completed and earned
            a certificate. Certificates are issued automatically once final
            course work and assessment requirements are met.
          </p>
        </div>
      </div>
    </section>
  );
}

export default CertificateEligibility;
