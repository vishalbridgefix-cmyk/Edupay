import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../../../service/api";

import AchievementStatCard from "./Sub Components/AchievementStatCard.jsx";
import CertificateCard from "./Sub Components/CertificateCard.jsx";
import CertificateEligibility from "./Sub Components/CertificateEligibility.jsx";

function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/learner/certificates", { signal: controller.signal })
      .then((response) => {
        setCertificates(response.data?.data?.certificates || []);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            requestError?.response?.data?.message ||
              requestError?.message ||
              "Unable to load certificates.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const downloadCertificate = (certificate) => {
    const certificateId = certificate.id || certificate._id;
    if (!certificateId) {
      toast.error("Certificate could not be downloaded.");
      return;
    }
    const certificateWindow = window.open("", "_blank");
    if (!certificateWindow) {
      toast.error("Please allow popups to download the certificate.");
      return;
    }

    fetch("/certificate-template.html")
      .then((response) => {
        if (!response.ok) throw new Error("Certificate template not found.");
        return response.text();
      })
      .then((template) => {
        const html = template
          .replaceAll(
            "{{CERTIFICATE_TITLE}}",
            certificate.title || "Certificate",
          )
          .replaceAll("{{LEARNER_NAME}}", certificate.learnerName || "Learner")
          .replaceAll(
            "{{COURSE_NAME}}",
            certificate.title || "Completed Course",
          )
          .replaceAll("{{ISSUE_DATE}}", certificate.date || "");

        certificateWindow.document.open();
        certificateWindow.document.write(html);
        certificateWindow.document.close();
        toast.success("Certificate opened for printing and download.");
      })
      .catch((requestError) => {
        certificateWindow.close();
        toast.error(
          requestError?.message || "Certificate could not be generated.",
        );
      });
  };

  return (
    <div className="pb-8">
      <section className="rounded-2xl border border-gray-100 bg-white px-4 py-3 sm:px-5">
        <p className="text-[12px] font-semibold text-[#555666]">
          Your achievements
        </p>
        <p className="mt-1 text-[10px] text-gray-400">
          Certificates earned and milestones achieved through your learning
          journey.
        </p>

        <div className="mt-3 grid grid-cols-3 divide-x divide-gray-100">
          <AchievementStatCard
            value={certificates.length}
            label="Certificates earned"
          />
          <AchievementStatCard
            value={
              certificates.filter(
                (certificate) =>
                  String(certificate.type).toUpperCase() === "COURSE",
              ).length
            }
            label="Course completion"
            tone="green"
          />
          <AchievementStatCard
            value={
              certificates.filter(
                (certificate) =>
                  String(certificate.type).toUpperCase() === "ASSIGNMENT",
              ).length
            }
            label="Assignment achievement"
            tone="purple"
          />
        </div>
      </section>

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-m font-bold text-[#302d44]">
            Earned certificates
          </h2>
        </div>

        {loading ? (
          <p className="py-10 text-center text-xs text-gray-400">
            Loading certificates...
          </p>
        ) : error ? (
          <p role="alert" className="py-10 text-center text-xs text-red-600">
            {error}
          </p>
        ) : certificates.length ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {certificates.map((certificate) => (
              <CertificateCard
                key={certificate.id || certificate._id}
                certificate={certificate}
                onDownload={downloadCertificate}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 py-10 text-center">
            <p className="text-xs font-semibold text-gray-600">
              No certificates earned yet
            </p>
            <p className="mt-1 text-[9px] text-gray-400">
              Complete courses and assignments to earn certificates.
            </p>
          </div>
        )}
      </section>

      <CertificateEligibility />
    </div>
  );
}

export default CertificatesPage;
