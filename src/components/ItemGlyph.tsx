import type { ItemKind } from "../simulacron/items";

const PATHS: Record<ItemKind, string> = {
  torc: "M7.5 18.5a7.5 7.5 0 1 1 9 0M6.2 18.8h2.6M15.2 18.8h2.6",
  shard: "M12 3l5.5 7.5L14 21l-7.5-4 1.5-9.5Z",
  page: "M7 3h8l3.5 3.5V21H7ZM15 3v4h3.5M10 12h5M10 16h5",
  token: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  leaf: "M5 19C5 9.5 11 4 19.5 5c1 8.5-4.5 14.5-14.5 14ZM5 19l8-8",
  blade: "M12 3l3.2 9.5L12 21l-3.2-8.5Z",
  shell: "M12 4a8 8 0 1 0 8 8 5 5 0 0 0-5-5 3 3 0 0 0-3 3 1.5 1.5 0 0 0 1.5 1.5",
  lamp: "M9 21h6M10 17h4l1.2-6a3.2 3.2 0 0 0-6.4 0ZM12 3v3",
  device: "M5 6h14v12H5ZM9 10h6M9 14h3.5M16 14h.01",
  cross: "M12 3v18M6 9h12",
  coin: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM9 9h6v6H9Z",
  cloth: "M4 8c3-3 5 3 8 0s5 3 8 0v10c-3 3-5-3-8 0s-5 3-8 0Z",
  stone: "M5 15l3-8 8-2 4 8-4 7-9 1Z",
  bone: "M6 18l12-12M5 15.5a2.2 2.2 0 1 0 3.2 3.2M15.8 5.3a2.2 2.2 0 1 0 3.2 3.2",
  wood: "M5 7h14M4 12h16M6 17h12",
};

export default function ItemGlyph({
  kind,
  className = "h-7 w-7",
  color = "currentColor",
}: {
  kind: ItemKind;
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[kind]} />
    </svg>
  );
}
