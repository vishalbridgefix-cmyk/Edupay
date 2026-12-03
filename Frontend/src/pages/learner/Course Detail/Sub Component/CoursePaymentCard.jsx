import { CreditCard, ShieldCheck } from "lucide-react";

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function CoursePaymentCard({ course }) {
  const price = formatPrice(course.price);

  return (
    <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-[#24213d]">Course payment</h2>
      <p className="mt-1 text-sm text-gray-500">
        Review the course price before checkout.
      </p>

      <div className="mt-5 overflow-hidden rounded-xl bg-violet-50">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt=""
            className="h-40 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-violet-100 to-indigo-100">
            <CreditCard size={36} className="text-violet-400" />
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex items-start justify-between gap-4 text-sm">
          <span className="text-gray-500">Course</span>
          <span className="text-right font-medium text-gray-800">
            {course.title}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3">
          <span className="text-sm font-semibold text-gray-800">
            Total due
          </span>
          <span className="text-lg font-bold text-[#24213d]">{price}</span>
        </div>
      </div>

      <button
        type="button"
        disabled
        className="mt-5 w-full cursor-not-allowed rounded-xl bg-violet-300 px-4 py-3 text-sm font-semibold text-white"
      >
        Payment coming soon
      </button>

      <p className="mt-3 text-center text-xs text-gray-500">
        Checkout will be available when payment processing is connected.
      </p>

      <div className="mt-5 flex items-center justify-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-500">
        <ShieldCheck size={15} className="text-emerald-600" />
        Secure payment processing will be added soon
      </div>
    </aside>
  );
}

export default CoursePaymentCard;
