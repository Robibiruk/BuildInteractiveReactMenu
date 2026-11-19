export type DrinkIconKind = "water" | "cola";

export default function DrinkIcon({
  kind,
  className = "",
}: {
  kind: DrinkIconKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`drink-icon ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
    >
      {kind === "water" ? (
        <>
          <path
            d="M32 5C32 5 13 27 13 40a19 19 0 0 0 38 0C51 27 32 5 32 5Z"
            fill="#4fb0e6"
          />
          <path
            d="M32 5s19 22 19 35a19 19 0 0 1-19 19c8-5 13-14 11-24-1-7-6-15-11-30Z"
            fill="#2b86c4"
            opacity=".55"
          />
          <path
            d="M21 41a11 11 0 0 1 5-9"
            stroke="#fff"
            strokeOpacity=".75"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <>
          <rect x="18" y="11" width="28" height="46" rx="6" fill="#d8352b" />
          <path d="M18 30c8-6 16 6 28 0v9c-12 6-20-6-28 0Z" fill="#f3e9d8" />
          <rect x="22" y="15" width="3" height="38" rx="1.5" fill="#fff" opacity=".28" />
          <path d="M20 11a12 3 0 0 1 24 0v2H20Z" fill="#cfcfcf" />
          <ellipse cx="32" cy="11" rx="12" ry="3" fill="#e9e9e9" />
          <rect x="28" y="9.6" width="8" height="2.8" rx="1.4" fill="#a8a8a8" />
        </>
      )}
    </svg>
  );
}
