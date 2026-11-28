import type { ReactNode } from "react";
import { PLATES, PLATE_BY_ID, STAGE } from "../art";
import type { Relic, WorldLocation } from "../simulacron/world";
import { cn } from "../lib/cn";
import { IconAtlas, IconBag, IconCodex, IconExpand, IconJournal, IconListen, IconNotes, IconPlates, IconSound, IconStill } from "./icons";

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
  onNotes: () => void;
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
        <BarButton label="Notes" onClick={props.onNotes} title="Field notes and the index of both books (N)">
          <IconNotes />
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

/* ───────────────────────────────────────────────────────────── In this place */
/**
 * The foot of the painting: which plate this is, and the things in this place
 * that can be examined, listened to or waited for. (The ways out are marks on
 * the painting itself.)
 */
export function PlaceBar({
  loc,
  relics,
  foundRelics,
  heard,
  hiddenWaiting,
  onRelic,
  onHear,
  onStill,
}: {
  loc: WorldLocation;
  relics: Relic[];
  foundRelics: Set<string>;
  heard: boolean;
  hiddenWaiting: boolean;
  onRelic: (r: Relic) => void;
  onHear: () => void;
  onStill: () => void;
}) {
  const plate = PLATE_BY_ID[STAGE[loc.id].plate];
  return (
    <div className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="mb-1.5 flex items-baseline gap-2.5">
        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.26em] text-white/45">Plate {plate.numeral}</span>
        <span className="truncate font-prose text-[15px] italic text-bone/85 text-glow sm:text-[17px]">{plate.title}</span>
        <span className="ml-auto hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.26em] text-white/35 sm:inline">
          in this place
        </span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {relics.map((r) => {
          const done = foundRelics.has(r.id);
          return (
            <button
              key={r.id}
              onClick={() => onRelic(r)}
              title={r.action}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-prose text-[14.5px] leading-tight backdrop-blur-md transition sm:text-[15px]",
                done
                  ? "border-gold/35 bg-black/55 text-gold/90 hover:bg-gold/15"
                  : r.secret
                  ? "border-gold/60 bg-black/55 text-gold hover:bg-gold/20"
                  : "border-white/20 bg-black/55 text-bone/90 hover:border-white/45 hover:bg-white/15"
              )}
            >
              <span
                className={cn("h-1.5 w-1.5 rounded-full", done ? "bg-gold" : r.secret ? "animate-pulse bg-gold" : "bg-white/70")}
              />
              {r.label}
            </button>
          );
        })}
        <button
          onClick={onHear}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-full border bg-black/55 px-2.5 py-1 font-prose text-[14.5px] italic leading-tight backdrop-blur-md transition sm:text-[15px]",
            heard
              ? "border-amber-200/35 text-amber-100/90 hover:bg-amber-200/15"
              : "border-amber-200/45 text-amber-100 hover:bg-amber-200/15"
          )}
        >
          <IconListen className="h-3.5 w-3.5" />
          {loc.npc.name}
        </button>
        {hiddenWaiting && (
          <button
            onClick={onStill}
            title="Be still to notice what the painting is hiding"
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-white/25 bg-black/45 px-2.5 py-1 font-prose text-[14.5px] italic leading-tight text-white/55 backdrop-blur-md transition hover:border-gold/60 hover:text-gold/90 sm:text-[15px]"
          >
            <IconStill className="h-3.5 w-3.5" />
            something is hidden here
          </button>
        )}
      </div>
    </div>
  );
}
