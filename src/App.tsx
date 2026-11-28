import { useEffect, useMemo, useState } from "react";
import { useSimulacron } from "./simulacron/useSimulacron";
import { useJourney } from "./simulacron/useJourney";
import { LORE, byId } from "./simulacron/world";
import { PLATE_BY_ID, lastScene } from "./art";
import Stage from "./components/Stage";
import Page from "./components/Page";
import Threshold from "./components/Threshold";
import Dream from "./components/Dream";
import Machine from "./components/Machine";
import Atlas from "./components/Atlas";
import Plates from "./components/Plates";
import Codex from "./components/Codex";
import Journal from "./components/Journal";
import { PathsBar, TopBar } from "./components/Hud";

type Panel = null | "atlas" | "plates" | "codex" | "journal";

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
 * books, painted, walkable, and told in one first-person voice.
 */
export default function App() {
  const s = useSimulacron();
  const J = useJourney(s);
  const [panel, setPanel] = useState<Panel>(null);

  const visited = useMemo(() => new Set(J.journey.visited), [J.journey.visited]);
  const foundRelics = useMemo(() => new Set(J.journey.relics), [J.journey.relics]);

  // the latest place named in the words bleeds faintly into the scene
  const apparition = useMemo(
    () => (s.phase === "awake" && s.heuristic !== "dream" ? lastScene(s.displayed, 200) : null),
    [s.displayed, s.phase, s.heuristic]
  );

  const canGo = (id: string) => {
    const cur = byId[s.currentId];
    return id !== s.currentId && (cur.neighbors.includes(id) || visited.has(id));
  };
  const walk = (id: string) => {
    setPanel(null);
    s.travelTo(id);
  };

  // unlock toasts fade on their own
  const { toast, dismissToast } = J;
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
        case "e":
          s.doSomething();
          break;
        case "r":
          s.wantSomething();
          break;
        case "l":
          s.hearSomeone();
          break;
        case "w":
          s.drift();
          break;
        case "s":
          s.still();
          break;
        case "z":
          s.enterDream();
          break;
        case "m":
          setPanel("atlas");
          break;
        case "p":
          setPanel("plates");
          break;
        case "k":
          setPanel("codex");
          break;
        case "j":
          setPanel("journal");
          break;
        case "o":
          s.toggleConsole();
          break;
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
        <Threshold onEnter={s.beginSimulation} onMachine={s.toggleConsole} />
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

  return (
    <div className="flex h-full w-full flex-col bg-ink lg:flex-row">
      <div className="relative min-h-0 flex-[0_0_38dvh] lg:flex-1">
        <Stage
          loc={loc}
          foundRelics={foundRelics}
          heard={J.journey.heard.includes(loc.id)}
          apparition={apparition}
          busy={false}
          onRelic={s.inspectRelic}
          onHear={s.hearSomeone}
          topbar={
            <TopBar
              platesFound={J.plates.size}
              loreFound={J.lore.size}
              loreTotal={LORE.length}
              ambientOn={s.ambientOn}
              onAtlas={() => setPanel("atlas")}
              onPlates={() => setPanel("plates")}
              onCodex={() => setPanel("codex")}
              onJournal={() => setPanel("journal")}
              onAmbient={s.toggleAmbient}
              onMachine={s.toggleConsole}
            />
          }
          footer={<PathsBar loc={loc} neighbors={neighbors} visited={visited} onGo={s.travelTo} />}
        />

        {toast && (
          <button
            key={toast.id}
            onClick={() => {
              setPanel(toast.target);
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

      <div className="min-h-0 flex-1 lg:w-[min(33vw,500px)] lg:min-w-[400px] lg:flex-none">
        <Page
          s={s}
          foundRelics={foundRelics}
          heard={J.journey.heard.includes(loc.id)}
          onRelic={s.inspectRelic}
        />
      </div>

      {panel === "atlas" && (
        <Atlas currentId={s.currentId} visited={visited} onTravel={walk} onClose={() => setPanel(null)} />
      )}
      {panel === "plates" && (
        <Plates unlocked={J.plates} canGo={canGo} onGo={walk} onClose={() => setPanel(null)} />
      )}
      {panel === "codex" && <Codex unlocked={J.lore} visited={visited} onClose={() => setPanel(null)} />}
      {panel === "journal" && (
        <Journal
          journey={J.journey}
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
