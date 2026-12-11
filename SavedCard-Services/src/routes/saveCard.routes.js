
import express from "express";

import {
  createSavedCard,
  getSavedCards,
  updateSavedCard,
  deleteSavedCard,
} from "../controllers/saveCard.controller.js";

import {
  isAuthenticated,
  learnerMiddleware,
} from "../middlewares/isAuthenticated.js";

import {
  validateCreateSavedCard,
  validateUpdateSavedCard,
} from "../validations/saveCard.validation.js";

const router = express.Router();

// Apply authentication and learner role verification
router.use(isAuthenticated, learnerMiddleware);

// POST - Add saved card
router.post(
  "/",
  validateCreateSavedCard,
  createSavedCard
);

// GET - Get all saved cards of logged-in learner
router.get(
  "/",
  getSavedCards
);

// PATCH - Update saved card
router.patch(
  "/:cardId",
  validateUpdateSavedCard,
  updateSavedCard
);

// DELETE - Delete saved card
router.delete(
  "/:cardId",
  deleteSavedCard
);

export default router;
