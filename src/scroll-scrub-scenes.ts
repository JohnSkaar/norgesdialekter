/**
 * Scene data for the scroll-scrub journey. The single film is cut into four
 * contiguous legs so each chapter owns its own stretch of the same take.
 * Keep this array a module constant.
 */
import { createElement } from "react";

import type {
  ScrollScrubScene,
  ScrollScrubTheme,
} from "@/components/scroll-scrub/scroll-scrub";

export const scrollScrubTheme: ScrollScrubTheme = {
  accent: "#e07aa5",
  background: "#0d2233",
  ink: "#eef2ef",
  muted: "#b9c8cf",
};

export const scrollScrubScenes: ScrollScrubScene[] = [
  {
    actions: createElement("a", { className: "dk-skip", href: "#kart" }, "Hopp rett til kartet"),
    body: "Hver fjord og hvert dalføre har sin egen lyd. Dette kartet lar deg se og høre hvor språktrekkene i norske dialekter hører hjemme.",
    clip: "/assets/world/scene-01.mp4",
    id: "fjorden",
    kicker: "Et dialektkart du kan lytte til",
    label: "Fjorden",
    mobileClip: "/assets/world/scene-01-mobile.mp4",
    mobilePoster: "/assets/world/scene-01-mobile-poster.jpg",
    poster: "/assets/world/scene-01-poster.jpg",
    scroll: 1.1,
    title: "Hør hvor Norge snakker",
  },
  {
    body: "Linjene på dialektkart kalles isoglosser. De viser hvor tjukk l, apokope, palatalisering og bløte konsonanter slutter, og hvor noe annet tar over.",
    clip: "/assets/world/scene-02.mp4",
    id: "grensene",
    label: "Grensene",
    mobileClip: "/assets/world/scene-02-mobile.mp4",
    mobilePoster: "/assets/world/scene-02-mobile-poster.jpg",
    poster: "/assets/world/scene-02-poster.jpg",
    scroll: 1,
    tags: ["Tjukk l", "Apokope", "Palatalisering", "Bløte konsonanter"],
    title: "Grenser du kan høre",
  },
  {
    align: "right",
    body: "Opptakene kommer fra Nasjonalbibliotekets taledatabase NB Tale og fra eldre dialektopptak i LIA ved Universitetet i Oslo. Folk fra hele landet forteller fritt, på sin egen dialekt.",
    clip: "/assets/world/scene-03.mp4",
    id: "stemmene",
    label: "Stemmene",
    mobileClip: "/assets/world/scene-03-mobile.mp4",
    mobilePoster: "/assets/world/scene-03-mobile-poster.jpg",
    poster: "/assets/world/scene-03-poster.jpg",
    scroll: 1,
    tags: ["202 nyere stemmer", "159 eldre opptak", "215 steder"],
    title: "Ekte stemmer fra over 200 steder",
  },
  {
    actions: createElement("a", { className: "dk-start", href: "#kart" }, createElement("span", null, "Start kartet")),
    body: "Slå lag av og på, og se hvor trekkene overlapper. Trykk på en kommune for å få dialektprofilen og nærmeste lydeksempel.",
    clip: "/assets/world/scene-04.mp4",
    id: "kartet",
    label: "Kartet",
    mobileClip: "/assets/world/scene-04-mobile.mp4",
    mobilePoster: "/assets/world/scene-04-mobile-poster.jpg",
    poster: "/assets/world/scene-04-poster.jpg",
    scroll: 1.1,
    title: "Legg kartene oppå hverandre",
  },
];
