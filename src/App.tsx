import { ScrollScrub } from "@/components/scroll-scrub/scroll-scrub";
import { DialectMap } from "@/components/dialektkart/dialect-map";
import { Explainer, SiteNav, Sources } from "@/components/dialektkart/site-sections";
import "@/components/dialektkart/dialektkart.css";
import { scrollScrubScenes, scrollScrubTheme } from "@/scroll-scrub-scenes";

export function App() {
  return (
    <div className="dk-site" id="top">
      <SiteNav />
      <main>
        <ScrollScrub className="dk-intro" scenes={scrollScrubScenes} theme={scrollScrubTheme} />
        <DialectMap />
        <Explainer />
        <Sources />
      </main>
    </div>
  );
}
