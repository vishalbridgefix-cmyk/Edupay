import express from "express";

import {
  getConversationMessages,
  getConversations,
  getMessageContacts,
  startConversation,
} from "../controllers/message.controller.js";
import { isAuthenticated } from "../middleware/authMiddleware.js";
import {
  validateConversationParams,
  validateStartConversation,
} from "../validations/message.validation.js";

const router = express.Router();

router.get("/contacts", isAuthenticated, getMessageContacts);

router.get("/conversations", isAuthenticated, getConversations);

router.post(
  "/conversations",
  isAuthenticated,
  validateStartConversation,
  startConversation,
);

router.get(
  "/conversations/:conversationId/messages",
  isAuthenticated,
  validateConversationParams,
  getConversationMessages,
);

export default router;
