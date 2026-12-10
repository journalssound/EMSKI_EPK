import { StrictMode, Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import EmskiEPK from "./components/EmskiEPK";
import EmskiPress from "./components/EmskiPress";
import EmskiSite from "./components/website-draft/EmskiSite";
import EmskiSiteV2 from "./components/website-draft/EmskiSiteV2";
import logoSrc from "./assets/EMSKI-logo-white-rgb.png";

// Generative-art handoff (lives in /emski-wait-for-me-handoff/ as a self-contained
// drop-in). Lazy-loaded so the regl/WebGL bundle doesn't ship with the main EPK page.
const WaitForMe = lazy(() =>
  import("../emski-wait-for-me-handoff/src/components/wait-for-me/WaitForMe.jsx")
);
const WaitForMeV0 = lazy(() =>
  import("../emski-wait-for-me-handoff/src/components/wait-for-me/WaitForMeV0.jsx")
);
const WaitForMeSculpt = lazy(() =>
  import("../emski-wait-for-me-handoff/src/components/wait-for-me/WaitForMeSculpt.jsx")
);

// Private The_Effect tour recap (unlisted, noindex). Lazy-loaded so the
// regl/EmotionField bundle doesn't ship with the main EPK page.
const TourSummary = lazy(() => import("./components/tour-summary/TourSummary.jsx"));

// [BLACK OUT] press kit — the DJ product's one-sheet. Route matching is
// case-insensitive, so /BLACKOUT lands here too.
const EmskiBlackout = lazy(() => import("./components/blackout/EmskiBlackout.jsx"));

// Private Stardust Garage proposal (unlisted, noindex), in the [BLACKOUT] style.
const StardustPitch = lazy(() => import("./components/stardust-pitch/StardustPitch.jsx"));
const StardustPitchV2 = lazy(() => import("./components/stardust-pitch/StardustPitchV2.jsx"));
const StardustPitchV3 = lazy(() => import("./components/stardust-pitch/StardustPitchV3.jsx"));
// Private Nov 20 venue call for the artist (unlisted, noindex).
const VenueCompare = lazy(() => import("./components/venue-compare/VenueCompare.jsx"));

/* ── Dynamic favicon: crop the "E" from the EMSKI logo ── */
(function setFavicon() {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Crop the left ~20% of the logo (the "E"), fit into a square
    const cropW = img.width * 0.23;
    const cropH = img.height;
    const pad = 4;
    const drawSize = size - pad * 2;
    const scale = Math.min(drawSize / cropW, drawSize / cropH);
    const dw = cropW * scale;
    const dh = cropH * scale;
    const dx = (size - dw) / 2;
    const dy = (size - dh) / 2;

    ctx.drawImage(img, 0, 0, cropW, cropH, dx, dy, dw, dh);

    const link = document.querySelector("link[rel='icon']") || document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.href = canvas.toDataURL("image/png");
    document.head.appendChild(link);
  };
  img.src = logoSrc;
})();

function isFanSite() {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  if (host === "emskimusic.com" || host === "www.emskimusic.com") return true;
  return new URLSearchParams(window.location.search).get("site") === "fan";
}

function applyFanMeta() {
  const url = "https://emskimusic.com/";
  document.title = "EMSKI";
  const set = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  };
  set('meta[name="description"]', "EMSKI — music, videos, tour and merch.");
  set('meta[property="og:title"]', "EMSKI");
  set('meta[property="og:description"]', "EMSKI — music, videos, tour and merch.");
  set('meta[property="og:url"]', url);
  set('meta[property="og:image"]', "https://emskimusic.com/og-image.jpg");
  set('meta[name="twitter:title"]', "EMSKI");
  set('meta[name="twitter:description"]', "EMSKI — music, videos, tour and merch.");
  set('meta[name="twitter:image"]', "https://emskimusic.com/og-image.jpg");
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}

function Home() {
  const fan = isFanSite();
  useEffect(() => {
    if (fan) applyFanMeta();
  }, [fan]);
  return fan ? <EmskiSiteV2 /> : <EmskiEPK />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/press" element={<EmskiPress />} />
        <Route path="/website-draft" element={<EmskiSiteV2 />} />
        <Route path="/website-draft-v1" element={<EmskiSite />} />
        <Route
          path="/generative_art"
          element={
            <Suspense fallback={null}>
              <WaitForMe />
            </Suspense>
          }
        />
        <Route
          path="/generative_art/sculpted"
          element={
            <Suspense fallback={null}>
              <WaitForMeSculpt />
            </Suspense>
          }
        />
        <Route
          path="/generative_art/v0"
          element={
            <Suspense fallback={null}>
              <WaitForMeV0 />
            </Suspense>
          }
        />
        <Route
          path="/the_effect_tour_summary"
          element={
            <Suspense fallback={null}>
              <TourSummary />
            </Suspense>
          }
        />
        <Route
          path="/blackout"
          element={
            <Suspense fallback={null}>
              <EmskiBlackout />
            </Suspense>
          }
        />
        <Route
          path="/stardust_pitch"
          element={
            <Suspense fallback={null}>
              <StardustPitch />
            </Suspense>
          }
        />
        <Route
          path="/stardust_pitch_v2"
          element={
            <Suspense fallback={null}>
              <StardustPitchV2 />
            </Suspense>
          }
        />
        <Route
          path="/stardust_pitch_v3"
          element={
            <Suspense fallback={null}>
              <StardustPitchV3 />
            </Suspense>
          }
        />
        <Route
          path="/nov20_venues"
          element={
            <Suspense fallback={null}>
              <VenueCompare />
            </Suspense>
          }
        />
        {/* Legacy path — page was briefly shared under the old tour name */}
        <Route
          path="/e_motion_tour_summary"
          element={<Navigate to="/the_effect_tour_summary" replace />}
        />
        <Route path="*" element={<EmskiEPK />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
