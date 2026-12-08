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
import {
  CHECKOUT_CARD_TYPES,
  CHECKOUT_COUNTRIES,
  CHECKOUT_MESSAGES,
  CHECKOUT_PAYMENT_METHODS,
} from "../../../../enums/lessonEnums";
import { formatPrice } from "./paymentUtils.js";

const QR_CODE_IMAGE_URL =
  "/Screenshot_2026-12-07-11-44-32-63_944a2809ea1b4cda6ef12d1db9048ed3.jpg";
const CARD_BRANDS = [
  { label: CHECKOUT_CARD_TYPES.VISA, icon: siVisa },
  { label: CHECKOUT_CARD_TYPES.MASTERCARD, icon: siMastercard },
  { label: CHECKOUT_CARD_TYPES.AMERICAN_EXPRESS, icon: siAmericanexpress },
  { label: CHECKOUT_CARD_TYPES.DISCOVER, icon: siDiscover },
];

function CardBrandLogo({ icon, label }) {
  return (
    <svg
      aria-label={CHECKOUT_MESSAGES.CARD_BRAND_LOGO(label)}
      role="img"
      viewBox={icon.viewBox}
      className="h-5 w-9 shrink-0"
    >
      <path d={icon.path} fill={`#${icon.hex}`} />
    </svg>
  );
}

function CourseCheckoutForm({ course, onClose }) {
  const [paymentMethod, setPaymentMethod] = useState(null); // Selected payment method (card or QR).
  const [selectedCardType, setSelectedCardType] = useState(
    CARD_BRANDS[0].label,
  ); // Selected card network.
  const selectedCardBrand = CARD_BRANDS.find(
    (brand) => brand.label === selectedCardType,
  );
  const [cardNumber, setCardNumber] = useState(""); // Card number entered for checkout.
  const [cvc, setCvc] = useState(""); // Security code entered for checkout.
  const [cardholderName, setCardholderName] = useState(""); // Cardholder name, including saved-card autofill.
  const [expiry, setExpiry] = useState(""); // Expiration date, including saved-card autofill.
  const [selectedSavedCardId, setSelectedSavedCardId] = useState(""); // ID of the selected saved card.
  const [isCardBrandMenuOpen, setIsCardBrandMenuOpen] = useState(false); // Controls the card network menu.
  const [savedCards, setSavedCards] = useState([]); // Saved card summaries for this learner.
  const [isLoadingSavedCards, setIsLoadingSavedCards] = useState(true); // Indicates saved cards are loading.
  const [savedCardError, setSavedCardError] = useState(""); // Error loading or deleting a saved card.
  const [saveCardError, setSaveCardError] = useState(""); // Validation or API error when saving a card summary.
  const [shouldSaveCard, setShouldSaveCard] = useState(false); // Whether to save this card summary after enrollment.
  const [isEnrolling, setIsEnrolling] = useState(false); // Indicates an enrollment request is in progress.
  const [isEnrolled, setIsEnrolled] = useState(false); // Indicates enrollment succeeded.
  const [deletingCardId, setDeletingCardId] = useState(""); // ID of the saved card currently being deleted.

  useEffect(() => {
    const controller = new AbortController();

    const loadSavedCards = async () => {
      try {
        const response = await api.get(API_URL.SavedCard.list, {
          signal: controller.signal,
        });
        setSavedCards(response.data.data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSavedCardError(
            error.response?.data?.message ||
              CHECKOUT_MESSAGES.SAVED_CARDS_LOAD_FAILED,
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
    setSaveCardError("");

    const formData = new FormData(form);
    const cardNumber = String(formData.get("cardNumber") || "").replace(
      /\D/g, //This line remove the space and hyperhence
      "",
    );
    const expiry = String(formData.get("expiry") || "").replace(/\D/g, "");
    const cardHolderName = String(formData.get("cardholder") || "").trim();

    let savedCardPayload;

    if (shouldSaveCard) {
      if (cardNumber.length < 12 || cardNumber.length > 19) {
        setSaveCardError(CHECKOUT_MESSAGES.INVALID_CARD_NUMBER);
        return;
      }

      if (
        expiry.length !== 4 ||
        Number(expiry.slice(0, 2)) < 1 ||
        Number(expiry.slice(0, 2)) > 12
      ) {
        setSaveCardError(CHECKOUT_MESSAGES.INVALID_EXPIRY);
        return;
      }

      if (cardHolderName.length < 3 || cardHolderName.length > 100) {
        setSaveCardError(CHECKOUT_MESSAGES.INVALID_CARDHOLDER_NAME);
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

      toast.success(CHECKOUT_MESSAGES.ENROLLMENT_SUCCESS);
      setIsEnrolled(true);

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
              CHECKOUT_MESSAGES.SAVE_CARD_SUMMARY_FAILED,
          );
        }
      }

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
          ? CHECKOUT_MESSAGES.ENROLLMENT_API_NOT_FOUND
          : !error.response
            ? CHECKOUT_MESSAGES.ENROLLMENT_API_UNAVAILABLE
            : CHECKOUT_MESSAGES.ENROLLMENT_FAILED);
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
    } catch (error) {
      setSavedCardError(
        error.response?.data?.message ||
          CHECKOUT_MESSAGES.SAVED_CARD_DELETE_FAILED,
      );
    } finally {
      setDeletingCardId("");
    }
  };

  const handleSelectSavedCard = (card) => {
    setSelectedCardType(card.cardType);
    setCardNumber("");
    setCvc("");
    setCardholderName(card.cardHolderName);
    setExpiry(`${card.expiryMonth} / ${card.expiryYear.slice(-2)}`);
    setSelectedSavedCardId(card._id);
    setSaveCardError("");
  };

  const selectPaymentMethod = (method) => {
    if (isEnrolled) {
      return;
    }

    setPaymentMethod(method);
    setSaveCardError("");
  };

  return (
    <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label={CHECKOUT_MESSAGES.CLOSE_DEMO_CHECKOUT}
          className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="rounded bg-amber-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
          {CHECKOUT_MESSAGES.TEST_MODE}
        </span>
        <span className="text-xs text-gray-500">
          {CHECKOUT_MESSAGES.DEMO_CHECKOUT}
        </span>
      </div>

      <div className="mb-5 border-b border-gray-100 pb-5">
        <p className="text-sm font-medium text-gray-700">{course.title}</p>
        <p className="mt-1 text-2xl font-bold text-[#24213d]">
          {formatPrice(course.price)}
        </p>
      </div>

      {isEnrolled && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          {CHECKOUT_MESSAGES.ENROLLMENT_SUCCESS_STATUS}
        </p>
      )}

      {!paymentMethod ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-800">
            {CHECKOUT_MESSAGES.CHOOSE_PAYMENT_METHOD}
          </h2>
          <button
            type="button"
            onClick={() => selectPaymentMethod(CHECKOUT_PAYMENT_METHODS.CARD)}
            className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-4 text-left transition hover:border-violet-500 hover:bg-violet-50"
          >
            <CreditCard size={20} className="text-violet-600" />
            <span className="text-sm font-semibold text-gray-800">
              {CHECKOUT_MESSAGES.CARD}
            </span>
          </button>
          <button
            type="button"
            onClick={() => selectPaymentMethod(CHECKOUT_PAYMENT_METHODS.QR)}
            className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-4 text-left transition hover:border-violet-500 hover:bg-violet-50"
          >
            <QrCode size={20} className="text-violet-600" />
            <span className="text-sm font-semibold text-gray-800">
              {CHECKOUT_MESSAGES.QR_CODE}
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
            {CHECKOUT_MESSAGES.CHANGE_PAYMENT_METHOD}
          </button>

          {paymentMethod === CHECKOUT_PAYMENT_METHODS.QR ? (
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
          ) : (
            <>
              <section
                aria-label={CHECKOUT_MESSAGES.SAVED_CARDS}
                className="rounded-lg border border-gray-200 p-3"
              >
                <h2 className="text-sm font-semibold text-gray-800">
                  {CHECKOUT_MESSAGES.SAVED_CARDS}
                </h2>
                {isLoadingSavedCards ? (
                  <p className="mt-2 text-xs text-gray-500">
                    {CHECKOUT_MESSAGES.LOADING_SAVED_CARDS}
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
                                  aria-label={CHECKOUT_MESSAGES.CARD}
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
                                  {CHECKOUT_MESSAGES.CARDHOLDER}
                                </span>
                                <span className="mt-0.5 block truncate text-xs font-medium uppercase">
                                  {card.cardHolderName}
                                </span>
                              </span>
                              <span className="shrink-0 text-right">
                                <span className="block text-[9px] uppercase tracking-wider text-white/60">
                                  {CHECKOUT_MESSAGES.EXPIRES}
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
                              aria-label={CHECKOUT_MESSAGES.DELETE_SAVED_CARD(
                                card.cardType,
                                card.lastFourDigits,
                              )}
                              className="text-xs font-medium text-red-600 hover:text-red-800 disabled:cursor-wait disabled:opacity-50"
                            >
                              {deletingCardId === card._id
                                ? CHECKOUT_MESSAGES.REMOVING
                                : CHECKOUT_MESSAGES.REMOVE}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-gray-500">
                    {CHECKOUT_MESSAGES.NO_SAVED_CARDS}
                  </p>
                )}
                {!isLoadingSavedCards && savedCards.length > 0 && (
                  <p className="mt-3 text-xs leading-5 text-gray-500">
                    {CHECKOUT_MESSAGES.SAVED_CARD_AUTOFILL_INFO}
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
                  {CHECKOUT_MESSAGES.EMAIL}
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder={CHECKOUT_MESSAGES.EMAIL_PLACEHOLDER}
                    className="mt-1.5 h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold text-gray-800">
                    {CHECKOUT_MESSAGES.CARD_DETAILS}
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
                      {CHECKOUT_MESSAGES.CARD_NETWORK}
                    </span>
                    <button
                      type="button"
                      role="combobox"
                      aria-label={CHECKOUT_MESSAGES.SELECT_CARD_NETWORK}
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
                        aria-label={CHECKOUT_MESSAGES.CARD_NETWORKS}
                        className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white p-1 shadow-lg"
                      >
                        {CARD_BRANDS.map((brand) => (
                          <button
                            key={brand.label}
                            type="button"
                            role="option"
                            aria-selected={selectedCardType === brand.label}
                            onClick={() => {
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
                    {CHECKOUT_MESSAGES.CARD_INFORMATION}
                    <input
                      type="text"
                      name="cardNumber"
                      inputMode="numeric"
                      maxLength={19}
                      required
                      placeholder={CHECKOUT_MESSAGES.CARD_NUMBER_PLACEHOLDER}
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
                        placeholder={CHECKOUT_MESSAGES.EXPIRY_PLACEHOLDER}
                        aria-label={CHECKOUT_MESSAGES.CARD_EXPIRY}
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
                        placeholder={CHECKOUT_MESSAGES.CVC_PLACEHOLDER}
                        aria-label={CHECKOUT_MESSAGES.CARD_SECURITY_CODE}
                        value={cvc}
                        onChange={(event) => setCvc(event.target.value)}
                        className="h-10 rounded-br-md border border-l-0 border-t-0 border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </span>
                  </label>
                </fieldset>

                <label className="block text-xs font-medium text-gray-700">
                  {CHECKOUT_MESSAGES.CARDHOLDER_NAME}
                  <input
                    type="text"
                    name="cardholder"
                    required
                    minLength={3}
                    maxLength={100}
                    placeholder={CHECKOUT_MESSAGES.FULL_NAME_ON_CARD}
                    value={cardholderName}
                    onChange={(event) => setCardholderName(event.target.value)}
                    className="mt-1.5 h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>

                <label className="block text-xs font-medium text-gray-700">
                  {CHECKOUT_MESSAGES.COUNTRY_OR_REGION}
                  <select
                    name="country"
                    defaultValue={CHECKOUT_COUNTRIES[0].code}
                    required
                    className="mt-1.5 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {CHECKOUT_COUNTRIES.map(({ code, name }) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-start gap-2 text-xs text-gray-600">
                  <input
                    type="checkbox"
                    checked={shouldSaveCard}
                    onChange={(event) =>
                      setShouldSaveCard(event.target.checked)
                    }
                    className="mt-0.5 accent-violet-600"
                  />
                  <span>{CHECKOUT_MESSAGES.SAVE_CARD_SUMMARY}</span>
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
                    ? CHECKOUT_MESSAGES.ENROLLING
                    : isEnrolled
                      ? CHECKOUT_MESSAGES.ENROLLED
                      : CHECKOUT_MESSAGES.PAY(formatPrice(course.price))}
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <p className="mt-4 text-center text-[10px] leading-4 text-gray-500">
        {CHECKOUT_MESSAGES.DEMO_CHECKOUT_NOTICE}
      </p>
    </section>
  );
}

export default CourseCheckoutForm;
