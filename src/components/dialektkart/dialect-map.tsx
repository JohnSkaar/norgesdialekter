import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as RMouseEvent, PointerEvent as RPointerEvent, ReactNode } from "react";
import { geoPath, geoTransverseMercator } from "d3-geo";
import type { GeoPermissibleObjects } from "d3-geo";
import { feature, merge, mesh } from "topojson-client";
import type { GeometryCollection, GeometryObject, Topology } from "topojson-specification";
import type { MultiPolygon, Polygon } from "geojson";

import { AREA_NAMES, CITIES, LABEL_AT, LAYERS, PRESETS, SMALL_LABELS } from "./data";
import type { Clip, Kommune, Layer, LayerField } from "./data";

const W = 1000;
const H = 1300;
const SLOT = 14;

type KommuneShape = Kommune & { d: string; cx: number; cy: number };
type CatPaths = { fill: string; edge: string };
type Label = { n: string; x: number; y: number };
type ClipPos = Clip & { x: number; y: number; area: string };
type PlacePos = { id: string; label: string; x: number; y: number; clips: ClipPos[]; old: boolean };
type LongClip = Pick<Clip, "id" | "file" | "dur" | "text" | "hits" | "peaks" | "dial">;

interface Model {
  kommuner: KommuneShape[];
  byNr: Map<string, KommuneShape>;
  layers: Record<string, Record<string, CatPaths>>;
  coast: string;
  kommuneMesh: string;
  fylkeMesh: string;
  gfylkeMesh: string;
  subMesh: string;
  fylkeLabels: Label[];
  gfylkeLabels: Label[];
  subLabels: Label[];
  cities: { n: string; x: number; y: number; r: number }[];
  clips: ClipPos[];
  clipById: Map<string, ClipPos>;
  places: PlacePos[];
  placeById: Map<string, PlacePos>;
  kmPerUnit: number;
}

type Active = Record<LayerField, string[]>;

const emptyActive = (): Active => ({ h: [], tl: [], pal: [], jv: [], ap: [], inf: [], bl: [], sk: [], tone: [] });

function buildModel(topo: Topology, clips: Clip[]): Model {
  const obj = topo.objects.kommuner as GeometryCollection<Kommune>;
  const fc = feature(topo, obj);
  const projection = geoTransverseMercator().rotate([-15, -65]).fitExtent(
    [
      [28, 28],
      [W - 28, H - 28],
    ],
    fc,
  );
  const path = geoPath(projection);
  const props = (g: GeometryObject) => g.properties as unknown as Kommune;
  const pathOf = (g: GeoPermissibleObjects) => path(g) ?? "";

  const kommuner: KommuneShape[] = fc.features.map((f) => {
    const p = f.properties as Kommune;
    const c = path.centroid(f);
    return { ...p, d: pathOf(f), cx: c[0], cy: c[1] };
  });
  const byNr = new Map(kommuner.map((k) => [k.nr, k]));

  const labelPoint = (mp: MultiPolygon): [number, number] => {
    let best: [number, number] = [0, 0];
    let area = -1;
    for (const coords of mp.coordinates) {
      const poly: Polygon = { type: "Polygon", coordinates: coords };
      const a = path.area(poly);
      if (a > area) {
        area = a;
        best = path.centroid(poly);
      }
    }
    return best;
  };

  const layers: Record<string, Record<string, CatPaths>> = {};
  for (const layer of LAYERS) {
    layers[layer.id] = {};
    for (const cat of layer.cats) {
      const inCat = (g: GeometryObject) => String(props(g)[layer.id]) === cat.v;
      const geoms = obj.geometries.filter(inCat);
      const merged = merge(topo, geoms as never);
      const edge = mesh(topo, obj, (a, b) => a !== b && inCat(a) !== inCat(b));
      layers[layer.id][cat.v] = { fill: pathOf(merged), edge: pathOf(edge) };
    }
  }

  const groupLabels = (key: "fylke" | "gfylke" | "sub"): Label[] => {
    const names = [...new Set(obj.geometries.map((g) => props(g)[key]))];
    const out: Label[] = [];
    for (const n of names) {
      const fixed = key === "sub" ? undefined : LABEL_AT[n];
      if (fixed === null) continue;
      if (fixed) {
        const p = projection([fixed[1], fixed[0]]) ?? [0, 0];
        out.push({ n, x: p[0], y: p[1] });
        continue;
      }
      const mp = merge(topo, obj.geometries.filter((g) => props(g)[key] === n) as never);
      const [x, y] = labelPoint(mp);
      out.push({ n, x, y });
    }
    return out;
  };

  const cities = CITIES.map((c) => {
    const p = projection([c.lon, c.lat]) ?? [0, 0];
    return { n: c.n, x: p[0], y: p[1], r: c.r };
  });

  const nameToArea = new Map(kommuner.map((k) => [k.navn, k.h]));
  const clipPos: ClipPos[] = clips.map((c) => {
    const p = projection([c.lon, c.lat]) ?? [0, 0];
    return { ...c, x: p[0], y: p[1], area: byNr.get(c.nr)?.h ?? nameToArea.get(c.kommune) ?? "Ø" };
  });
  const placeById = new Map<string, PlacePos>();
  for (const c of clipPos) {
    const cur = placeById.get(c.place);
    if (cur) {
      cur.clips.push(c);
      if (c.id === c.place) cur.label = c.label;
    } else placeById.set(c.place, { id: c.place, label: c.label, x: c.x, y: c.y, clips: [c], old: c.src === "lia" });
  }
  for (const pl of placeById.values()) pl.clips.sort((a, b) => (a.id === pl.id ? -1 : b.id === pl.id ? 1 : a.id.localeCompare(b.id, "nb", { numeric: true })));

  const p1 = projection([10, 60]) ?? [0, 0];
  const p2 = projection([10, 61]) ?? [0, 1];
  const kmPerUnit = 111.2 / Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);

  return {
    kmPerUnit,
    kommuner,
    byNr,
    layers,
    coast: pathOf(mesh(topo, obj, (a, b) => a === b)),
    kommuneMesh: pathOf(mesh(topo, obj, (a, b) => a !== b)),
    fylkeMesh: pathOf(mesh(topo, obj, (a, b) => a !== b && props(a).fylke !== props(b).fylke)),
    gfylkeMesh: pathOf(mesh(topo, obj, (a, b) => a !== b && props(a).gfylke !== props(b).gfylke)),
    subMesh: pathOf(mesh(topo, obj, (a, b) => a !== b && props(a).sub !== props(b).sub)),
    fylkeLabels: groupLabels("fylke"),
    gfylkeLabels: groupLabels("gfylke"),
    subLabels: groupLabels("sub"),
    cities,
    clips: clipPos,
    clipById: new Map(clipPos.map((c) => [c.id, c])),
    places: [...placeById.values()],
    placeById,
  };
}

function catOf(layer: Layer, k: Kommune) {
  const v = String(k[layer.id]);
  return layer.cats.find((c) => c.v === v);
}

function nearestPlaces(model: Model, k: KommuneShape, count: number, withOld: boolean) {
  return model.places
    .filter((p) => withOld || !p.old)
    .map((p) => ({ p, d: Math.hypot(p.x - k.cx, p.y - k.cy) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, count);
}


export function DialectMap() {
  const [model, setModel] = useState<Model | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<Active>(() => ({ ...emptyActive(), h: ["N", "T", "V", "Ø"] }));
  const [preset, setPreset] = useState<string>("hoved");
  const [mode, setMode] = useState<"symbols" | "colors">("symbols");
  const [showFylker, setShowFylker] = useState(true);
  const [fylkeEra, setFylkeEra] = useState<"2024" | "gammel">("2024");
  const [showCities, setShowCities] = useState(true);
  const [showKommuner, setShowKommuner] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const [showPins, setShowPins] = useState(true);
  const [showOld, setShowOld] = useState(true);
  const showOldRef = useRef(showOld);
  const [hoverSound, setHoverSound] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [playing, setPlaying] = useState<{ id: string; paused: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [wheelHint, setWheelHint] = useState(false);
  const [selectedClip, setSelectedClip] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [longMode, setLongMode] = useState(false);
  const [longData, setLongData] = useState<Map<string, LongClip> | null>(null);
  const [longLoading, setLongLoading] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const worldRef = useRef<SVGGElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const zoomApi = useRef<{ by: (f: number) => void; reset: () => void; focus: (x: number, y: number, k: number) => void } | null>(null);
  const kRef = useRef(1);
  const hoverTimer = useRef<number | null>(null);
  const hintTimer = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const hoverSoundRef = useRef(hoverSound);
  const playingRef = useRef(playing);
  const lockedRef = useRef(locked);
  const menuOpenRef = useRef(menuOpen);

  useEffect(() => {
    hoverSoundRef.current = hoverSound;
  }, [hoverSound]);
  useEffect(() => {
    showOldRef.current = showOld;
  }, [showOld]);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/data/kommuner.topo.json").then((r) => r.json() as Promise<Topology>),
      fetch("/data/clips.json").then((r) => r.json() as Promise<Clip[]>),
    ])
      .then(([topo, clips]) => {
        if (!cancelled) setModel(buildModel(topo, clips));
      })
      .catch(() => {
        if (!cancelled) setError("Kartdataene kunne ikke lastes. Prøv å laste siden på nytt.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const applyScale = useCallback(() => {
    const svg = svgRef.current;
    const world = worldRef.current;
    if (!svg || !world) return;
    const base = Math.min(svg.clientWidth / W, svg.clientHeight / H) || 1;
    const screen = base * kRef.current;
    world.style.setProperty("--inv", String(1 / screen));
    world.dataset.zoom = kRef.current >= 3 ? "near" : kRef.current >= 1.6 ? "mid" : "far";
    const glyph = Math.min(3, Math.max(0.36, 1.12 / screen));
    svg.querySelectorAll("pattern[data-sym]").forEach((p) => p.setAttribute("patternTransform", `scale(${glyph})`));
  }, []);

  useEffect(() => {
    if (!model) return;
    const svg = svgRef.current;
    const world = worldRef.current;
    if (!svg || !world) return;
    let disposed = false;
    let ro: ResizeObserver | null = null;
    Promise.all([import("d3-zoom"), import("d3-selection")]).then(([{ zoom, zoomIdentity }, { select }]) => {
      if (disposed) return;
      const z = zoom<SVGSVGElement, unknown>()
        .scaleExtent([1, 16])
        .translateExtent([
          [-120, -120],
          [W + 120, H + 120],
        ])
        .filter((event: Event) => {
          if (event.type === "wheel") {
            const we = event as WheelEvent;
            if (lockedRef.current || we.ctrlKey || we.metaKey) return true;
            setWheelHint(true);
            if (hintTimer.current) window.clearTimeout(hintTimer.current);
            hintTimer.current = window.setTimeout(() => setWheelHint(false), 1400);
            return false;
          }
          if (event.type === "touchstart") return lockedRef.current || (event as TouchEvent).touches.length > 1;
          const me = event as MouseEvent;
          return !me.button;
        })
        .on("zoom", (event) => {
          world.setAttribute("transform", event.transform.toString());
          kRef.current = event.transform.k;
          applyScale();
        });
      const sel = select(svg);
      sel.call(z);
      svg.style.touchAction = lockedRef.current ? "none" : "pan-x pan-y";
      zoomApi.current = {
        by: (f) => z.scaleBy(sel, f),
        reset: () => z.transform(sel, zoomIdentity),
        focus: (x, y, k) => z.transform(sel, zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-x, -y)),
      };
      applyScale();
      ro = new ResizeObserver(() => applyScale());
      ro.observe(svg);
    });
    return () => {
      disposed = true;
      ro?.disconnect();
    };
  }, [model, applyScale]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => applyScale());
    return () => window.cancelAnimationFrame(id);
  }, [active, mode, applyScale]);

  // Lyd
  const tick = useCallback(() => {
    const a = audioRef.current;
    const p = playingRef.current;
    if (a && p) {
      const frac = a.duration ? a.currentTime / a.duration : 0;
      document.querySelectorAll<HTMLElement>(`[data-wave="${p.id}"]`).forEach((el) => el.style.setProperty("--p", String(frac)));
    }
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const a = new Audio();
      a.preload = "auto";
      a.addEventListener("ended", () => {
        const p = playingRef.current;
        if (p) document.querySelectorAll<HTMLElement>(`[data-wave="${p.id}"]`).forEach((el) => el.style.setProperty("--p", "0"));
        setPlaying(null);
      });
      audioRef.current = a;
    }
    if (rafRef.current === null) rafRef.current = window.requestAnimationFrame(tick);
    return audioRef.current;
  }, [tick]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    },
    [],
  );

  const play = useCallback(
    (clip: Clip, toggle = true) => {
      const a = ensureAudio();
      const cur = playingRef.current;
      if (cur && cur.id === clip.id) {
        if (!toggle) return;
        if (a.paused) {
          a.play().catch(() => undefined);
          setPlaying({ id: clip.id, paused: false });
        } else {
          a.pause();
          setPlaying({ id: clip.id, paused: true });
        }
        return;
      }
      if (cur) document.querySelectorAll<HTMLElement>(`[data-wave="${cur.id}"]`).forEach((el) => el.style.setProperty("--p", "0"));
      a.src = clip.file;
      a.currentTime = 0;
      a.play()
        .then(() => setPlaying({ id: clip.id, paused: false }))
        .catch(() => setPlaying(null));
      setPlaying({ id: clip.id, paused: false });
    },
    [ensureAudio],
  );

  const toggleHoverSound = () => {
    const next = !hoverSound;
    setHoverSound(next);
    const a = ensureAudio();
    if (next) {
      a.muted = true;
      a.play()
        .catch(() => undefined)
        .finally(() => {
          a.pause();
          a.muted = false;
        });
    }
  };

  const onPointerOver = (e: RPointerEvent<SVGGElement>) => {
    const nr = (e.target as Element).getAttribute("data-nr");
    if (!nr || nr === hovered) return;
    setHovered(nr);
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (hoverSoundRef.current && model && e.pointerType === "mouse") {
      hoverTimer.current = window.setTimeout(() => {
        const k = model.byNr.get(nr);
        if (!k) return;
        const best = nearestPlaces(model, k, 1, showOldRef.current)[0]?.p.clips[0];
        if (best && playingRef.current?.id !== best.id) play(versionOf(best), false);
      }, 450);
    }
  };

  const onClick = (e: RMouseEvent<SVGGElement>) => {
    const nr = (e.target as Element).getAttribute("data-nr");
    if (!nr) return;
    setSelectedClip(null);
    setSelected(nr === selected ? null : nr);
  };

  const openClip = (c: Clip) => {
    const k = model?.byNr.get(c.nr) ?? model?.kommuner.find((x) => x.navn === c.kommune);
    if (k) setSelected(k.nr);
    setSelectedClip(c.id);
    play(versionOf(c));
  };

  const closeCard = () => {
    setSelected(null);
    setSelectedClip(null);
  };

  const versionOf = useCallback(
    <T extends Clip>(c: T): T => {
      if (!longMode) return c;
      const l = longData?.get(c.id);
      return l ? { ...c, file: l.file, dur: l.dur, text: l.text, hits: l.hits, peaks: l.peaks, dial: l.dial ?? c.dial } : c;
    },
    [longMode, longData],
  );

  const setLength = (wantLong: boolean) => {
    if (wantLong === longMode) return;
    audioRef.current?.pause();
    const cur = playingRef.current;
    if (cur) document.querySelectorAll<HTMLElement>(`[data-wave="${cur.id}"]`).forEach((el) => el.style.setProperty("--p", "0"));
    setPlaying(null);
    setLongMode(wantLong);
    if (wantLong && !longData && !longLoading) {
      setLongLoading(true);
      fetch("/data/clips-lang.json")
        .then((r) => r.json() as Promise<LongClip[]>)
        .then((arr) => setLongData(new Map(arr.map((x) => [x.id, x]))))
        .catch(() => setLongMode(false))
        .finally(() => setLongLoading(false));
    }
  };

  const lengthSwitch = (
    <div aria-label="Lengde på opptaket" className="dk-length" role="group">
      <button aria-pressed={!longMode} onClick={() => setLength(false)} type="button">
        Kort klipp
      </button>
      <button aria-pressed={longMode} onClick={() => setLength(true)} type="button">
        {longLoading ? "Laster…" : "Lengre utdrag"}
      </button>
    </div>
  );

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  const toggleLock = () => {
    setMenuOpen(false);
    setLocked((l) => !l);
  };

  useEffect(() => {
    lockedRef.current = locked;
    const svg = svgRef.current;
    if (svg) svg.style.touchAction = locked ? "none" : "pan-x pan-y";
    if (!locked) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpenRef.current) setMenuOpen(false);
      else setLocked(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      document.getElementById("kart")?.scrollIntoView({ block: "start" });
    };
  }, [locked]);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    setActive({ ...emptyActive(), ...p.layers });
    setPreset(id);
  };

  const toggleLayer = (layer: Layer) => {
    setPreset("");
    setActive((cur) => ({ ...cur, [layer.id]: cur[layer.id].length ? [] : layer.cats.map((c) => c.v) }));
  };
  const toggleCat = (layer: Layer, v: string) => {
    setPreset("");
    setActive((cur) => {
      const list = cur[layer.id];
      return { ...cur, [layer.id]: list.includes(v) ? list.filter((x) => x !== v) : [...list, v] };
    });
  };

  const focusKommune = (navn: string) => {
    if (!model) return;
    const k = model.kommuner.find((x) => x.navn.toLowerCase() === navn.trim().toLowerCase());
    if (!k) return;
    setSelected(k.nr);
    setSelectedClip(null);
    zoomApi.current?.focus(k.cx, k.cy, 4);
  };

  const shown = selected && model ? model.byNr.get(selected) ?? null : null;
  const hoverK = hovered && model ? model.byNr.get(hovered) ?? null : null;
  const activeLayers = useMemo(() => LAYERS.filter((l) => active[l.id].length > 0), [active]);

  const mapBody = useMemo(() => {
    if (!model) return null;
    return (
      <>
        <g className="dk-kommuner">
          {model.kommuner.map((k) => (
            <path d={k.d} data-nr={k.nr} key={k.nr} />
          ))}
        </g>
      </>
    );
  }, [model]);

  const layerBody = useMemo(() => {
    if (!model) return null;
    return activeLayers.map((layer) => (
      <g className="dk-layer" data-layer={layer.id} key={layer.id} style={{ "--lc": layer.color } as CSSProperties}>
        {layer.cats
          .filter((c) => active[layer.id].includes(c.v))
          .map((cat) => {
            const paths = model.layers[layer.id][cat.v];
            const color = cat.color ?? layer.color;
            return (
              <g key={cat.v} style={{ "--cc": color } as CSSProperties} data-light={cat.light ? "1" : undefined}>
                <path className="dk-tint" d={paths.fill} />
                {mode === "symbols" ? <path className="dk-sym" d={paths.fill} fill={`url(#sym-${layer.id}-${cat.v})`} /> : null}
                <path className="dk-edge" d={paths.edge} data-dashed={layer.dashed ? "1" : undefined} />
              </g>
            );
          })}
      </g>
    ));
  }, [model, active, mode, activeLayers]);

  const nearby = shown && model ? nearestPlaces(model, shown, 4, showOld) : [];
  const featuredBase = shown && model ? (selectedClip ? model.clipById.get(selectedClip) : undefined) ?? nearby[0]?.p.clips[0] : undefined;
  const featuredClip = featuredBase ? versionOf(featuredBase) : undefined;
  const featuredPlace = featuredBase && model ? model.placeById.get(featuredBase.place) : undefined;
  const voiceIdx = featuredPlace && featuredBase ? featuredPlace.clips.findIndex((c) => c.id === featuredBase.id) : -1;
  const featuredKm =
    shown && featuredClip && model ? Math.round(Math.hypot(featuredClip.x - shown.cx, featuredClip.y - shown.cy) * model.kmPerUnit) : undefined;
  const others = nearby
    .filter((n) => n.p.id !== featuredPlace?.id)
    .slice(0, 2)
    .map((n) => ({ c: n.p.clips[0], d: n.d, more: n.p.clips.length - 1 }));
  const stepVoice = (dir: number) => {
    if (!featuredPlace || voiceIdx < 0) return;
    const n = featuredPlace.clips.length;
    openClip(featuredPlace.clips[(voiceIdx + dir + n) % n]);
  };
  const voiceSwitch =
    featuredPlace && featuredPlace.clips.length > 1 && voiceIdx >= 0 ? (
      <div aria-label={`Stemmer fra ${featuredPlace.label}`} className="dk-voices" role="group">
        <button aria-label="Forrige stemme" onClick={() => stepVoice(-1)} type="button">
          <span aria-hidden="true">‹</span>
        </button>
        <p aria-live="polite">
          {featuredPlace.old ? "Opptak" : "Stemme"} <b>{voiceIdx + 1}</b> av {featuredPlace.clips.length}
          <span> fra {featuredPlace.label}</span>
        </p>
        <button aria-label="Neste stemme" onClick={() => stepVoice(1)} type="button">
          <span aria-hidden="true">›</span>
        </button>
      </div>
    ) : null;
  const stateOf = (id: string): "idle" | "playing" | "paused" => (playing?.id === id ? (playing.paused ? "paused" : "playing") : "idle");

  const baseControls = (
    <>
              <div className="dk-basegrid">
                <label className="dk-check">
                  <input checked={showFylker} onChange={() => setShowFylker(!showFylker)} type="checkbox" /> Fylker
                </label>
                <div className="dk-seg" role="group" aria-label="Fylkesinndeling">
                  <button aria-pressed={fylkeEra === "2024"} onClick={() => setFylkeEra("2024")} type="button">
                    I dag
                  </button>
                  <button aria-pressed={fylkeEra === "gammel"} onClick={() => setFylkeEra("gammel")} type="button">
                    Før 2020
                  </button>
                </div>
                <label className="dk-check">
                  <input checked={showCities} onChange={() => setShowCities(!showCities)} type="checkbox" /> Byer og steder
                </label>
                <label className="dk-check">
                  <input checked={showPins} onChange={() => setShowPins(!showPins)} type="checkbox" /> Lydopptak
                </label>
                <label className="dk-check dk-check--old">
                  <input checked={showOld} onChange={() => setShowOld(!showOld)} type="checkbox" /> Eldre opptak (LIA)
                </label>
                <label className="dk-check">
                  <input checked={showKommuner} onChange={() => setShowKommuner(!showKommuner)} type="checkbox" /> Kommunegrenser
                </label>
                <label className="dk-check">
                  <input checked={showSub} onChange={() => setShowSub(!showSub)} type="checkbox" /> Dialektområder (Skjekkeland)
                </label>
              </div>
              <div className="dk-seg dk-seg--wide" role="group" aria-label="Visning">
                <button aria-pressed={mode === "symbols"} onClick={() => setMode("symbols")} type="button">
                  Bokstavsymboler
                </button>
                <button aria-pressed={mode === "colors"} onClick={() => setMode("colors")} type="button">
                  Fargeflater
                </button>
              </div>
    </>
  );

  const layerChips = (
    <div className="dk-chips" role="group" aria-label="Slå språktrekk av og på">
      {LAYERS.map((layer) => (
        <button
          aria-pressed={active[layer.id].length > 0}
          className="dk-quick__chip"
          key={layer.id}
          onClick={() => toggleLayer(layer)}
          style={{ "--lc": layer.color } as CSSProperties}
          type="button"
        >
          <span>{layer.cats[0].sym}</span>
          {layer.name}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <section aria-labelledby="kart-tittel" className="dk-tool" data-locked={locked ? "1" : undefined} id="kart">
        <aside aria-label="Kartvalg" className="dk-side">
          <div className="dk-titlewrap">
            <h2 aria-describedby="kart-hjelp" id="kart-tittel" tabIndex={0}>
              Dialektkartet
              <span aria-hidden="true" className="dk-titlewrap__i">
                ?
              </span>
            </h2>
            <p className="dk-titlehelp" id="kart-hjelp" role="tooltip">
              Velg et ferdig utvalg eller slå på lagene du vil sammenligne. Trykk på en kommune eller en rosa prikk, så kommer stedet, lydopptaket og teksten
              fram til høyre i kartet. Tallet ved en prikk viser hvor mange stemmer som finnes fra stedet. Lilla prikker er eldre opptak fra
              1939–1996.
            </p>
          </div>

          <div className="dk-presets" role="group" aria-label="Ferdige utvalg">
            {PRESETS.map((p) => (
              <button aria-pressed={preset === p.id} className="dk-preset" key={p.id} onClick={() => applyPreset(p.id)} title={p.note} type="button">
                <strong>{p.name}</strong>
                <span>{p.note}</span>
              </button>
            ))}
          </div>

          <form
            className="dk-search"
            onSubmit={(e) => {
              e.preventDefault();
              focusKommune(query);
            }}
            role="search"
          >
            <label className="dk-sr" htmlFor="dk-sok">
              Finn kommune
            </label>
            <input
              autoComplete="off"
              id="dk-sok"
              list="dk-kommuneliste"
              onChange={(e) => {
                setQuery(e.target.value);
                if (model?.kommuner.some((k) => k.navn.toLowerCase() === e.target.value.toLowerCase())) focusKommune(e.target.value);
              }}
              placeholder="Finn kommune, f.eks. Vinje"
              value={query}
            />
            <datalist id="dk-kommuneliste">
              {model?.kommuner
                .map((k) => k.navn)
                .sort((a, b) => a.localeCompare(b, "nb"))
                .map((n) => <option key={n} value={n} />)}
            </datalist>
          </form>
          <button aria-pressed={hoverSound} className="dk-hoversound" onClick={toggleHoverSound} type="button">
            <span aria-hidden="true" className="dk-hoversound__icon" />
            {hoverSound ? "Lyd når du holder over: på" : "Lyd når du holder over: av"}
          </button>

          <div className="dk-panel">
            <div className="dk-panel__block">
              <h3>Språktrekk</h3>
              <ul className="dk-layers">
                {LAYERS.map((layer) => {
                  const on = active[layer.id].length > 0;
                  return (
                    <li className="dk-layeritem" data-on={on ? "1" : undefined} key={layer.id} style={{ "--lc": layer.color } as CSSProperties}>
                      <label className="dk-switch">
                        <input checked={on} onChange={() => toggleLayer(layer)} type="checkbox" />
                        <span aria-hidden="true" className="dk-switch__track" />
                        <span className="dk-switch__name">{layer.name}</span>
                      </label>
                      <p className="dk-layeritem__hint">{layer.hint}</p>
                      <ul className="dk-cats">
                        {layer.cats.map((cat) => (
                          <li key={cat.v}>
                            <label className="dk-cat" style={{ "--cc": cat.color ?? layer.color } as CSSProperties}>
                              <input checked={active[layer.id].includes(cat.v)} onChange={() => toggleCat(layer, cat.v)} type="checkbox" />
                              <span aria-hidden="true" className="dk-glyph" data-light={cat.light ? "1" : undefined}>
                                {cat.sym}
                              </span>
                              <span>{cat.label}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="dk-panel__block">
              <h3>Kartgrunnlag</h3>
              {baseControls}
            </div>
          </div>
        </aside>

        <div className="dk-stage">
          <div className="dk-map" data-mode={mode}>
            <div className="dk-map__canvas">
              {error ? <p className="dk-map__msg">{error}</p> : null}
              {!model && !error ? <p className="dk-map__msg">Tegner kartet…</p> : null}
              <svg aria-label="Kart over norske dialekttrekk" ref={svgRef} role="img" viewBox={`0 0 ${W} ${H}`}>
                <defs>
                  {activeLayers.map((layer, i) => {
                    const k = Math.max(1, Math.ceil(Math.sqrt(activeLayers.length)));
                    const cell = SLOT * k;
                    const x = SLOT * (i % k) + SLOT / 2;
                    const y = SLOT * Math.floor(i / k) + SLOT / 2 + 3.2;
                    return layer.cats
                      .filter((cat) => active[layer.id].includes(cat.v))
                      .map((cat) => {
                        const size = cat.sym.length > 2 ? 6.8 : cat.sym.length > 1 ? 7.8 : 9.4;
                        const glyph = (gx: number, gy: number) => (
                          <text className="dk-patglyph" data-light={cat.light ? "1" : undefined} fill={cat.color ?? layer.color} fontSize={size} textAnchor="middle" x={gx} y={gy}>
                            {cat.sym}
                          </text>
                        );
                        return (
                          <pattern
                            data-sym=""
                            height={cell * 2}
                            id={`sym-${layer.id}-${cat.v}`}
                            key={`${layer.id}-${cat.v}-${activeLayers.length}`}
                            patternUnits="userSpaceOnUse"
                            width={cell}
                          >
                            {glyph(x, y)}
                            {glyph((x + cell / 2) % cell, y + cell)}
                            {(x + cell / 2) % cell < size ? glyph(((x + cell / 2) % cell) + cell, y + cell) : null}
                          </pattern>
                        );
                      });
                  })}
                </defs>
                <g className="dk-world" ref={worldRef}>
                  {model ? (
                    <>
                      <g onClick={onClick} onPointerLeave={() => setHovered(null)} onPointerOver={onPointerOver}>
                        {mapBody}
                      </g>
                      <g className="dk-layers-g">{layerBody}</g>
                      {showKommuner ? <path className="dk-kmesh" d={model.kommuneMesh} /> : null}
                      {showSub ? <path className="dk-submesh" d={model.subMesh} /> : null}
                      {showFylker ? <path className="dk-fmesh" d={fylkeEra === "2024" ? model.fylkeMesh : model.gfylkeMesh} /> : null}
                      <path className="dk-coast" d={model.coast} />
                      {hoverK && hoverK.nr !== shown?.nr ? <path className="dk-hl dk-hl--hover" d={hoverK.d} /> : null}
                      {shown ? <path className="dk-hl" d={shown.d} /> : null}
                      {showSub
                        ? model.subLabels.map((l) => (
                            <g className="dk-lbl dk-lbl--sub" key={l.n} transform={`translate(${l.x} ${l.y})`}>
                              <g className="dk-inv">
                                <text textAnchor="middle">{l.n}</text>
                              </g>
                            </g>
                          ))
                        : null}
                      {showFylker
                        ? (fylkeEra === "2024" ? model.fylkeLabels : model.gfylkeLabels).map((l) => (
                            <g className="dk-lbl dk-lbl--fylke" data-small={SMALL_LABELS.has(l.n) ? "1" : undefined} key={l.n} transform={`translate(${l.x} ${l.y})`}>
                              <g className="dk-inv">
                                <text textAnchor="middle">{l.n}</text>
                              </g>
                            </g>
                          ))
                        : null}
                      {showCities
                        ? model.cities.map((c) => (
                            <g className="dk-city" data-r={c.r} key={c.n} transform={`translate(${c.x} ${c.y})`}>
                              <g className="dk-inv">
                                <circle r={c.r === 1 ? 3.6 : 2.8} />
                                <text x={6} y={4}>
                                  {c.n}
                                </text>
                              </g>
                            </g>
                          ))
                        : null}
                      {showPins
                        ? model.places.filter((pl) => showOld || !pl.old).map((pl) => {
                            const n = pl.clips.length;
                            const isActive = featuredPlace?.id === pl.id;
                            return (
                              <g
                                className="dk-pin"
                                data-active={isActive ? "1" : undefined}
                                data-old={pl.old ? "1" : undefined}
                                data-playing={playing && !playing.paused && pl.clips.some((c) => c.id === playing.id) ? "1" : undefined}
                                key={pl.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openClip(isActive && featuredBase ? featuredBase : pl.clips[0]);
                                }}
                                transform={`translate(${pl.x} ${pl.y})`}
                              >
                                <g className="dk-inv">
                                  <circle className="dk-pin__ring" r={9} />
                                  <circle className="dk-pin__dot" r={6} />
                                  <path d="M-2.2 -3 L3.2 0 L-2.2 3 Z" />
                                  {n > 1 ? (
                                    <g className="dk-pin__n" transform="translate(7.5 -7)">
                                      <circle r={5.6} />
                                      <text textAnchor="middle" y={2.6}>
                                        {n}
                                      </text>
                                    </g>
                                  ) : null}
                                  <title>{`Lytt: ${pl.label}${n > 1 ? ` (${n} ${pl.old ? "opptak" : "stemmer"})` : ""}${pl.old ? " – eldre opptak" : ""}`}</title>
                                </g>
                              </g>
                            );
                          })
                        : null}
                    </>
                  ) : null}
                </g>
              </svg>
              {hoverK && !locked ? (
                <p className="dk-hoverlabel" aria-hidden="true">
                  {hoverK.navn}
                  <span>{AREA_NAMES[hoverK.h]}</span>
                </p>
              ) : null}
              {locked ? (
                <div className="dk-float">
                  <div aria-live="polite" className="dk-mini">
                    {shown ? (
                      <>
                        <div className="dk-mini__head">
                          <div>
                            <p className="dk-card__area" style={{ "--ac": `var(--area-${shown.h})` } as CSSProperties}>
                              {AREA_NAMES[shown.h]} · {shown.sub}
                            </p>
                            <h3>{shown.navn}</h3>
                          </div>
                          <button aria-label="Lukk" className="dk-mini__x" onClick={closeCard} type="button">
                            <span aria-hidden="true">×</span>
                          </button>
                        </div>
                        {lengthSwitch}
                        {voiceSwitch}
                        {featuredClip ? (
                          <ClipPlayer clip={featuredClip} distanceKm={featuredKm} featured onPlay={() => play(featuredClip)} state={stateOf(featuredClip.id)} />
                        ) : null}
                      </>
                    ) : (
                      <p className="dk-mini__hint">
                        {hoverK ? (
                          <>
                            <b>{hoverK.navn}</b> {AREA_NAMES[hoverK.h]}
                          </>
                        ) : (
                          "Trykk på en prikk eller en kommune for å høre dialekten. Lilla prikker er eldre opptak."
                        )}
                      </p>
                    )}
                    <button aria-expanded={menuOpen} className="dk-mini__menu" onClick={() => setMenuOpen(!menuOpen)} type="button">
                      <span aria-hidden="true" className="dk-mini__burger" />
                      {menuOpen ? "Lukk kartmenyen" : "Kartmeny"}
                    </button>
                  </div>
                  {menuOpen ? (
                    <div aria-label="Kartmeny" className="dk-menu" role="dialog">
                      <h4>Ferdige utvalg</h4>
                      <div className="dk-menu__presets">
                        {PRESETS.map((p) => (
                          <button aria-pressed={preset === p.id} key={p.id} onClick={() => applyPreset(p.id)} type="button">
                            {p.name}
                          </button>
                        ))}
                      </div>
                      <h4>Språktrekk</h4>
                      {layerChips}
                      <h4>Kartunderlag</h4>
                      {baseControls}
                    </div>
                  ) : null}
                </div>
              ) : null}
              <div className="dk-zoom" role="group" aria-label="Kartkontroller">
                <button aria-pressed={locked} className="dk-lock" onClick={toggleLock} title={locked ? "Lås opp kartet (Esc)" : "Lås kartet til skjermen"} type="button">
                  <span aria-hidden="true" className="dk-lock__icon" data-open={locked ? undefined : "1"} />
                  {locked ? "Lås opp" : "Lås kartet"}
                </button>
                <button aria-label="Zoom inn" onClick={() => zoomApi.current?.by(1.8)} type="button">
                  +
                </button>
                <button aria-label="Zoom ut" onClick={() => zoomApi.current?.by(1 / 1.8)} type="button">
                  −
                </button>
                <button aria-label="Vis hele landet" className="dk-zoom__all" onClick={() => zoomApi.current?.reset()} type="button">
                  Hele landet
                </button>
              </div>
              <p className="dk-map__hint" data-show={wheelHint ? "1" : undefined}>
                Hold Ctrl (eller ⌘) og rull for å zoome, eller lås kartet
              </p>
              {!locked ? <p className="dk-map__touch">Bruk to fingre for å flytte kartet, eller lås det</p> : null}
            </div>

            <aside aria-label="Dialekteksempel" aria-live="polite" className="dk-card" data-empty={shown ? undefined : "1"}>
              {shown ? (
                <>
                  <div className="dk-card__head">
                    <p className="dk-card__area" style={{ "--ac": `var(--area-${shown.h})` } as CSSProperties}>
                      {AREA_NAMES[shown.h]} · {shown.sub}
                    </p>
                    <h3>{shown.navn}</h3>
                    <p className="dk-card__fylke">
                      {shown.fylke} fylke{shown.gfylke !== shown.fylke ? ` (før 2020: ${shown.gfylke})` : ""}
                    </p>
                    <button aria-label="Lukk" className="dk-card__close" onClick={closeCard} type="button">
                      <span aria-hidden="true">×</span>
                    </button>
                  </div>
                  <div className="dk-card__body">
                    {lengthSwitch}
                    {voiceSwitch}
                    {featuredClip ? (
                      <ClipPlayer clip={featuredClip} distanceKm={featuredKm} featured onPlay={() => play(featuredClip)} state={stateOf(featuredClip.id)} />
                    ) : null}
                    <h4 className="dk-card__sub">Språktrekk i {shown.navn}</h4>
                    <dl className="dk-traits">
                      {LAYERS.filter((l) => l.id !== "h").map((layer) => {
                        const cat = catOf(layer, shown);
                        return (
                          <div className="dk-trait" data-none={cat ? undefined : "1"} key={layer.id} style={{ "--lc": layer.color } as CSSProperties}>
                            <dt>{layer.name}</dt>
                            <dd>
                              <span aria-hidden="true" className="dk-glyph dk-glyph--sm" data-light={cat?.light ? "1" : undefined}>
                                {cat ? cat.sym : "·"}
                              </span>
                              {cat ? cat.short : "nei"}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                    {others.length ? (
                      <>
                        <h4 className="dk-card__sub">Flere opptak i nærheten</h4>
                        <ul className="dk-cliplist">
                          {others.map(({ c, d, more }) => (
                            <li key={c.id}>
                              <ClipPlayer
                                clip={versionOf(c)}
                                distanceKm={Math.round(d * (model?.kmPerUnit ?? 1.3))}
                                more={more}
                                onMore={() => openClip(c)}
                                onPlay={() => play(versionOf(c))}
                                state={stateOf(c.id)}
                              />
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="dk-card__empty">
                  <span aria-hidden="true" className="dk-card__pulse">
                    <i />
                  </span>
                  <h3>Trykk på dialekteksemplene</h3>
                  <p>Trykk på en prikk eller en kommune i kartet. Her kommer stedet, lydopptaket og teksten fram.</p>
                  <p className="dk-card__legend">
                    <span className="dk-dot" /> Nyere stemmer (NB Tale)
                    <br />
                    <span className="dk-dot dk-dot--old" /> Eldre opptak, 1939–1996 (LIA)
                  </p>
                  <p className="dk-card__tip">Tips: skru på «Lyd når du holder over» og beveg musepekeren langs kysten fra Bergen til Kristiansand.</p>
                </div>
              )}
            </aside>
          </div>

          <div className="dk-quick">{layerChips}          </div>
        </div>
      </section>

      {model ? (
        <section aria-label="Alle opptak" className="dk-recs-wrap">
          <Recordings clips={model.clips.map(versionOf)} lengthSwitch={lengthSwitch} longMode={longMode} onPlay={openClip} playing={playing} />
        </section>
      ) : null}
    </>
  );
}


function highlight(text: string, hits: string[]) {
  const set = new Set(hits.map((h) => h.toLowerCase()));
  return text.split(" ").map((w, i) => (
    <span key={i}>
      {set.has(w.toLowerCase()) ? <mark>{w}</mark> : w}{" "}
    </span>
  ));
}

function ClipPlayer({
  clip,
  state,
  onPlay,
  distanceKm,
  featured,
  more,
  onMore,
}: {
  clip: Clip;
  state: "idle" | "playing" | "paused";
  onPlay: () => void;
  distanceKm?: number;
  featured?: boolean;
  more?: number;
  onMore?: () => void;
}) {
  const bars = clip.peaks.map((p, i) => <i key={i} style={{ height: `${Math.max(8, Math.min(100, p * 130))}%` }} />);
  return (
    <div className="dk-clip" data-featured={featured ? "1" : undefined} data-old={clip.src === "lia" ? "1" : undefined} data-state={state}>
      <button aria-label={`${state === "playing" ? "Pause" : "Spill av"} opptak fra ${clip.label}`} className="dk-clip__play" onClick={onPlay} type="button">
        <span aria-hidden="true" />
      </button>
      <div className="dk-clip__body">
        <p className="dk-clip__place">
          {clip.label}
          {distanceKm !== undefined && distanceKm > 4 ? <span> · {distanceKm} km unna</span> : null}
          {more && onMore ? (
            <button className="dk-clip__more" onClick={onMore} type="button">
              +{more} {clip.src === "lia" ? "opptak" : more === 1 ? "stemme" : "stemmer"}
            </button>
          ) : null}
        </p>
        <p className="dk-clip__who">
          {clip.src === "lia" ? "Eldre opptak (LIA)" : `${clip.gender === "kvinne" ? "Kvinne" : "Mann"}, født ${clip.born}`} · {clip.dur.toFixed(0)} s
        </p>
        <div className="dk-wave" data-wave={clip.id} aria-hidden="true">
          <div className="dk-wave__bars">{bars}</div>
          <div className="dk-wave__bars dk-wave__fill">{bars}</div>
        </div>
        {featured ? <p className="dk-clip__text">«{highlight(clip.text, clip.hits)}»</p> : null}
        {featured && clip.dial ? (
          <p className="dk-clip__dial">
            <span>Slik det låter, skrevet lydnært:</span> «{clip.dial}»
          </p>
        ) : null}
        {featured && clip.src === "lia" ? (
          <p className="dk-clip__credit">
            Opptak fra{" "}
            <a href="https://tekstlab.uio.no/LIA/norsk/index.html" rel="noreferrer" target="_blank">
              LIA norsk
            </a>
            , Tekstlaboratoriet, UiO (opptak fra 1939–1996). Lisens:{" "}
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.no" rel="noreferrer" target="_blank">
              CC BY-NC-SA 4.0
            </a>
            .
          </p>
        ) : null}
      </div>
    </div>
  );
}

const AREAS = ["N", "T", "V", "Ø", "L"] as const;
const TAB_NAMES: Record<string, string> = { ...AREA_NAMES, L: "Eldre opptak (LIA)" };

function Recordings({
  clips,
  onPlay,
  playing,
  lengthSwitch,
  longMode,
}: {
  clips: ClipPos[];
  lengthSwitch: ReactNode;
  longMode: boolean;
  onPlay: (c: Clip) => void;
  playing: { id: string; paused: boolean } | null;
}) {
  const [area, setArea] = useState<string>("N");
  const tabOf = (c: ClipPos) => (c.src === "lia" ? "L" : c.area);
  const nbt = clips.filter((c) => c.src !== "lia");
  const lia = clips.length - nbt.length;
  const places = new Set(nbt.map((c) => c.place)).size;
  const list = clips.filter((c) => tabOf(c) === area).sort((x, y) => y.lat - x.lat || x.id.localeCompare(y.id, "nb", { numeric: true }));
  return (
    <div className="dk-recs" id="opptak">
      <h3>
        {nbt.length} stemmer fra {places} steder{lia ? ` og ${lia} eldre opptak` : ""}
      </h3>
      <p>
        {longMode ? "Utdrag på 40 sekunder til ett minutt" : "Korte utdrag"} av fri tale. Stemmene er fra Nasjonalbibliotekets taledatabase NB Tale, og de
        eldre opptakene (1939–1996) er fra LIA norsk ved Universitetet i Oslo. Teksten er normalisert, så lytt etter hvordan ordene faktisk uttales.
      </p>
      <div className="dk-recs__switch">{lengthSwitch}</div>
      <div aria-label="Landsdel" className="dk-recs__tabs" role="tablist">
        {AREAS.map((a) => (
          <button
            aria-controls="dk-recs-liste"
            aria-selected={a === area}
            key={a}
            onClick={() => setArea(a)}
            role="tab"
            style={{ "--ac": a === "L" ? "var(--old)" : `var(--area-${a})` } as CSSProperties}
            type="button"
          >
            {TAB_NAMES[a]}
            <span>{clips.filter((c) => tabOf(c) === a).length}</span>
          </button>
        ))}
      </div>
      <ul
        className="dk-recs__grid"
        id="dk-recs-liste"
        role="tabpanel"
        style={{ "--ac": area === "L" ? "var(--old)" : `var(--area-${area})` } as CSSProperties}
      >
        {list.map((c) => (
          <li key={c.id}>
            <ClipPlayer clip={c} onPlay={() => onPlay(c)} state={playing?.id === c.id ? (playing.paused ? "paused" : "playing") : "idle"} />
          </li>
        ))}
      </ul>
    </div>
  );
}
