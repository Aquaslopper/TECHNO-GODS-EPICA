import type { ReactNode } from "react";

function Svg({ children, className = "h-4 w-4" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

type P = { className?: string };

export const IconAtlas = ({ className }: P) => (
  <Svg className={className}>
    <path d="M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7 9 4Z" />
    <path d="M9 4v13M15 7v13" />
  </Svg>
);
export const IconPlates = ({ className }: P) => (
  <Svg className={className}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="m4 18 5.5-5.5 3.5 3.5 3-3 4 4" />
  </Svg>
);
export const IconCodex = ({ className }: P) => (
  <Svg className={className}>
    <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" />
    <path d="M8 4v13a3 3 0 0 0 3 3" />
    <path d="M11 8h4" />
  </Svg>
);
export const IconNotes = ({ className }: P) => (
  <Svg className={className}>
    <path d="M6 3h8l4 4v14H6V3Z" />
    <path d="M14 3v4h4" />
    <path d="M9 12h6M9 16h4" />
  </Svg>
);

export const IconJournal = ({ className }: P) => (
  <Svg className={className}>
    <path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6V3Z" />
    <path d="M6 7H4M6 12H4M6 17H4M10 8h5M10 12h5" />
  </Svg>
);
export const IconSound = ({ className, on }: P & { on?: boolean }) => (
  <Svg className={className}>
    <path d="M4 10v4h3l4 3.5v-11L7 10H4Z" />
    {on ? (
      <>
        <path d="M15 9.5a3.5 3.5 0 0 1 0 5" />
        <path d="M17.5 7a7 7 0 0 1 0 10" />
      </>
    ) : (
      <path d="m16 9.5 4 5m0-5-4 5" />
    )}
  </Svg>
);
export const IconEye = ({ className }: P) => (
  <Svg className={className}>
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </Svg>
);
export const IconReach = ({ className }: P) => (
  <Svg className={className}>
    <path d="M7 14V6.5a1.5 1.5 0 0 1 3 0V11M10 11V5a1.5 1.5 0 0 1 3 0v6M13 11V6.5a1.5 1.5 0 0 1 3 0V13M16 13v-2a1.5 1.5 0 0 1 3 0v3.5a7 7 0 0 1-7 7h-.5A6 6 0 0 1 7 16.5" />
  </Svg>
);
export const IconListen = ({ className }: P) => (
  <Svg className={className}>
    <path d="M6 9c2.5 2.5 2.5 5.5 0 8M11 6c4 4 4 11 0 15M16 3c5.5 5.5 5.5 14.5 0 20" transform="translate(1 -1) scale(.95)" />
  </Svg>
);
export const IconWander = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
  </Svg>
);
export const IconStill = ({ className }: P) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.5" />
  </Svg>
);
export const IconSleep = ({ className }: P) => (
  <Svg className={className}>
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
  </Svg>
);

export const IconBag = ({ className }: { className?: string }) => (
  <Svg className={className}>
    <path d="M6 8h12l1 12H5L6 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </Svg>
);
export const IconExpand = ({ className, on }: { className?: string; on?: boolean }) => (
  <Svg className={className}>
    {on ? (
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    ) : (
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    )}
  </Svg>
);
