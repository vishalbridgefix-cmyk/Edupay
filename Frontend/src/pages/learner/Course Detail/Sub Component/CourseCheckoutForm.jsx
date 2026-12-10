import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CreditCard, QrCode, X } from "lucide-react";
import { toast } from "react-toastify";

import {
  CHECKOUT_CARD_TYPES,
  CHECKOUT_COUNTRIES,
  CHECKOUT_MESSAGES,
  CHECKOUT_PAYMENT_METHODS,
} from "../../../../enums/lessonEnums";
import {
  clearSaveCardSummaryError,
  deleteSavedCard,
  enrollInCourse,
  fetchSavedCards,
  resetEnrollment,
  saveCardSummary,
} from "../../../../store/slice/learnerSlice";
import { formatPrice } from "./paymentUtils.js";
import CardBrandLogo from "./CardBrandLogo.jsx";
import QrCheckoutPanel from "./QrCheckoutPanel.jsx";
import SavedCardsSection from "./SavedCardsSection.jsx";
import { CARD_BRANDS } from "./cardBrands.js";
const CHECKOUT_INPUT_CLASS =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const CARD_REGEX = {
  VISA: /^4[0-9]{12}(?:[0-9]{3})?$/,
  MASTERCARD:
    /^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/,
  AMERICAN_EXPRESS: /^3[47][0-9]{13}$/,
  DISCOVER: /^(?:6011[0-9]{12}|64[4-9][0-9]{13}|65[0-9]{14})$/,
};

function prefixMatchesRange(digits, minimum, maximum) {
  if (!digits) {
    return false;
  }

  const prefix = digits.slice(0, 4);
  const lowestPossibleNumber = Number(prefix.padEnd(4, "0"));
  const highestPossibleNumber = Number(prefix.padEnd(4, "9"));

  return lowestPossibleNumber <= maximum && highestPossibleNumber >= minimum;
}

function getCardType(cardNumber) {
  const digits = String(cardNumber).replace(/\D/g, "");

  if (/^4/.test(digits)) {
    return CHECKOUT_CARD_TYPES.VISA;
  }

  const firstFourDigits = digits.slice(0, 4);
  const mastercardPrefix =
    /^5[1-5]/.test(digits) ||
    prefixMatchesRange(firstFourDigits, 2221, 2720);

  if (mastercardPrefix) {
    return CHECKOUT_CARD_TYPES.MASTERCARD;
  }

  if (digits === "3" || /^3[47]/.test(digits)) {
    return CHECKOUT_CARD_TYPES.AMERICAN_EXPRESS;
  }

  const discoverPrefix =
    prefixMatchesRange(firstFourDigits, 6011, 6011) ||
    prefixMatchesRange(firstFourDigits, 6440, 6499) ||
    prefixMatchesRange(firstFourDigits, 6500, 6599);

  if (digits && discoverPrefix) {
    return CHECKOUT_CARD_TYPES.DISCOVER;
  }

  return "";
}

function isCompleteCardNumber(cardNumber) {
  const digits = String(cardNumber).replace(/\D/g, "");
  return Object.values(CARD_REGEX).some((regex) => regex.test(digits));
}

function getExpiryError(expiry) {
  const digits = String(expiry).replace(/\D/g, "");

  if (digits.length !== 4) {
    return CHECKOUT_MESSAGES.INVALID_EXPIRY;
  }

  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2));

  if (month < 1 || month > 12) {
    return CHECKOUT_MESSAGES.INVALID_EXPIRY;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return CHECKOUT_MESSAGES.EXPIRED_CARD;
  }

  return "";
}

function CheckoutInput({
  label,
  name,
  inputClassName = CHECKOUT_INPUT_CLASS,
  ...inputProps
}) {
  return (
    <label htmlFor={name} className="block text-xs font-medium text-gray-700">
      <span className="mb-1.5 block">{label}</span>
      <input id={name} name={name} className={inputClassName} {...inputProps} />
    </label>
  );
}

function CourseCheckoutForm({ course, onClose }) {
  const dispatch = useDispatch();
  const {
    savedCards,
    isLoadingSavedCards,
    savedCardError,
    deletingCardId,
    saveCardSummaryError,
    isEnrolling,
    isEnrolled,
  } = useSelector((state) => state.learner);
  const [paymentMethod, setPaymentMethod] = useState(null); // Selected payment method (card or QR).
  const [cardNumber, setCardNumber] = useState(""); // Card number entered for checkout.
  const detectedCardType = getCardType(cardNumber);
  const detectedCardBrand = CARD_BRANDS.find(
    (brand) => brand.label === detectedCardType,
  );
  const [cvc, setCvc] = useState(""); // Security code entered for checkout.
  const [cardholderName, setCardholderName] = useState(""); // Cardholder name, including saved-card autofill.
  const [expiry, setExpiry] = useState(""); // Expiration date, including saved-card autofill.
  const [selectedSavedCardId, setSelectedSavedCardId] = useState(""); // ID of the selected saved card.
  const [saveCardError, setSaveCardError] = useState(""); // Card validation error.
  const [shouldSaveCard, setShouldSaveCard] = useState(false); // Whether to save this card summary after enrollment.

  useEffect(() => {
    dispatch(resetEnrollment());
    dispatch(clearSaveCardSummaryError());
    dispatch(fetchSavedCards());
  }, [dispatch]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSaveCardError("");
    dispatch(clearSaveCardSummaryError());

    const formData = new FormData(form);
    const cardNumber = String(formData.get("cardNumber") || "").replace(
      /\D/g, //This line remove the space and hyperhence
      "",
    );
    const expiry = String(formData.get("expiry") || "").replace(/\D/g, "");
    const cvc = String(formData.get("cvc") || "");
    const cardHolderName = String(formData.get("cardholder") || "").trim();
    const cardType = getCardType(cardNumber);

    let savedCardPayload;

    if (!isCompleteCardNumber(cardNumber)) {
      setSaveCardError(CHECKOUT_MESSAGES.INVALID_CARD_NUMBER);
      return;
    }

    const expiryError = getExpiryError(expiry);
    if (expiryError) {
      setSaveCardError(expiryError);
      return;
    }

    const expectedCvcLength =
      cardType === CHECKOUT_CARD_TYPES.AMERICAN_EXPRESS ? 4 : 3;
    if (!/^\d+$/.test(cvc) || cvc.length !== expectedCvcLength) {
      setSaveCardError(CHECKOUT_MESSAGES.INVALID_CVC);
      return;
    }

    if (shouldSaveCard) {
      if (cardHolderName.length < 3 || cardHolderName.length > 100) {
        setSaveCardError(CHECKOUT_MESSAGES.INVALID_CARDHOLDER_NAME);
        return;
      }

      savedCardPayload = {
        cardHolderName,
        lastFourDigits: cardNumber.slice(-4),
        expiryMonth: expiry.slice(0, 2),
        expiryYear: `20${expiry.slice(2)}`,
        cardType,
      };
    }

    try {
      await dispatch(
        enrollInCourse({
          course: course?._id,
          paymentMethod,
        }),
      ).unwrap();

      toast.success(CHECKOUT_MESSAGES.ENROLLMENT_SUCCESS);

      if (savedCardPayload) {
        dispatch(saveCardSummary(savedCardPayload));
      }

      setShouldSaveCard(false);
      form.reset();
      setCardNumber("");
      setCvc("");
      setCardholderName("");
      setExpiry("");
      setSelectedSavedCardId("");
    } catch (errorMessage) {
      toast.error(
        typeof errorMessage === "string"
          ? errorMessage
          : CHECKOUT_MESSAGES.ENROLLMENT_FAILED,
      );
    }
  };

  const handleDeleteSavedCard = async (cardId) => {
    const result = await dispatch(deleteSavedCard(cardId));
    if (deleteSavedCard.fulfilled.match(result)) {
      setSelectedSavedCardId((selectedId) =>
        selectedId === cardId ? "" : selectedId,
      );
    }
  };

  const handleSelectSavedCard = (card) => {
    setCardNumber("");
    setCvc("");
    setCardholderName(card.cardHolderName);
    setExpiry(`${card.expiryMonth} / ${card.expiryYear?.slice(-2) ?? ""}`);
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
        <p className="text-sm font-medium text-gray-700">{course?.title}</p>
        <p className="mt-1 text-2xl font-bold text-[#24213d]">
          {formatPrice(course?.price)}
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
            <QrCheckoutPanel />
          ) : (
            <>
              <SavedCardsSection
                savedCards={savedCards}
                isLoadingSavedCards={isLoadingSavedCards}
                savedCardError={savedCardError}
                deletingCardId={deletingCardId}
                selectedSavedCardId={selectedSavedCardId}
                onSelectCard={handleSelectSavedCard}
                onDeleteCard={handleDeleteSavedCard}
              />

              <form
                onSubmit={handleSubmit}
                autoComplete="off"
                className="space-y-4"
              >
                <CheckoutInput
                  label={CHECKOUT_MESSAGES.EMAIL}
                  type="email"
                  name="email"
                  required
                  placeholder={CHECKOUT_MESSAGES.EMAIL_PLACEHOLDER}
                />

                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold text-gray-800">
                    {CHECKOUT_MESSAGES.CARD_DETAILS}
                  </legend>
                  <div className="flex min-h-7 items-center gap-2 pt-1 text-xs text-gray-600">
                    <span className="font-medium text-gray-700">
                      {CHECKOUT_MESSAGES.CARD_NETWORK}:
                    </span>
                    {detectedCardBrand ? (
                      <>
                        <CardBrandLogo
                          icon={detectedCardBrand.icon}
                          label={detectedCardBrand.label}
                        />
                        <span>{detectedCardBrand.label}</span>
                      </>
                    ) : (
                      <span>{CHECKOUT_MESSAGES.CARD_NETWORK_NOT_DETECTED}</span>
                    )}
                  </div>
                  <CheckoutInput
                    label={CHECKOUT_MESSAGES.CARD_INFORMATION}
                    type="text"
                    name="cardNumber"
                    inputMode="numeric"
                    maxLength={19}
                    required
                    placeholder={CHECKOUT_MESSAGES.CARD_NUMBER_PLACEHOLDER}
                    value={cardNumber}
                    onChange={(event) => {
                      const digits = event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 19);
                      setCardNumber(digits);
                    }}
                    inputClassName="h-10 w-full rounded-t-md border border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="grid grid-cols-2">
                    <CheckoutInput
                      label={CHECKOUT_MESSAGES.CARD_EXPIRY}
                      type="text"
                      name="expiry"
                      inputMode="numeric"
                      maxLength={7}
                      required
                      placeholder={CHECKOUT_MESSAGES.EXPIRY_PLACEHOLDER}
                      value={expiry}
                      onChange={(event) => setExpiry(event.target.value)}
                      inputClassName="h-10 w-full rounded-bl-md border border-t-0 border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                    <CheckoutInput
                      label={CHECKOUT_MESSAGES.CARD_SECURITY_CODE}
                      type="text"
                      name="cvc"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      placeholder={CHECKOUT_MESSAGES.CVC_PLACEHOLDER}
                      value={cvc}
                      onChange={(event) => {
                        const digits = event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 4);
                        setCvc(digits);
                      }}
                      inputClassName="h-10 w-full rounded-br-md border border-l-0 border-t-0 border-gray-300 px-3 text-sm outline-none focus:z-10 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </span>
                </fieldset>

                <CheckoutInput
                  label={CHECKOUT_MESSAGES.CARDHOLDER_NAME}
                  type="text"
                  name="cardholder"
                  required
                  minLength={3}
                  maxLength={100}
                  placeholder={CHECKOUT_MESSAGES.FULL_NAME_ON_CARD}
                  value={cardholderName}
                  onChange={(event) => setCardholderName(event.target.value)}
                />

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

                {(saveCardError || saveCardSummaryError) && (
                  <p role="alert" className="text-xs text-red-600">
                    {saveCardError || saveCardSummaryError}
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
                      : CHECKOUT_MESSAGES.PAY(formatPrice(course?.price))}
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
