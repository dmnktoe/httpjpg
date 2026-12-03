import { useId } from "react";

export interface TweetBirdProps {
  chirping?: boolean;
}

export function TweetBird({ chirping = false }: TweetBirdProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <g data-tweet-bird="" data-chirping={chirping || undefined}>
      <style>{CHIRP_CSS}</style>
      <defs>
        <radialGradient id={`${id}-plumage`} cx="0.3" cy="0.12" r="1">
          <stop offset="0" stopColor="#9fd6ff" />
          <stop offset="0.2" stopColor="#3f97ee" />
          <stop offset="0.55" stopColor="#1a62c8" />
          <stop offset="1" stopColor="#0a3380" />
        </radialGradient>
        <linearGradient
          id={`${id}-under`}
          gradientUnits="userSpaceOnUse"
          x1="40"
          y1="30"
          x2="92"
          y2="50"
        >
          <stop offset="0" stopColor="#f59a4c" />
          <stop offset="0.42" stopColor="#e2732a" />
          <stop offset="0.62" stopColor="#efb98e" />
          <stop offset="0.8" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={`${id}-under-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#3a3550" stopOpacity="0.3" />
          <stop offset="1" stopColor="#1f5fae" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`${id}-wing`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3b8fea" />
          <stop offset="0.55" stopColor="#1757b8" />
          <stop offset="1" stopColor="#0b347c" />
        </linearGradient>
        <linearGradient id={`${id}-coverts`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0ff" />
          <stop offset="1" stopColor="#2f80e0" />
        </linearGradient>
        <linearGradient
          id={`${id}-tips`}
          gradientUnits="userSpaceOnUse"
          x1="86"
          y1="0"
          x2="108"
          y2="0"
        >
          <stop offset="0" stopColor="#04163a" stopOpacity="0" />
          <stop offset="1" stopColor="#04163a" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient
          id={`${id}-tail`}
          gradientUnits="userSpaceOnUse"
          x1="92"
          y1="0"
          x2="124"
          y2="0"
        >
          <stop offset="0" stopColor="#1d60bd" />
          <stop offset="1" stopColor="#0a2a66" />
        </linearGradient>
        <linearGradient id={`${id}-beak`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b7480" />
          <stop offset="0.5" stopColor="#30363e" />
          <stop offset="1" stopColor="#14171b" />
        </linearGradient>
        <clipPath id={`${id}-body`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <g data-bird="">
        {TAIL.map((feather) => (
          <path
            key={feather}
            d={feather}
            fill={ref("tail")}
            stroke="#061f4d"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        ))}
        <path
          d="M96 42.6L120 46.6M96.5 46L118.5 52M96 49.5L112.5 56.5"
          stroke="#6fb6f5"
          strokeOpacity="0.5"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
        <path d={BODY} fill={ref("plumage")} />
        <g clipPath={`url(#${id}-body)`}>
          <path d={UNDERPARTS} fill={ref("under")} />
          <path d={UNDERPARTS} fill={ref("under-shade")} />
          <path
            d="M43 36.5q3 1.8 6.5 1M45.5 42.5q3 1.8 6.5 1M49.5 48.5q3 1.8 6.5 1"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.3"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <ellipse
            cx="51"
            cy="14.5"
            rx="10.5"
            ry="5"
            fill="#ffffff"
            opacity="0.5"
            transform="rotate(-16 51 14.5)"
          />
          <ellipse
            cx="80"
            cy="30"
            rx="15"
            ry="2.6"
            fill="#ffffff"
            opacity="0.22"
            transform="rotate(27 80 30)"
          />
          <path
            d={BODY}
            transform="translate(0 1.4)"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <path
            d={BODY}
            transform="translate(0 -1.8)"
            fill="none"
            stroke="#0a2050"
            strokeOpacity="0.3"
            strokeWidth="2.6"
          />
        </g>
        <path d={BODY} fill="none" stroke="#082a62" strokeWidth="0.8" />

        <path d={WING} fill={ref("wing")} stroke="#082a62" strokeWidth="0.6" />
        <path d={WING} fill={ref("tips")} />
        <path d={COVERTS} fill={ref("coverts")} opacity="0.85" />
        <path
          d="M60 39.5q3.4 2.6 7 1.4q3.6 2 7.4 0.4q3.6 1.6 7.2 -0.6q3.4 1 6.6 -1.6"
          fill="none"
          stroke="#0b3a86"
          strokeOpacity="0.55"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
        <path
          d="M74 46.2C85 46.6 96 47 106 48.6M72 49.4C83 50.4 94 50.6 103.5 50.4"
          fill="none"
          stroke="#061a40"
          strokeOpacity="0.55"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
        <path
          d="M74 45.4C85 45.8 96 46.2 105.5 47.8M72 48.6C83 49.6 94 49.8 103 49.6"
          fill="none"
          stroke="#8cc8ff"
          strokeOpacity="0.45"
          strokeWidth="0.5"
          strokeLinecap="round"
        />

        <g stroke="#25292f" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M64.5 55L63.4 57.4" strokeWidth="1.6" />
          <path
            d="M63.4 57.4Q60.6 57.6 59.6 60.2M63.4 57.4Q62.6 59 63 61M63.4 57.4Q65.6 57.8 66.6 60"
            strokeWidth="1.2"
          />
          <path d="M76 54.5L75 57.2" strokeWidth="1.6" />
          <path
            d="M75 57.2Q72.2 57.4 71.2 60M75 57.2Q74.2 58.8 74.6 60.8M75 57.2Q77.2 57.6 78.2 59.8"
            strokeWidth="1.2"
          />
        </g>

        <circle cx="47.5" cy="22" r="4.5" fill="#ffffff" opacity="0.6" />
        <circle cx="47.5" cy="22" r="3.5" fill="#0b1222" />
        <circle cx="46.3" cy="20.8" r="1.25" fill="#ffffff" />
        <circle cx="48.9" cy="23.4" r="0.5" fill="#ffffff" opacity="0.7" />
        <g data-bird-beak="">
          <path
            data-bird-jaw=""
            d="M39.5 26.6L28.6 27.5C31 29.6 35 30.6 39.8 29.5Z"
            fill="#2a2f36"
            stroke="#0e1013"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <path
            d="M40 20.6C34.8 21.4 30.6 23.8 27.4 27.4L40 27.4Z"
            fill={ref("beak")}
            stroke="#0e1013"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <path
            d="M38.5 21.6C35 22.4 32 24 29.8 26"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="0.6"
            strokeLinecap="round"
          />
        </g>
        <g data-bird-chirp="" fill="none" stroke="#ffffff" strokeLinecap="round" strokeWidth="1.4">
          <path d="M22 21.5C20 24 20 27.5 22 30" />
          <path d="M17 18.5C14 22.5 14 29 17 33" />
        </g>
      </g>
    </g>
  );
}

const BODY =
  "M39 21.5C40 13.5 46.5 8.5 54 8.5C62 8.5 67.5 13.5 69.5 21C78.5 23 90 30 100 39C101.5 42 100.5 45 97.5 46.5C92 53 82 58.5 70 58.5C55 58.5 40 52.5 36.5 42C35 35 36.5 27.5 39 21.5Z";

const UNDERPARTS =
  "M30 27.5C38 29 46 30.5 51 33.5C56 37 58.5 42.5 60 48.5C68 52.5 82 51.5 96 45.5L100 64H30Z";

const WING =
  "M56.5 36C64 29.5 80 29 93 35C99.5 38 104 43 107 49C99 52.5 86 54 74 52.5C63 51 56 45 56.5 36Z";

const COVERTS =
  "M57.5 35.5C64.5 30.5 78.5 30 89.5 34.8C85 37.5 79.5 39.8 74.4 40.2C70.6 41.8 67 41.4 63.6 40.4C61 40.4 58.8 38.8 57.5 35.5Z";

const TAIL = [
  "M92.5 39L121.5 44.5C124.5 45.2 124.5 48.5 121.5 48.8L95 47Z",
  "M93 42.5L119.5 50C122 50.8 121.8 54 119 54L94.5 49Z",
  "M92.5 45.5L114 55C116.3 56 115.5 58.8 113 58.4L93 51Z",
] as const;

const CHIRP_CSS = `
  @keyframes bird-jaw {
    0%, 70%, 100% { transform: rotate(0deg); }
    76% { transform: rotate(-18deg); }
    82% { transform: rotate(-3deg); }
    88% { transform: rotate(-18deg); }
    94% { transform: rotate(0deg); }
  }
  @keyframes bird-chirp {
    0%, 72%, 100% { opacity: 0; transform: translateX(2px); }
    80%, 92% { opacity: 0.9; transform: translateX(0); }
  }
  [data-bird-jaw] { transform-box: fill-box; transform-origin: 97% 20%; }
  [data-bird-chirp] { opacity: 0; }
  [data-tweet-bird][data-chirping] [data-bird-jaw] {
    animation: bird-jaw 3.6s ease-in-out infinite;
  }
  [data-tweet-bird][data-chirping] [data-bird-chirp] {
    animation: bird-chirp 3.6s ease-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    [data-tweet-bird] [data-bird-jaw],
    [data-tweet-bird] [data-bird-chirp] { animation: none; }
  }
`;
