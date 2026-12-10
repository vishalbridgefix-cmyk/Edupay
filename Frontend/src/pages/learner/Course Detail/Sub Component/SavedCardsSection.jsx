import { CreditCard } from "lucide-react";

import { CHECKOUT_MESSAGES } from "../../../../enums/lessonEnums";
import CardBrandLogo from "./CardBrandLogo.jsx";
import { CARD_BRANDS } from "./cardBrands.js";

function SavedCardsSection({
  savedCards,
  isLoadingSavedCards,
  savedCardError,
  deletingCardId,
  selectedSavedCardId,
  onSelectCard,
  onDeleteCard,
}) {
  return (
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
                  onClick={() => onSelectCard(card)}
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
                      <CardBrandLogo icon={brand.icon} label={brand.label} />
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
                        {card.expiryMonth}/{card.expiryYear?.slice(-2) ?? "--"}
                      </span>
                    </span>
                  </span>
                </button>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onDeleteCard(card._id)}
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
  );
}

export default SavedCardsSection;
