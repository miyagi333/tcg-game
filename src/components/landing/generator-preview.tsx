import { cn } from "@/lib/utils";

const BLOB =
  "M507.1 130.8 C557.7 130.1 657.5 116.7 705.3 154.7 C753.1 192.6 799.9 299.8 794 358.5 C788 417.3 721.4 471.9 669.6 507.4 C617.9 542.8 534.7 581 483.3 571.4 C431.9 561.7 392.8 495.9 361.2 449.7 C329.5 403.5 286.8 342.7 293.6 294.2 C300.3 245.7 366.1 186.1 401.7 158.9 C437.3 131.6 456.5 131.5 507.1 130.8 Z";

const previewProps = {
  viewBox: "0 0 320 240",
  preserveAspectRatio: "xMidYMid slice",
  "aria-hidden": true,
  focusable: "false",
  xmlns: "http://www.w3.org/2000/svg",
} as const;

function BlobPreview({ className }: { className?: string }) {
  return (
    <svg {...previewProps} className={cn("block size-full", className)}>
      <defs>
        <linearGradient
          id="pv-blob-bg"
          x1="0"
          y1="0"
          x2="320"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F4EFFF" />
          <stop offset="100%" stopColor="#E9F0FF" />
        </linearGradient>
        <linearGradient
          id="pv-blob-fill"
          x1="60"
          y1="40"
          x2="270"
          y2="210"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9B7BFF" />
          <stop offset="48%" stopColor="#6D4BF7" />
          <stop offset="100%" stopColor="#2F6BFF" />
        </linearGradient>
        <pattern id="pv-blob-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.8" fill="#FF6B57" />
        </pattern>
        <radialGradient id="pv-blob-sheen" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="320" height="240" fill="url(#pv-blob-bg)" />
      <rect x="224" y="24" width="72" height="56" fill="url(#pv-blob-dots)" opacity="0.7" />

      <circle
        cx="262"
        cy="182"
        r="46"
        fill="none"
        stroke="#FF6B57"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="3 6"
      />

      <g transform="translate(152 116) scale(0.345) translate(-543 -350)">
        <path d={BLOB} fill="url(#pv-blob-fill)" />
        <path
          d={BLOB}
          transform="translate(543 350) scale(0.8) translate(-543 -350)"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="7"
        />
        <circle cx="420" cy="200" r="260" fill="url(#pv-blob-sheen)" />
        <g fill="#FFFFFF" stroke="#5B3DF5" strokeWidth="7">
          <circle cx="507" cy="131" r="16" />
          <circle cx="794" cy="358" r="16" />
          <circle cx="294" cy="294" r="16" />
        </g>
      </g>

      <circle cx="262" cy="182" r="22" fill="#FF7A62" />
      <circle cx="255" cy="174" r="7" fill="#FFFFFF" opacity="0.3" />
      <circle cx="54" cy="52" r="6" fill="#2F6BFF" />
    </svg>
  );
}

function WavePreview({ className }: { className?: string }) {
  return (
    <svg {...previewProps} className={cn("block size-full", className)}>
      <defs>
        <linearGradient
          id="pv-wave-bg"
          x1="0"
          y1="0"
          x2="320"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#EEF4FF" />
          <stop offset="100%" stopColor="#F8FAFF" />
        </linearGradient>
        <linearGradient
          id="pv-wave-mid"
          x1="0"
          y1="120"
          x2="320"
          y2="220"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6D5CF6" />
          <stop offset="100%" stopColor="#2F6BFF" />
        </linearGradient>
        <linearGradient
          id="pv-wave-sun"
          x1="228"
          y1="28"
          x2="286"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFA184" />
          <stop offset="100%" stopColor="#FF5A45" />
        </linearGradient>
      </defs>

      <rect width="320" height="240" fill="url(#pv-wave-bg)" />
      <circle
        cx="256"
        cy="58"
        r="42"
        fill="none"
        stroke="#FF6B57"
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeDasharray="3 6"
      />
      <circle cx="256" cy="58" r="28" fill="url(#pv-wave-sun)" />
      <circle cx="248" cy="50" r="9" fill="#FFFFFF" opacity="0.28" />

      <path
        d="M0 122 C 42 104 72 140 112 130 C 152 120 184 108 224 124 C 262 138 290 144 320 128 L320 240 L0 240 Z"
        fill="#C9D8FF"
      />
      <path
        d="M0 150 C 46 166 86 128 132 142 C 178 156 212 174 256 150 C 286 134 306 138 320 146 L320 240 L0 240 Z"
        fill="url(#pv-wave-mid)"
        opacity="0.95"
      />
      <path
        d="M0 178 C 52 154 88 194 140 180 C 192 166 228 148 272 170 C 302 184 312 188 320 178 L320 240 L0 240 Z"
        fill="#2F6BFF"
      />
      <path
        d="M0 206 C 54 190 96 216 150 206 C 204 196 242 180 286 200 C 304 208 314 212 320 206 L320 240 L0 240 Z"
        fill="#120F2B"
      />
      <path
        d="M0 206 C 54 190 96 216 150 206 C 204 196 242 180 286 200 C 304 208 314 212 320 206"
        fill="none"
        stroke="#FF7A66"
        strokeOpacity="0.8"
        strokeWidth="2"
      />
    </svg>
  );
}

function GradientPreview({ className }: { className?: string }) {
  return (
    <svg {...previewProps} className={cn("block size-full", className)}>
      <defs>
        <clipPath id="pv-gradient-clip">
          <rect width="320" height="240" />
        </clipPath>
        <filter id="pv-gradient-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>

      <g clipPath="url(#pv-gradient-clip)">
        <rect width="320" height="240" fill="#EFEAFF" />
        <g filter="url(#pv-gradient-blur)">
          <circle cx="72" cy="58" r="94" fill="#7C3AED" />
          <circle cx="252" cy="76" r="96" fill="#2F6BFF" />
          <circle cx="238" cy="214" r="92" fill="#FF6B57" />
          <circle cx="62" cy="206" r="86" fill="#FFB199" />
          <circle cx="166" cy="128" r="52" fill="#FFFFFF" opacity="0.55" />
        </g>
      </g>

      <rect
        x="30"
        y="176"
        width="132"
        height="40"
        rx="14"
        fill="#FFFFFF"
        fillOpacity="0.82"
        stroke="#FFFFFF"
        strokeOpacity="0.9"
      />
      <circle cx="52" cy="196" r="7" fill="#7C3AED" />
      <circle cx="76" cy="196" r="7" fill="#2F6BFF" />
      <circle cx="100" cy="196" r="7" fill="#FF6B57" />
      <rect x="118" y="190" width="30" height="12" rx="6" fill="#120F2B" opacity="0.14" />
    </svg>
  );
}

function PatternPreview({ className }: { className?: string }) {
  return (
    <svg {...previewProps} className={cn("block size-full", className)}>
      <defs>
        <pattern id="pv-pattern-tile" width="58" height="58" patternUnits="userSpaceOnUse">
          <circle cx="29" cy="29" r="7.5" fill="#FF6B57" />
          <circle
            cx="29"
            cy="29"
            r="19"
            fill="none"
            stroke="#120F2B"
            strokeOpacity="0.85"
            strokeWidth="2.2"
          />
        </pattern>
        <pattern
          id="pv-pattern-dots"
          width="58"
          height="58"
          patternUnits="userSpaceOnUse"
          patternTransform="translate(29 29)"
        >
          <circle cx="29" cy="29" r="3.4" fill="#2F6BFF" />
        </pattern>
        <linearGradient
          id="pv-pattern-fade"
          x1="0"
          y1="0"
          x2="320"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFE9E2" stopOpacity="0" />
          <stop offset="62%" stopColor="#FFE9E2" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFE9E2" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      <rect width="320" height="240" fill="#FFF4F0" />
      <rect width="320" height="240" fill="url(#pv-pattern-tile)" />
      <rect width="320" height="240" fill="url(#pv-pattern-dots)" />
      <rect width="320" height="240" fill="url(#pv-pattern-fade)" />
    </svg>
  );
}

const previews = {
  blob: BlobPreview,
  wave: WavePreview,
  gradient: GradientPreview,
  pattern: PatternPreview,
} as const;

export type GeneratorPreviewSlug = keyof typeof previews;

/**
 * Original SVG artwork for the landing-page generator cards, keyed by slug.
 * Purely decorative — the card heading carries the accessible name.
 */
export function GeneratorPreview({
  slug,
  className,
}: {
  slug: GeneratorPreviewSlug;
  className?: string;
}) {
  const Preview = previews[slug];
  return <Preview className={className} />;
}
