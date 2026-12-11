import Joi from "joi";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { validationMessages } from "../constants/messages.js";

const createEnrollmentSchema = Joi.object({
  course: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "any.required": validationMessages.ENROLLMENT_COURSE_REQUIRED,
      "string.base": validationMessages.ENROLLMENT_COURSE_INVALID,
      "string.hex": validationMessages.ENROLLMENT_COURSE_INVALID,
      "string.length": validationMessages.ENROLLMENT_COURSE_INVALID,
    }),
  paymentMethod: Joi.string()
    .valid("card", "qr")
    .required()
    .messages({
      "any.required": validationMessages.ENROLLMENT_PAYMENT_METHOD_REQUIRED,
      "any.only": validationMessages.ENROLLMENT_PAYMENT_METHOD_INVALID,
      "string.base": validationMessages.ENROLLMENT_PAYMENT_METHOD_INVALID,
    }),
})
  .unknown(false)
  .messages({
    "object.unknown": validationMessages.FIELD_NOT_ALLOWED,
  });

export const validateCreateEnrollment = (req, res, next) => {
  const { error, value } = createEnrollmentSchema.validate(req.body, {
    abortEarly: false,
    allowUnknown: false,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: validationMessages.ENROLLMENT_VALIDATION_FAILED,
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  next();
};