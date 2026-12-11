import { QrCode } from "lucide-react";

import { CHECKOUT_MESSAGES } from "../../../../enums/lessonEnums";

const QR_CODE_IMAGE_URL =
  "/Screenshot_2026-12-07-11-44-32-63_944a2809ea1b4cda6ef12d1db9048ed3.jpg";

function QrCheckoutPanel() {
  return (
    <div className="rounded-lg border border-gray-200 p-4 text-center">
      <h2 className="text-sm font-semibold text-gray-800">
        {CHECKOUT_MESSAGES.SCAN_TO_PAY}
      </h2>
      {QR_CODE_IMAGE_URL ? (
        <img
          src={QR_CODE_IMAGE_URL}
          alt={CHECKOUT_MESSAGES.PAYMENT_QR_CODE}
          className="mx-auto mt-4 aspect-square w-48 object-contain"
        />
      ) : (
        <div className="mx-auto mt-4 flex aspect-square w-48 flex-col items-center justify-center gap-2 rounded-lg bg-gray-50 text-gray-400">
          <QrCode size={56} />
          <span className="text-xs">
            {CHECKOUT_MESSAGES.QR_CODE_WILL_APPEAR}
          </span>
        </div>
      )}
      <p className="mt-3 text-xs text-gray-500">
        {CHECKOUT_MESSAGES.SCAN_QR_WITH_PAYMENT_APP}
      </p>
    </div>
  );
}

export default QrCheckoutPanel;
