import {
  siAmericanexpress,
  siDiscover,
  siMastercard,
  siVisa,
} from "simple-icons";

import { CHECKOUT_CARD_TYPES } from "../../../../enums/lessonEnums";

export const CARD_BRANDS = [
  { label: CHECKOUT_CARD_TYPES.VISA, icon: siVisa },
  { label: CHECKOUT_CARD_TYPES.MASTERCARD, icon: siMastercard },
  { label: CHECKOUT_CARD_TYPES.AMERICAN_EXPRESS, icon: siAmericanexpress },
  { label: CHECKOUT_CARD_TYPES.DISCOVER, icon: siDiscover },
];
