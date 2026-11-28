import { useEffect, useMemo, useState } from "react";
import { useSimulacron } from "./simulacron/useSimulacron";
import { useJourney } from "./simulacron/useJourney";
import { CHAPTERS, chapterDone } from "./simulacron/chapters";
import { LORE, byId } from "./simulacron/world";
import { PLATE_BY_ID } from "./art";
import { neighborInDirection } from "./lib/exits";
import Stage from "./components/Stage";
import Page from "./components/Page";
import Narration from "./components/Narration";
import Threshold from "./components/Threshold";
import Dream from "./components/Dream";
import Machine from "./components/Machine";
import Atlas from "./components/Atlas";
import Plates from "./components/Plates";
import Codex from "./components/Codex";
import NotesIndex from "./components/FieldNotes";
import Satchel from "./components/Satchel";
import Journal from "./components/Journal";
import { PlaceBar, TopBar } from "./components/Hud";
import { cn } from "./lib/cn";

type Panel = null | "atlas" | "plates" | "codex" | "notes" | "satchel" | "journal";

function Loading() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-ink">
      <div className="animate-breathe font-display text-4xl text-white/50">Ω</div>
    </div>
  );
}

/**
 * TECHNO-GODS · EPICA
 * The Simulacron is the engine. This is what it produces: a dream of two
 * books, painted, walkable, full of things to find, and told in one
 * first-person voice.
 */
export default function App() {
  const s = useSimulacron();
  const J = useJourney(s);
  const [panel, setPanel] = useState<Panel>(null);
  const [immersive, setImmersive] = useState(false);
  const [readOpen, setReadOpen] = useState(true);

  const visited = useMemo(() => new Set(J.journey.visited), [J.journey.visited]);
  const foundRelics = useMemo(() => new Set(J.journey.relics), [J.journey.relics]);

  // the objective the journey points to
  const now = useMemo(() => {
    const view = { j: J.journey, items: J.items };
    const chapter = CHAPTERS.find((c) => !chapterDone(c, view));
    const objective = chapter?.objectives.find((o) => !o.done(view));
    return chapter && objective ? { numeral: chapter.numeral, title: chapter.title, text: objective.text } : null;
  }, [J.journey, J.items]);

  const canGo = (id: string) => {
    const cur = byId[s.currentId];
    return id !== s.currentId && (cur.neighbors.includes(id) || visited.has(id));
  };
  const walk = (id: string) => {
    setPanel(null);
    s.travelTo(id);
  };

  // a fresh passage reopens the reading card in immersive mode
  useEffect(() => {
    setReadOpen(true);
  }, [s.passageKey]);

  // toasts fade on their own; finding something is heard
  const { toast, dismissToast } = J;
  const toastId = toast?.id;
  const cue = s.cue;
  useEffect(() => {
    if (toastId !== undefined) cue("found");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toastId]);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismissToast, 7000);
    return () => window.clearTimeout(t);
  }, [toast, dismissToast]);

  // ── keyboard: modal-aware, never steals keys from buttons or fields ──
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();

      if (s.phase === "confirm") {
        if (k === "enter" && tag !== "BUTTON") s.beginSimulation();
        return;
      }
      if (s.phase === "dream") {
        if ((k === "enter" || k === " ") && tag !== "BUTTON") {
          e.preventDefault();
          s.wakeUp();
        }
        return;
      }
      if (panel || s.consoleOpen) return;

      switch (k) {
        case "e": s.doSomething(); break;
        case "r": s.wantSomething(); break;
        case "l": s.hearSomeone(); break;
        case "w": s.drift(); break;
        case "s": s.still(); break;
        case "z": s.enterDream(); break;
        case "m": setPanel("atlas"); break;
        case "p": setPanel("plates"); break;
        case "k": setPanel("codex"); break;
        case "n": setPanel("notes"); break;
        case "i": setPanel("satchel"); break;
        case "j": setPanel("journal"); break;
        case "f": setImmersive((v) => !v); break;
        case "o": s.toggleConsole(); break;
        case "arrowleft":
        case "arrowright":
        case "arrowup":
        case "arrowdown": {
          if (tag === "BUTTON") break;
          const cur = byId[s.currentId];
          const dir = e.key as "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown";
          const to = neighborInDirection(cur, cur.neighbors.map((id) => byId[id]).filter(Boolean), dir);
          if (to) {
            e.preventDefault();
            s.travelTo(to.id);
          }
          break;
        }
        case " ":
          if (s.streaming && tag !== "BUTTON") {
            e.preventDefault();
            s.skipStream();
          }
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [s, panel]);

  if (s.status === "init") return <Loading />;

  const machine = <Machine s={s} open={s.consoleOpen} onClose={s.toggleConsole} />;

  if (s.phase === "confirm") {
    return (
      <>
        <Threshold onEnter={s.beginSimulation} onMachine={s.toggleConsole} soundOn={s.ambientOn} onSound={s.toggleAmbient} />
        {machine}
      </>
    );
  }

  if (s.phase === "dream") {
    return (
      <>
        <Dream s={s} onWake={s.wakeUp} />
        {machine}
      </>
    );
  }

  const loc = s.current;
  const neighbors = loc.neighbors.map((id) => byId[id]).filter(Boolean);
  const revealed = J.journey.revealed.includes(loc.id);
  const heardHere = J.journey.heard.includes(loc.id);
  const hiddenRelic = loc.relics.find((r) => r.secret);
  const hiddenShown = !!hiddenRelic && (revealed || foundRelics.has(hiddenRelic.id));
  const placeRelics = loc.relics.filter((r) => !r.secret || hiddenShown);

  return (
    <div className="flex h-full w-full flex-col bg-ink lg:flex-row">
      <div className={cn("relative min-h-0", immersive ? "flex-1" : "flex-[0_0_38dvh] lg:flex-1")}>
        <Stage
          loc={loc}
          foundRelics={foundRelics}
          heard={heardHere}
          revealed={revealed}
          busy={false}
          neighbors={neighbors}
          visited={visited}
          onRelic={s.inspectRelic}
          onHear={s.hearSomeone}
          onGo={s.travelTo}
          topbar={
            <TopBar
              platesFound={J.plates.size}
              loreFound={J.lore.size}
              loreTotal={LORE.length}
              itemsFound={J.items.size}
              immersive={immersive}
              ambientOn={s.ambientOn}
              onAtlas={() => setPanel("atlas")}
              onPlates={() => setPanel("plates")}
              onCodex={() => setPanel("codex")}
              onNotes={() => setPanel("notes")}
              onSatchel={() => setPanel("satchel")}
              onJournal={() => setPanel("journal")}
              onImmersive={() => setImmersive((v) => !v)}
              onAmbient={s.toggleAmbient}
              onMachine={s.toggleConsole}
            />
          }
          footer={
            <PlaceBar
              loc={loc}
              relics={placeRelics}
              foundRelics={foundRelics}
              heard={heardHere}
              hiddenWaiting={!!hiddenRelic && !hiddenShown}
              onRelic={s.inspectRelic}
              onHear={s.hearSomeone}
              onStill={s.still}
            />
          }
        />

        {/* immersive: the words float over the painting instead of beside it */}
        {immersive && readOpen && (s.displayed || s.silenced) && (
          <div className="animate-rise absolute bottom-[6.5rem] left-1/2 z-30 w-[min(94%,760px)] -translate-x-1/2 rounded-2xl border border-white/15 bg-black/70 p-4 shadow-2xl backdrop-blur-md sm:p-5">
            <button
              onClick={() => setReadOpen(false)}
              className="absolute right-3 top-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 transition hover:text-white/80"
            >
              hide ✕
            </button>
            <div className="max-h-[32vh] overflow-y-auto pr-1">
              <Narration s={s} size="card" secretNote={revealed} />
            </div>
          </div>
        )}
        {immersive && !readOpen && (
          <button
            onClick={() => setReadOpen(true)}
            className="absolute bottom-[6.5rem] left-1/2 z-30 -translate-x-1/2 rounded-full border border-white/15 bg-black/60 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 backdrop-blur-md transition hover:text-white"
          >
            read ›
          </button>
        )}

        {toast && (
          <button
            key={toast.id}
            onClick={() => {
              if (toast.target !== "none") setPanel(toast.target);
              dismissToast();
            }}
            className="animate-toast absolute left-1/2 top-16 z-40 flex max-w-[92%] items-center gap-3 rounded-full border border-gold/40 bg-black/75 py-1.5 pl-1.5 pr-5 text-left shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-md transition hover:border-gold/70"
          >
            {toast.plate ? (
              <img
                src={PLATE_BY_ID[toast.plate].src}
                alt=""
                className="h-10 w-10 shrink-0 rounded-full border border-white/20 object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-gold">
                ✦
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-display text-[12px] tracking-[0.08em] text-bone">{toast.title}</span>
              <span className="block truncate font-mono text-[9.5px] uppercase tracking-[0.2em] text-gold/80">
                {toast.sub}
              </span>
            </span>
          </button>
        )}
      </div>

      {!immersive && (
        <div className="min-h-0 flex-1 lg:w-[min(33vw,500px)] lg:min-w-[400px] lg:flex-none">
          <Page s={s} revealed={revealed} now={now} onJournal={() => setPanel("journal")} onNotes={() => setPanel("notes")} />
        </div>
      )}

      {panel === "atlas" && (
        <Atlas currentId={s.currentId} visited={visited} onTravel={walk} onClose={() => setPanel(null)} />
      )}
      {panel === "plates" && (
        <Plates unlocked={J.plates} canGo={canGo} onGo={walk} onClose={() => setPanel(null)} />
      )}
      {panel === "codex" && <Codex unlocked={J.lore} visited={visited} onClose={() => setPanel(null)} />}
      {panel === "notes" && <NotesIndex onClose={() => setPanel(null)} />}
      {panel === "satchel" && <Satchel found={J.items} visited={visited} onClose={() => setPanel(null)} />}
      {panel === "journal" && (
        <Journal
          journey={J.journey}
          items={J.items}
          platesFound={J.plates.size}
          loreFound={J.lore.size}
          memories={s.memories}
          onReset={J.reset}
          onClose={() => setPanel(null)}
        />
      )}
      {machine}
    </div>
  );
}
