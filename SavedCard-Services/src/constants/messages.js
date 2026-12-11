
export const Messages = Object.freeze({
  // Common Messages
  SUCCESS: "Operation completed successfully",
  CREATED: "Resource created successfully",
  UPDATED: "Resource updated successfully",
  DELETED: "Resource deleted successfully",
  FETCHED: "Data fetched successfully",

  // Saved Card Messages
  CARD_HOLDER_REQUIRED: "Card holder name is required",
  CARD_HOLDER_MIN: "Card holder name must be at least 3 characters",
  CARD_HOLDER_MAX: "Card holder name cannot exceed 100 characters",

  LAST_FOUR_REQUIRED: "Last four digits are required",
  LAST_FOUR_INVALID: "Last four digits must contain exactly 4 digits",

  EXPIRY_MONTH_REQUIRED: "Expiry month is required",
  EXPIRY_MONTH_INVALID: "Expiry month must be between 01 and 12",

  EXPIRY_YEAR_REQUIRED: "Expiry year is required",
  EXPIRY_YEAR_INVALID: "Expiry year must contain 4 digits",

  CARD_TYPE_INVALID: "Invalid card type",

  CARD_CREATED: "Card saved successfully",
  CARDS_FETCHED: "Saved cards fetched successfully",
  CARD_UPDATED: "Saved card updated successfully",
  CARD_DELETED: "Saved card deleted successfully",
  CARD_NOT_FOUND: "Saved card not found",

  SAVE_CARD_UPDATE_FIELD_REQUIRED:
    "At least one valid field is required",

  // Authentication Messages
  AUTH_TOKEN_REQUIRED: "Authentication token is required",
  UNAUTHORIZED: "Authentication is required",
  INVALID_TOKEN: "Invalid authentication token",
  TOKEN_EXPIRED: "Authentication token has expired",
  LOGIN_REQUIRED: "Please login first",

  // Validation Messages
  VALIDATION_ERROR: "Validation failed",
  REQUIRED_FIELDS: "Please provide all required fields",
  INVALID_ID: "Invalid ID provided",
  INVALID_INPUT: "Invalid input data",
  FIELD_NOT_ALLOWED: "This field is not allowed",

  // Server Messages
  INTERNAL_SERVER_ERROR: "Internal server error",
  DATABASE_ERROR: "Database operation failed",
  SOMETHING_WENT_WRONG: "Something went wrong",
});

// Joi Validation Messages
export const validationMessages = Object.freeze({
  CARD_HOLDER_REQUIRED: "Card holder name is required",
  CARD_HOLDER_MIN: "Card holder name must be at least 3 characters",
  CARD_HOLDER_MAX: "Card holder name cannot exceed 100 characters",

  LAST_FOUR_REQUIRED: "Last four digits are required",
  LAST_FOUR_INVALID: "Last four digits must contain exactly 4 digits",

  EXPIRY_MONTH_REQUIRED: "Expiry month is required",
  EXPIRY_MONTH_INVALID: "Expiry month must be between 01 and 12",

  EXPIRY_YEAR_REQUIRED: "Expiry year is required",
  EXPIRY_YEAR_INVALID: "Expiry year must contain 4 digits",

  CARD_TYPE_INVALID: "Invalid card type",

  FIELD_NOT_ALLOWED: "This field is not allowed",
  FIELD_REQUIRED: "This field is required",
  VALUE_INVALID: "Invalid value provided",
});
