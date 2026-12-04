export default function LinqoraLogo({ size = 30 }) {
  return (
    <span className="lq-logo">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="var(--lq-card, var(--bg-surface, #121A2A))"
          stroke="var(--lq-border-strong, var(--border-strong, rgba(255,255,255,0.14)))"
        />
        <path
          d="M12.5 23.5L18 12.5L24.5 18.5L12.5 23.5Z"
          stroke="url(#lq-grad)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="12" r="2.75" fill="#7775FF" />
        <circle cx="24.5" cy="18.5" r="2.5" fill="#35C8E8" />
        <circle
          cx="12.5"
          cy="23.5"
          r="2.75"
          fill="var(--lq-text, var(--text-primary, #F5F7FF))"
        />
        <defs>
          <linearGradient
            id="lq-grad"
            x1="12"
            y1="12"
            x2="25"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#7775FF" />
            <stop offset="1" stopColor="#35C8E8" />
          </linearGradient>
        </defs>
      </svg>
      <span className="lq-wordmark">Linqora</span>
    </span>
  );
}
