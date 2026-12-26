import { cn } from "@/lib/utils";

/**
 * Main blob outline, generated as a smooth closed spline so the curve stays
 * organic at every size. Kept as a constant because it is reused for the fill,
 * the inner contour rings and the vector editing nodes.
 */
const BLOB =
  "M507.1 130.8 C557.7 130.1 657.5 116.7 705.3 154.7 C753.1 192.6 799.9 299.8 794 358.5 C788 417.3 721.4 471.9 669.6 507.4 C617.9 542.8 534.7 581 483.3 571.4 C431.9 561.7 392.8 495.9 361.2 449.7 C329.5 403.5 286.8 342.7 293.6 294.2 C300.3 245.7 366.1 186.1 401.7 158.9 C437.3 131.6 456.5 131.5 507.1 130.8 Z";

const WAVE_BACK =
  "M0 552 C150 500 270 600 430 574 C610 544 740 470 900 506 C1015 530 1112 570 1200 546 L1200 720 L0 720 Z";
const WAVE_MID =
  "M0 612 C170 566 300 656 480 622 C650 590 770 524 940 562 C1048 586 1130 618 1200 592 L1200 720 L0 720 Z";
const WAVE_FRONT =
  "M0 666 C180 632 310 700 500 676 C700 650 810 596 970 634 C1080 656 1152 676 1200 658 L1200 720 L0 720 Z";
const WAVE_FRONT_CREST =
  "M0 666 C180 632 310 700 500 676 C700 650 810 596 970 634 C1080 656 1152 676 1200 658";

/**
 * Editable vector nodes drawn along the blob path. The right node is "active"
 * and shows its bezier handles, which is the small visual cue that tells the
 * viewer this is a live vector tool rather than a static illustration.
 */
const NODES: readonly { x: number; y: number; active?: boolean }[] = [
  { x: 507, y: 131 },
  { x: 794, y: 358, active: true },
  { x: 670, y: 507 },
  { x: 361, y: 450 },
  { x: 294, y: 294 },
];

/**
 * Hero artwork — an original SVG composition built entirely from primitives:
 * a gradient blob with contour rings, a coral sun, layered waves, a dot
 * matrix and a few vector editing affordances.
 *
 * `preserveAspectRatio="slice"` lets the same artwork fill a 4:3 mobile frame
 * and a wide desktop frame without stretching; the subject stays centred.
 */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 720"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-labelledby="hero-art-title hero-art-desc"
      className={cn("block size-full", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="hero-art-title">Abstract SVG composition</title>
      <desc id="hero-art-desc">
        A purple-to-blue organic blob with editable vector nodes, a coral sun, layered waves and a
        soft design grid.
      </desc>

      <defs>
        <pattern id="hero-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#E8E3F4" strokeWidth="1" />
        </pattern>
        <radialGradient id="hero-grid-fade" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <mask id="hero-grid-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="720">
          <rect width="1200" height="720" fill="url(#hero-grid-fade)" />
        </mask>

        <pattern id="hero-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.6" fill="#FF6B57" />
        </pattern>

        <radialGradient id="hero-wash-purple" cx="22%" cy="14%" r="72%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.16" />
          <stop offset="60%" stopColor="#8B5CF6" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-wash-blue" cx="86%" cy="82%" r="64%">
          <stop offset="0%" stopColor="#2F6BFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#2F6BFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-wash-coral" cx="88%" cy="22%" r="42%">
          <stop offset="0%" stopColor="#FF6B57" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FF6B57" stopOpacity="0" />
        </radialGradient>

        <linearGradient
          id="hero-blob-fill"
          x1="340"
          y1="140"
          x2="780"
          y2="560"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9B7BFF" />
          <stop offset="44%" stopColor="#6D4BF7" />
          <stop offset="100%" stopColor="#2F6BFF" />
        </linearGradient>
        <radialGradient id="hero-blob-coral" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF7A5C" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FF7A5C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-blob-sheen" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        <linearGradient
          id="hero-orb-fill"
          x1="828"
          y1="146"
          x2="962"
          y2="282"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFA184" />
          <stop offset="52%" stopColor="#FF7A62" />
          <stop offset="100%" stopColor="#FF5A45" />
        </linearGradient>

        <linearGradient
          id="hero-wave-back-fill"
          x1="600"
          y1="480"
          x2="600"
          y2="720"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E6EBFF" />
          <stop offset="100%" stopColor="#CCD9FF" />
        </linearGradient>
        <linearGradient
          id="hero-wave-mid-fill"
          x1="140"
          y1="540"
          x2="1080"
          y2="700"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6D5CF6" />
          <stop offset="100%" stopColor="#2F6BFF" />
        </linearGradient>

        <clipPath id="hero-blob-clip">
          <path d={BLOB} />
        </clipPath>
      </defs>

      {/* Canvas base */}
      <rect width="1200" height="720" fill="#F7F5FC" />
      <rect width="1200" height="720" fill="url(#hero-wash-purple)" />
      <rect width="1200" height="720" fill="url(#hero-wash-blue)" />
      <rect width="1200" height="720" fill="url(#hero-wash-coral)" />
      <rect width="1200" height="720" fill="url(#hero-grid)" mask="url(#hero-grid-mask)" />

      {/* Small dot matrix, top-left */}
      <rect x="152" y="112" width="124" height="100" fill="url(#hero-dots)" opacity="0.7" />

      {/* Coral sun with orbit rings */}
      <g>
        <circle
          cx="900"
          cy="212"
          r="142"
          fill="none"
          stroke="#FF6B57"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="3 9"
        />
        <circle cx="900" cy="212" r="112" fill="none" stroke="#FF6B57" strokeOpacity="0.4" />
        <circle cx="900" cy="212" r="88" fill="url(#hero-orb-fill)" />
        <circle cx="870" cy="182" r="30" fill="#FFFFFF" opacity="0.24" />
        <circle cx="868" cy="182" r="12" fill="#FFFFFF" opacity="0.28" />
      </g>

      {/* Main blob */}
      <path d={BLOB} fill="url(#hero-blob-fill)" />
      <g clipPath="url(#hero-blob-clip)">
        <circle cx="770" cy="500" r="250" fill="url(#hero-blob-coral)" />
        <circle cx="400" cy="190" r="230" fill="url(#hero-blob-sheen)" />
        <path
          d={BLOB}
          transform="translate(527 336) scale(0.84) translate(-527 -336)"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.3"
          strokeWidth="2.5"
        />
        <path
          d={BLOB}
          transform="translate(527 336) scale(0.68) translate(-527 -336)"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="2"
        />
      </g>

      {/* Vector editing handles */}
      <g>
        <line
          x1="794"
          y1="358"
          x2="818"
          y2="300"
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="1.6"
        />
        <line
          x1="794"
          y1="358"
          x2="770"
          y2="416"
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="1.6"
        />
        <circle cx="818" cy="300" r="4.5" fill="#FFFFFF" />
        <circle cx="770" cy="416" r="4.5" fill="#FFFFFF" />
        {NODES.map((node) => (
          <g key={`${node.x}-${node.y}`}>
            {node.active ? (
              <circle cx={node.x} cy={node.y} r="13" fill="#FFFFFF" opacity="0.2" />
            ) : null}
            <circle
              cx={node.x}
              cy={node.y}
              r="6.5"
              fill="#FFFFFF"
              stroke="#5B3DF5"
              strokeWidth="2.5"
            />
          </g>
        ))}
      </g>

      {/* Layered waves */}
      <path d={WAVE_BACK} fill="url(#hero-wave-back-fill)" />
      <path d={WAVE_MID} fill="url(#hero-wave-mid-fill)" opacity="0.96" />
      <path d={WAVE_FRONT} fill="#120F2B" />
      <path
        d={WAVE_FRONT_CREST}
        fill="none"
        stroke="#FF7A66"
        strokeOpacity="0.75"
        strokeWidth="2.2"
      />

      {/* Loose accents */}
      <g>
        <path
          d="M1008 392 C1012 420 1018 426 1044 432 C1018 438 1012 444 1008 472 C1004 444 998 438 972 432 C998 426 1004 420 1008 392 Z"
          fill="#120F2B"
        />
        <path
          d="M226 244 V272 M212 258 H240"
          stroke="#FF6B57"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="1010" cy="102" r="7" fill="#2F6BFF" />
        <circle cx="236" cy="470" r="8" fill="#9B7BFF" />
        <circle cx="760" cy="92" r="7" fill="#FF6B57" />
        <circle cx="1060" cy="566" r="6" fill="#FFFFFF" opacity="0.85" />
      </g>
    </svg>
  );
}
