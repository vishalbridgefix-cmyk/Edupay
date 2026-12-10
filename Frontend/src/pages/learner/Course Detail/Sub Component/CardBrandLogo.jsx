import { CHECKOUT_MESSAGES } from "../../../../enums/lessonEnums";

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

export default CardBrandLogo;
