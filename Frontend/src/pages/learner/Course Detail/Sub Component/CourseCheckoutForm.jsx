import { useState } from "react";
import { ChevronDown, CreditCard, QrCode, X } from "lucide-react";
import {
  siAmericanexpress,
  siDiscover,
  siMastercard,
  siVisa,
} from "simple-icons";

import { formatPrice } from "./paymentUtils.js";

const QR_CODE_IMAGE_URL =
  "/Screenshot_2026-12-07-11-44-32-63_944a2809ea1b4cda6ef12d1db9048ed3.jpg";
const CARD_BRANDS = [
  { label: "Visa", icon: siVisa },
  { label: "Mastercard", icon: siMastercard },
  { label: "American Express", icon: siAmericanexpress },
  { label: "Discover", icon: siDiscover },
];

function CardBrandLogo({ icon, label }) {
  return (
    <svg
      aria-label={`${label} logo`}
      role="img"
      viewBox={icon.viewBox}
      className="h-5 w-9 shrink-0"
    >
      <path d={icon.path} fill={`#${icon.hex}`} />
    </svg>
  );
}

function CourseCheckoutForm({ course, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [selectedCardBrand, setSelectedCardBrand] = useState(CARD_BRANDS[0]);
  const [isCardBrandMenuOpen, setIsCardBrandMenuOpen] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const selectPaymentMethod = (method) => {
    setPaymentMethod(method);
    setSubmitted(false);
  };

  return (
    <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close demo checkout"
          className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="rounded bg-amber-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
          Test mode
        </span>
        <span className="text-xs text-gray-500">Demo checkout</span>
      </div>

      <div className="mb-5 border-b border-gray-100 pb-5">
        <p className="text-sm font-medium text-gray-700">{course.title}</p>
        <p className="mt-1 text-2xl font-bold text-[#24213d]">
          {formatPrice(course.price)}
        </p>
      </div>

      {submitted && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          Demo submitted. No payment was processed.
        </p>
      )}

      {!paymentMethod ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-800">
            Choose a payment method
          </h2>
          <button
            type="button"
            onClick={() => selectPaymentMethod("card")}
            className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-4 text-left transition hover:border-violet-500 hover:bg-violet-50"
          >
            <CreditCard size={20} className="text-violet-600" />
            <span className="text-sm font-semibold text-gray-800">Card</span>
          </button>
          <button
            type="button"
            onClick={() => selectPaymentMethod("qr")}
            className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-4 text-left transition hover:border-violet-500 hover:bg-violet-50"
          >
            <QrCode size={20} className="text-violet-600" />
            <span className="text-sm font-semibold text-gray-800">
              QR code
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => selectPaymentMethod(null)}
            className="text-sm font-medium text-violet-600 transition hover:text-violet-800"
          >
            Change payment method
          </button>

          {paymentMethod === "qr" ? (
            <div className="rounded-lg border border-gray-200 p-4 text-center">
              <h2 className="text-sm font-semibold text-gray-800">
                Scan to pay
              </h2>
              {QR_CODE_IMAGE_URL ? (
                <img
                  src={QR_CODE_IMAGE_URL}
                  alt="Payment QR code"
                  className="mx-auto mt-4 aspect-square w-48 object-contain"
                />
              ) : (
                <div className="mx-auto mt-4 flex aspect-square w-48 flex-col items-center justify-center gap-2 rounded-lg bg-gray-50 text-gray-400">
                  <QrCode size={56} />
                  <span className="text-xs">QR code will appear here</span>
                </div>
              )}
              <p className="mt-3 text-xs text-gray-500">
                Scan this QR code with your payment app.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="space-y-4"
            >
              <label className="block text-xs font-medium text-gray-700">
                Email
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="email@example.com"
                  className="mt-1.5 h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-gray-800">
                  Card details
                </legend>
                <div
                  className="relative pt-1"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setIsCardBrandMenuOpen(false);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setIsCardBrandMenuOpen(false);
                    }
                  }}
                >
                  <span className="mb-1.5 block text-xs font-medium text-gray-700">
                    Card network
                  </span>
                  <button
                    type="button"
                    role="combobox"
                    aria-label="Select card network"
                    aria-haspopup="listbox"
                    aria-expanded={isCardBrandMenuOpen}
                    aria-controls="card-brand-options"
                    onClick={() =>
                      setIsCardBrandMenuOpen((isOpen) => !isOpen)
                    }
                    className="flex h-11 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <span className="flex items-center gap-2">
                      <CardBrandLogo
                        icon={selectedCardBrand.icon}
                        label={selectedCardBrand.label}
                      />
                      {selectedCardBrand.label}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${
                        isCardBrandMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isCardBrandMenuOpen && (
                    <div
                      id="card-brand-options"
                      role="listbox"
                      aria-label="Card networks"
                      className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white p-1 shadow-lg"
                    >
                      {CARD_BRANDS.map((brand) => (
                        <button
                          key={brand.label}
                          type="button"
                          role="option"
                          aria-selected={
                            selectedCardBrand.label === brand.label
                          }
                          onClick={() => {
                            setSelectedCardBrand(brand);
                            setIsCardBrandMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm text-gray-700 transition hover:bg-violet-50"
                        >
                          <CardBrandLogo
                            icon={brand.icon}
                            label={brand.label}
                          />
                          {brand.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <label className="block text-xs font-medium text-gray-700">
                  Card information
                  <input
                    type="text"
                    name="cardNumber"
                    inputMode="numeric"
                    maxLength={19}
                    required
                    placeholder="1234 1234 1234 1234"
                    className="mt-1.5 h-10 w-full rounded-t-md border border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="grid grid-cols-2">
                    <input
                      type="text"
                      name="expiry"
                      inputMode="numeric"
                      maxLength={7}
                      required
                      placeholder="MM / YY"
                      aria-label="Card expiration date"
                      className="h-10 rounded-bl-md border border-t-0 border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <input
                      type="text"
                      name="cvc"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      placeholder="CVC"
                      aria-label="Card security code"
                      className="h-10 rounded-br-md border border-l-0 border-t-0 border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </span>
                </label>
              </fieldset>

              <label className="block text-xs font-medium text-gray-700">
                Cardholder name
                <input
                  type="text"
                  name="cardholder"
                  required
                  placeholder="Full name on card"
                  className="mt-1.5 h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <label className="block text-xs font-medium text-gray-700">
                Country or region
                <select
                  name="country"
                  defaultValue="LK"
                  required
                  className="mt-1.5 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="LK">Sri Lanka</option>
                  <option value="IN">India</option>
                  <option value="US">United States</option>
                  <option value="GB">United Kingdom</option>
                  <option value="CA">Canada</option>
                </select>
              </label>

              <button
                type="submit"
                className="w-full rounded-md bg-[#0877d1] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0668b8]"
              >
                Pay {formatPrice(course.price)}
              </button>
            </form>
          )}
        </div>
      )}

      <p className="mt-4 text-center text-[10px] leading-4 text-gray-500">
        Test form only. Do not enter real payment details; this demo does not
        charge or save card information.
      </p>
    </section>
  );
}

export default CourseCheckoutForm;
