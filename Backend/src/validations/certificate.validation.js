import Joi from "joi";

import { HttpStatusCode } from "../constants/httpStatus.js";

const certificateIdSchema = Joi.object({
  certificateId: Joi.string()
    .hex()
    .length(24)
    .required()
    .messages({
      "string.hex": "A valid certificate ID is required",
      "string.length": "A valid certificate ID is required",
      "any.required": "Certificate ID is required",
    }),
});

export const validateCertificateId = (req, res, next) => {
  const { error, value } = certificateIdSchema.validate(req.params, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      success: false,
      message: "Certificate validation failed",
      errors: error.details.map((detail) => detail.message),
    });
  }

  req.params = value;
  next();
};
