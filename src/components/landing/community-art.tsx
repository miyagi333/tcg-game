import { cn } from "@/lib/utils";

const artProps = {
  viewBox: "0 0 320 240",
  preserveAspectRatio: "xMidYMid slice",
  "aria-hidden": true,
  focusable: "false",
  xmlns: "http://www.w3.org/2000/svg",
} as const;

/** Concentric arc sunset — used for the large feature tile. */
function SunburstArt({ className }: { className?: string }) {
  return (
    <svg {...artProps} className={cn("block size-full", className)}>
      <defs>
        <pattern id="ca-sun-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2" fill="#120F2B" opacity="0.28" />
        </pattern>
      </defs>

      <rect width="320" height="240" fill="#FFF5EF" />
      <rect x="216" y="22" width="84" height="70" fill="url(#ca-sun-dots)" />

      <g>
        <circle cx="74" cy="298" r="276" fill="#FF6B57" />
        <circle cx="74" cy="298" r="228" fill="#FFF5EF" />
        <circle cx="74" cy="298" r="204" fill="#7C3AED" />
        <circle cx="74" cy="298" r="160" fill="#FFF5EF" />
        <circle cx="74" cy="298" r="136" fill="#2F6BFF" />
        <circle cx="74" cy="298" r="94" fill="#FFF5EF" />
        <circle cx="74" cy="298" r="70" fill="#120F2B" />
        <circle cx="74" cy="298" r="30" fill="#FF7A62" />
      </g>

      <path
        d="M266 46 C270 70 276 76 300 82 C276 88 270 94 266 118 C262 94 256 88 232 82 C256 76 262 70 266 46 Z"
        fill="#120F2B"
      />
      <circle cx="224" cy="150" r="7" fill="#2F6BFF" />
      <circle cx="292" cy="128" r="5" fill="#FF6B57" />
    </svg>
  );
}

/** Flowing gradient ribbons on a dark canvas. */
function RibbonsArt({ className }: { className?: string }) {
  return (
    <svg {...artProps} className={cn("block size-full", className)}>
      <defs>
        <linearGradient
          id="ca-ribbon-a"
          x1="0"
          y1="0"
          x2="320"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9B7BFF" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#FF6B57" />
        </linearGradient>
        <linearGradient
          id="ca-ribbon-b"
          x1="0"
          y1="240"
          x2="320"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2F6BFF" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
        <pattern id="ca-ribbon-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.4" fill="#FFFFFF" opacity="0.14" />
        </pattern>
      </defs>

      <rect width="320" height="240" fill="#100D24" />
      <rect width="320" height="240" fill="url(#ca-ribbon-dots)" />

      <g fill="none" strokeLinecap="round">
        <path
          d="M-24 192 C48 108 112 212 182 130 C236 66 288 78 344 132"
          stroke="url(#ca-ribbon-a)"
          strokeWidth="24"
        />
        <path
          d="M-24 232 C52 156 118 250 194 170 C250 110 300 122 346 168"
          stroke="url(#ca-ribbon-b)"
          strokeWidth="11"
        />
        <path
          d="M-24 150 C40 84 106 154 164 94 C212 44 268 48 342 94"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
      </g>

      <circle cx="262" cy="54" r="10" fill="#FF6B57" />
      <circle cx="58" cy="62" r="5" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
}

/** Modernist shape composition. */
function BlocksArt({ className }: { className?: string }) {
  return (
    <svg {...artProps} className={cn("block size-full", className)}>
      <rect width="320" height="240" fill="#FBF1E7" />

      <path d="M320 0 H196 A124 124 0 0 1 320 124 Z" fill="#7C3AED" />
      <circle cx="112" cy="118" r="66" fill="#FF6B57" />
      <circle
        cx="112"
        cy="118"
        r="50"
        fill="none"
        stroke="#FBF1E7"
        strokeWidth="2.5"
        opacity="0.6"
      />
      <path d="M160 240 A58 58 0 0 1 276 240 Z" fill="#2F6BFF" />
      <path d="M22 214 H144" stroke="#120F2B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="62" cy="50" r="8" fill="#120F2B" />
      <path
        d="M258 174 V198 M246 186 H270"
        stroke="#FF6B57"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="250" cy="88" r="6" fill="#FBF1E7" />
    </svg>
  );
}

/** Geometric petal bloom. */
function BloomArt({ className }: { className?: string }) {
  const petals = [
    { angle: 0, fill: "#FF6B57" },
    { angle: 60, fill: "#7C3AED" },
    { angle: 120, fill: "#2F6BFF" },
    { angle: 180, fill: "#FF6B57" },
    { angle: 240, fill: "#7C3AED" },
    { angle: 300, fill: "#2F6BFF" },
  ];

  return (
    <svg {...artProps} className={cn("block size-full", className)}>
      <defs>
        <pattern id="ca-bloom-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.8" fill="#2F6BFF" opacity="0.25" />
        </pattern>
      </defs>

      <rect width="320" height="240" fill="#ECF2FF" />
      <rect width="320" height="240" fill="url(#ca-bloom-dots)" />

      <g transform="translate(160 120)">
        {petals.map((petal) => (
          <ellipse
            key={petal.angle}
            cx="0"
            cy="-52"
            rx="27"
            ry="45"
            fill={petal.fill}
            opacity="0.94"
            transform={`rotate(${petal.angle})`}
          />
        ))}
        <circle r="27" fill="#120F2B" />
        <circle r="9" fill="#FFFFFF" />
      </g>

      <circle cx="48" cy="46" r="9" fill="#FF6B57" />
      <circle cx="278" cy="196" r="7" fill="#7C3AED" />
    </svg>
  );
}

const variants = {
  sunburst: SunburstArt,
  ribbons: RibbonsArt,
  blocks: BlocksArt,
  bloom: BloomArt,
} as const;

export type CommunityArtVariant = keyof typeof variants;

/** Decorative abstract artworks for the community showcase mosaic. */
export function CommunityArt({
  variant,
  className,
}: {
  variant: CommunityArtVariant;
  className?: string;
}) {
  const Art = variants[variant];
  return <Art className={className} />;
}
