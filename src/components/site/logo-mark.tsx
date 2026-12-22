/**
 * The LiveCase logo mark: a briefcase that is also a speech bubble.
 * The handle takes the text colour, so it works on paper and on ink.
 * The gradient id is fixed because every copy of the mark defines the same gradient.
 */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="livecase-flare" gradientUnits="userSpaceOnUse" x1="5" y1="16" x2="59" y2="30">
          <stop offset="0" stopColor="#ffbc49" />
          <stop offset="0.55" stopColor="#f56600" />
          <stop offset="1" stopColor="#e03c28" />
        </linearGradient>
      </defs>
      <path fill="currentColor" d="M19 15V3h26v12h-6v-6H25v6z" />
      <path
        fill="url(#livecase-flare)"
        fillRule="evenodd"
        d="M3 15H61V50H29L14 63V50H3ZM3 29.5V33H26V37.5H38V33H61V29.5H38V26H26V29.5Z"
      />
    </svg>
  );
}
