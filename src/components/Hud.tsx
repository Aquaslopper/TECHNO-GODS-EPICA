import type { ReactNode } from "react";
import { PLATES, PLATE_BY_ID, STAGE } from "../art";
import type { WorldLocation } from "../simulacron/world";
import { cn } from "../lib/cn";
import { IconAtlas, IconBag, IconCodex, IconExpand, IconJournal, IconPlates, IconSound } from "./icons";

/* ───────────────────────────────────────────────────────────── Top bar */
function BarButton({
  label,
  onClick,
  children,
  badge,
  active,
  title,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  badge?: string;
  active?: boolean;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title ?? label}
      aria-label={label}
      className={cn(
        "group flex items-center gap-2 rounded-full border bg-black/45 px-2.5 py-1.5 text-white/80 backdrop-blur-md sm:px-3 sm:py-2 transition hover:bg-white/15 hover:text-white",
        active ? "border-gold/60 text-gold" : "border-white/15"
      )}
    >
      {children}
      <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.18em] 2xl:inline">{label}</span>
      {badge && <span className="hidden font-mono text-[10px] text-white/45 sm:inline group-hover:text-white/70">{badge}</span>}
    </button>
  );
}

export function TopBar(props: {
  platesFound: number;
  loreFound: number;
  loreTotal: number;
  itemsFound: number;
  immersive: boolean;
  ambientOn: boolean;
  onAtlas: () => void;
  onPlates: () => void;
  onCodex: () => void;
  onSatchel: () => void;
  onJournal: () => void;
  onImmersive: () => void;
  onAmbient: () => void;
  onMachine: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 p-3 sm:p-4">
      <div className="hidden min-w-0 pt-1 sm:block">
        <div className="font-display text-[13px] tracking-[0.34em] text-bone text-glow sm:text-sm">
          TECHNO-GODS · EPICA
        </div>
        <div className="mt-0.5 hidden font-mono text-[9.5px] uppercase tracking-[0.26em] text-white/45 sm:block">
          the many-colored land × hyperion
        </div>
      </div>
      <nav className="ml-auto flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
        <BarButton label="Atlas" onClick={props.onAtlas}>
          <IconAtlas />
        </BarButton>
        <BarButton label="Plates" onClick={props.onPlates} badge={`${props.platesFound}/${PLATES.length}`}>
          <IconPlates />
        </BarButton>
        <BarButton label="Codex" onClick={props.onCodex} badge={`${props.loreFound}/${props.loreTotal}`}>
          <IconCodex />
        </BarButton>
        <BarButton label="Satchel" onClick={props.onSatchel} badge={`${props.itemsFound}`}>
          <IconBag />
        </BarButton>
        <BarButton label="Journal" onClick={props.onJournal}>
          <IconJournal />
        </BarButton>
        <BarButton
          label={props.immersive ? "Show the page" : "Immerse"}
          onClick={props.onImmersive}
          active={props.immersive}
          title="Fill the screen with the painting (F)"
        >
          <IconExpand on={props.immersive} />
        </BarButton>
        <BarButton
          label={props.ambientOn ? "Sound on" : "Sound off"}
          onClick={props.onAmbient}
          active={props.ambientOn}
        >
          <IconSound on={props.ambientOn} />
        </BarButton>
        <BarButton label="Under the hood" onClick={props.onMachine} title="Under the hood · the Simulacron itself (O)">
          <span className="flex h-4 w-4 items-center justify-center font-display text-[15px] leading-none">Ω</span>
        </BarButton>
      </nav>
    </div>
  );
}

/* ───────────────────────────────────────────────────────────── Paths */
const ARROWS = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];

function arrow(from: WorldLocation, to: WorldLocation) {
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  return ARROWS[(Math.round(a / (Math.PI / 4)) + 8) % 8];
}

export function PathsBar({
  loc,
  neighbors,
  visited,
  onGo,
}: {
  loc: WorldLocation;
  neighbors: WorldLocation[];
  visited: Set<string>;
  onGo: (id: string) => void;
}) {
  const plate = PLATE_BY_ID[STAGE[loc.id].plate];
  return (
    <div className="flex flex-col gap-2 px-3 pb-3 sm:px-4 sm:pb-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <div className="font-mono text-[9.5px] uppercase tracking-[0.28em] text-white/45">
          Plate {plate.numeral}
        </div>
        <div className="truncate font-prose text-lg italic text-bone/90 text-glow sm:text-xl">{plate.title}</div>
      </div>
      <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-0.5">
        <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.24em] text-white/40">paths</span>
        {neighbors.map((n) => {
          const seen = visited.has(n.id);
          const p = PLATE_BY_ID[STAGE[n.id].plate];
          return (
            <button
              key={n.id}
              onClick={() => onGo(n.id)}
              title={seen ? n.name : `${n.name} — not yet seen`}
              className="group flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-black/50 py-1 pl-1 pr-3 backdrop-blur-md transition hover:border-white/40 hover:bg-white/10"
            >
              <span className="relative h-8 w-8 overflow-hidden rounded-full border border-white/20">
                <img
                  src={p.src}
                  alt=""
                  className={cn(
                    "h-full w-full object-cover transition duration-500",
                    seen ? "" : "scale-125 blur-[2px] brightness-[0.45] grayscale"
                  )}
                />
              </span>
              <span className="font-mono text-[11px] text-white/50 transition group-hover:text-white/90">
                {arrow(loc, n)}
              </span>
              <span className="whitespace-nowrap font-prose text-[15px] text-bone/90">{n.short}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
