export const CHECKOUT_MESSAGES = Object.freeze({
  SAVED_CARDS_LOAD_FAILED: "Unable to load saved cards.",
  INVALID_CARD_NUMBER: "Enter a valid card number.",
  INVALID_EXPIRY: "Enter the expiry date in MM / YY format.",
  EXPIRED_CARD: "This card has expired.",
  INVALID_CVC: "Enter a valid security code for this card.",
  INVALID_CARDHOLDER_NAME:
    "Cardholder name must be between 3 and 100 characters.",
  ENROLLMENT_SUCCESS: "Course enrolled successfully",
  ENROLLMENT_SUCCESS_STATUS: "Course enrolled successfully.",
  SAVE_CARD_SUMMARY_FAILED:
    "Course enrolled, but the card summary could not be saved.",
  ENROLLMENT_API_NOT_FOUND:
    "Enrollment API not found. Add POST /api/learner/enrollment.",
  ENROLLMENT_API_UNAVAILABLE: "Cannot connect to the enrollment API.",
  ENROLLMENT_FAILED: "Unable to enroll in this course.",
  SAVED_CARD_DELETE_FAILED: "Unable to delete this saved card.",
  CLOSE_DEMO_CHECKOUT: "Close demo checkout",
  TEST_MODE: "Test mode",
  DEMO_CHECKOUT: "Demo checkout",
  CHOOSE_PAYMENT_METHOD: "Choose a payment method",
  CARD: "Card",
  QR_CODE: "QR code",
  PAYMENT_QR_CODE: "Payment QR code",
  CHANGE_PAYMENT_METHOD: "Change payment method",
  SCAN_TO_PAY: "Scan to pay",
  QR_CODE_WILL_APPEAR: "QR code will appear here",
  SCAN_QR_WITH_PAYMENT_APP: "Scan this QR code with your payment app.",
  SAVED_CARDS: "Saved cards",
  LOADING_SAVED_CARDS: "Loading saved cards...",
  NO_SAVED_CARDS: "No saved cards yet.",
  SAVED_CARD_AUTOFILL_INFO:
    "Click a card to fill its saved name and expiry. The full card number and CVC are not stored, so they cannot be autofilled.",
  DELETE_SAVED_CARD: (cardType, lastFourDigits) =>
    `Delete ${cardType} ending in ${lastFourDigits}`,
  REMOVING: "Removing...",
  REMOVE: "Remove",
  EMAIL: "Email",
  EMAIL_PLACEHOLDER: "email@example.com",
  CARD_DETAILS: "Card details",
  CARD_NETWORK: "Card network",
  CARD_NETWORK_NOT_DETECTED: "Card not recognized",
  CARD_INFORMATION: "Card information",
  CARD_NUMBER_PLACEHOLDER: "1234 1234 1234 1234",
  EXPIRY_PLACEHOLDER: "MM / YY",
  CARD_EXPIRY: "Card expiration date",
  CVC_PLACEHOLDER: "CVC",
  CARD_SECURITY_CODE: "Card security code",
  CARDHOLDER_NAME: "Cardholder name",
  CARDHOLDER: "Cardholder",
  EXPIRES: "Expires",
  FULL_NAME_ON_CARD: "Full name on card",
  COUNTRY_OR_REGION: "Country or region",
  SAVE_CARD_SUMMARY:
    "Save this card’s summary to my account for future reference.",
  ENROLLING: "Enrolling...",
  ENROLLED: "Enrolled",
  PAY: (formattedPrice) => `Pay ${formattedPrice}`,
  CARD_BRAND_LOGO: (label) => `${label} logo`,
  DEMO_CHECKOUT_NOTICE:
    "Demo checkout only. No payment is processed. Clicking Pay enrolls you in the course. If selected, only the cardholder name, card type, last four digits, and expiry are saved.",
});

export const CHECKOUT_PAYMENT_METHODS = Object.freeze({
  CARD: "card",
  QR: "qr",
});

export const CHECKOUT_CARD_TYPES = Object.freeze({
  VISA: "Visa",
  MASTERCARD: "Mastercard",
  AMERICAN_EXPRESS: "American Express",
  DISCOVER: "Discover",
});

export const CHECKOUT_COUNTRIES = Object.freeze([
  Object.freeze({ code: "LK", name: "Sri Lanka" }),
  Object.freeze({ code: "IN", name: "India" }),
  Object.freeze({ code: "US", name: "United States" }),
  Object.freeze({ code: "GB", name: "United Kingdom" }),
  Object.freeze({ code: "CA", name: "Canada" }),
]);

export const LESSON_MESSAGES = Object.freeze({
  LOADING: "Loading lesson...",
  LOADING_LESSONS: "Loading lessons...",
  NO_VIDEO: "This lesson does not have a video.",
  NO_LESSONS: "No lessons are available in this module yet.",
  EMPTY_MODULE: "No lessons in this module yet.",
  LOAD_ERROR: "Unable to load module lessons.",
  VIDEO_NOT_SUPPORTED: "Your browser does not support video playback.",
  HEADING: "Lessons",
});

export const LEARNER_MESSAGES = Object.freeze({
  CERTIFICATES_LOAD_FAILED: "Unable to load certificates.",
    PROGRESS_LOAD_FAILED: "Unable to load lesson progress.",
  COMPLETE_FAILED: "Unable to mark lesson as completed.",
  ACTIVITY_FAILED: "Unable to record learning activity.",
  LESSON_COMPLETED: "Lesson marked as completed.",
  NO_CONTENT: "No lesson content is available.",
  PROFILE_LOAD_FAILED: "Unable to load your profile.",
PROFILE_UPDATE_FAILED: "Unable to update your profile.",
MODULES_LOAD_FAILED: "Unable to load course modules.",
});
