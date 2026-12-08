import { useEffect, useState } from "react";
import { ChevronDown, CreditCard, QrCode, X } from "lucide-react";
import {
  siAmericanexpress,
  siDiscover,
  siMastercard,
  siVisa,
} from "simple-icons";
import { toast } from "react-toastify";

import api from "../../../../service/api";
import { API_URL } from "../../../../service/apiConstant";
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
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [selectedCardBrand, setSelectedCardBrand] = useState(CARD_BRANDS[0]);
  const [selectedCardType, setSelectedCardType] = useState(
    CARD_BRANDS[0].label,
  );
  const [cardNumber, setCardNumber] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [selectedSavedCardId, setSelectedSavedCardId] = useState("");
  const [isCardBrandMenuOpen, setIsCardBrandMenuOpen] = useState(false);
  const [savedCards, setSavedCards] = useState([]);
  const [isLoadingSavedCards, setIsLoadingSavedCards] = useState(true);
  const [savedCardError, setSavedCardError] = useState("");
  const [saveCardError, setSaveCardError] = useState("");
  const [shouldSaveCard, setShouldSaveCard] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [deletingCardId, setDeletingCardId] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadSavedCards = async () => {
      setIsLoadingSavedCards(true);
      setSavedCardError("");

      try {
        const response = await api.get(API_URL.SavedCard.list, {
          signal: controller.signal,
        });
        setSavedCards(response.data.data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSavedCardError(
            error.response?.data?.message || "Unable to load saved cards.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingSavedCards(false);
        }
      }
    };

    loadSavedCards();

    return () => controller.abort();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitted(false);
    setSaveCardError("");

    const formData = new FormData(form);
    const cardNumber = String(formData.get("cardNumber") || "").replace(
      /\D/g,
      "",
    );
    const expiry = String(formData.get("expiry") || "").replace(/\D/g, "");
    const cardHolderName = String(formData.get("cardholder") || "").trim();

    let savedCardPayload;

    if (shouldSaveCard) {
      if (cardNumber.length < 12 || cardNumber.length > 19) {
        setSaveCardError("Enter a valid card number before saving.");
        return;
      }

      if (
        expiry.length !== 4 ||
        Number(expiry.slice(0, 2)) < 1 ||
        Number(expiry.slice(0, 2)) > 12
      ) {
        setSaveCardError("Enter the expiry date in MM / YY format.");
        return;
      }

      if (cardHolderName.length < 3 || cardHolderName.length > 100) {
        setSaveCardError(
          "Cardholder name must be between 3 and 100 characters.",
        );
        return;
      }

      savedCardPayload = {
        cardHolderName,
        lastFourDigits: cardNumber.slice(-4),
        expiryMonth: expiry.slice(0, 2),
        expiryYear: `20${expiry.slice(2)}`,
        cardType: selectedCardType,
      };
    }

    setIsEnrolling(true);

    try {
      await api.post(API_URL.Enrollment.create, {
        course: course._id,
        paymentMethod,
      });

      toast.success("Course enrolled successfully");
      setSubmissionMessage("Course enrolled successfully.");
      setSubmitted(true);

      if (savedCardPayload) {
        try {
          const response = await api.post(
            API_URL.SavedCard.list,
            savedCardPayload,
          );
          setSavedCards((cards) => [response.data.data, ...cards]);
          setSavedCardError("");
        } catch (error) {
          setSaveCardError(
            error.response?.data?.message ||
              "Course enrolled, but the card summary could not be saved.",
          );
        }
      }

      setIsEnrolled(true);
      setShouldSaveCard(false);
      form.reset();
      setCardNumber("");
      setCvc("");
      setCardholderName("");
      setExpiry("");
      setSelectedSavedCardId("");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (error.response?.status === 404
          ? "Enrollment API not found. Add POST /api/learner/enrollment."
          : !error.response
            ? "Cannot connect to the enrollment API."
            : "Unable to enroll in this course.");
      toast.error(errorMessage);
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleDeleteSavedCard = async (cardId) => {
    setSavedCardError("");
    setDeletingCardId(cardId);

    try {
      await api.delete(`${API_URL.SavedCard.list}/${cardId}`);
      setSavedCards((cards) => cards.filter((card) => card._id !== cardId));
      setSelectedSavedCardId((selectedId) =>
        selectedId === cardId ? "" : selectedId,
      );
      setSavedCardError("");
    } catch (error) {
      setSavedCardError(
        error.response?.data?.message || "Unable to delete this saved card.",
      );
    } finally {
      setDeletingCardId("");
    }
  };

  const handleSelectSavedCard = (card) => {
    const savedBrand = CARD_BRANDS.find(
      (brand) => brand.label === card.cardType,
    );

    if (savedBrand) {
      setSelectedCardBrand(savedBrand);
    } else {
      setSelectedCardBrand(null);
    }

    setSelectedCardType(card.cardType);
    setCardNumber("");
    setCvc("");
    setCardholderName(card.cardHolderName);
    setExpiry(`${card.expiryMonth} / ${card.expiryYear.slice(-2)}`);
    setSelectedSavedCardId(card._id);
    setSaveCardError("");
    setSubmitted(false);
  };

  const selectPaymentMethod = (method) => {
    if (isEnrolled) {
      return;
    }

    setPaymentMethod(method);
    setSubmitted(false);
    setSaveCardError("");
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
          {submissionMessage}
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
            disabled={isEnrolled}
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
            <>
              <section
                aria-label="Saved cards"
                className="rounded-lg border border-gray-200 p-3"
              >
                <h2 className="text-sm font-semibold text-gray-800">
                  Your saved cards
                </h2>
                {isLoadingSavedCards ? (
                  <p className="mt-2 text-xs text-gray-500">
                    Loading saved cards...
                  </p>
                ) : savedCards.length > 0 ? (
                  <ul className="mt-3 space-y-3">
                    {savedCards.map((card) => {
                      const brand = CARD_BRANDS.find(
                        (item) => item.label === card.cardType,
                      );

                      return (
                        <li key={card._id} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => handleSelectSavedCard(card)}
                            aria-pressed={selectedSavedCardId === card._id}
                            className={`w-full rounded-xl border p-4 text-left text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 ${
                              selectedSavedCardId === card._id
                                ? "border-violet-700 bg-gradient-to-br from-violet-800 to-indigo-950 ring-2 ring-violet-500"
                                : "border-slate-700 bg-gradient-to-br from-slate-800 to-slate-950 hover:border-violet-500"
                            }`}
                          >
                            <span className="flex items-center justify-between">
                              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                                {card.cardType}
                              </span>
                              {brand ? (
                                <CardBrandLogo
                                  icon={brand.icon}
                                  label={brand.label}
                                />
                              ) : (
                                <CreditCard
                                  size={20}
                                  aria-label="Card"
                                  className="text-white/80"
                                />
                              )}
                            </span>
                            <span className="mt-5 block font-mono text-lg tracking-[0.18em]">
                              **** **** **** {card.lastFourDigits}
                            </span>
                            <span className="mt-4 flex items-end justify-between gap-3">
                              <span className="min-w-0">
                                <span className="block text-[9px] uppercase tracking-wider text-white/60">
                                  Cardholder
                                </span>
                                <span className="mt-0.5 block truncate text-xs font-medium uppercase">
                                  {card.cardHolderName}
                                </span>
                              </span>
                              <span className="shrink-0 text-right">
                                <span className="block text-[9px] uppercase tracking-wider text-white/60">
                                  Expires
                                </span>
                                <span className="mt-0.5 block text-xs font-medium">
                                  {card.expiryMonth}/{card.expiryYear.slice(-2)}
                                </span>
                              </span>
                            </span>
                          </button>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedCard(card._id)}
                              disabled={Boolean(deletingCardId)}
                              aria-label={`Delete ${card.cardType} ending in ${card.lastFourDigits}`}
                              className="text-xs font-medium text-red-600 hover:text-red-800 disabled:cursor-wait disabled:opacity-50"
                            >
                              {deletingCardId === card._id
                                ? "Removing..."
                                : "Remove"}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-gray-500">
                    No saved cards yet.
                  </p>
                )}
                {!isLoadingSavedCards && savedCards.length > 0 && (
                  <p className="mt-3 text-xs leading-5 text-gray-500">
                    Click a card to fill its saved name, network, and expiry.
                    The full card number and CVC are not stored, so they cannot
                    be autofilled.
                  </p>
                )}
                {savedCardError && (
                  <p role="alert" className="mt-2 text-xs text-red-600">
                    {savedCardError}
                  </p>
                )}
              </section>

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
                      {selectedCardBrand ? (
                        <CardBrandLogo
                          icon={selectedCardBrand.icon}
                          label={selectedCardBrand.label}
                        />
                      ) : (
                        <CreditCard size={20} className="text-violet-600" />
                      )}
                      {selectedCardType}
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
                            selectedCardType === brand.label
                          }
                          onClick={() => {
                            setSelectedCardBrand(brand);
                            setSelectedCardType(brand.label);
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
                    value={cardNumber}
                    onChange={(event) => setCardNumber(event.target.value)}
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
                      value={expiry}
                      onChange={(event) => setExpiry(event.target.value)}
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
                      value={cvc}
                      onChange={(event) => setCvc(event.target.value)}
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
                  minLength={3}
                  maxLength={100}
                  placeholder="Full name on card"
                  value={cardholderName}
                  onChange={(event) => setCardholderName(event.target.value)}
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

              <label className="flex items-start gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={shouldSaveCard}
                  onChange={(event) => setShouldSaveCard(event.target.checked)}
                  className="mt-0.5 accent-violet-600"
                />
                <span>
                  Save this card’s summary to my account for future reference.
                </span>
              </label>

              {saveCardError && (
                <p role="alert" className="text-xs text-red-600">
                  {saveCardError}
                </p>
              )}

              <button
                type="submit"
                disabled={isEnrolling || isEnrolled}
                className="w-full rounded-md bg-[#0877d1] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0668b8] disabled:cursor-wait disabled:opacity-60"
              >
                {isEnrolling
                  ? "Enrolling..."
                  : isEnrolled
                    ? "Enrolled"
                    : `Pay ${formatPrice(course.price)}`}
              </button>
              </form>
            </>
          )}
        </div>
      )}

      <p className="mt-4 text-center text-[10px] leading-4 text-gray-500">
        Demo checkout only. No payment is processed. Clicking Pay enrolls you in
        the course. If selected, only the cardholder name, card type, last four
        digits, and expiry are saved.
      </p>
    </section>
  );
}

export default CourseCheckoutForm;
