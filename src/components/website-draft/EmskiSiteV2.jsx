import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import logo from "../../assets/EMSKI-logo-white-rgb.png";
import {
  DISCOGRAPHY,
  VAULT_URL,
  HERO_VIDEO_V2,
  FEATURED_EP,
  MUSIC_VIDEOS,
  TOUR_BG,
  MERCH_BG,
  MERCH_BG_WEBP,
  MERCH_ITEMS,
  MERCH_STORE_URL,
  BACKORDER_NOTE,
  SOCIAL_ICONS,
  CONTACT_EMAIL,
  BOOKING_EMAIL,
  EP_LISTEN_LINKS,
} from "./siteContent.js";
import "./website-v2.css";
import SocialIcon from "../SocialIcon";

function IconRow({ className = "" }) {
  return (
    <div className={`wv-icons ${className}`}>
      {SOCIAL_ICONS.map((s) => (
        <a
          key={s.label}
          href={s.url}
          target={s.url.startsWith("mailto:") ? undefined : "_blank"}
          rel="noopener noreferrer"
          className="wv-icons__link"
          aria-label={s.label}
        >
          <SocialIcon icon={s.icon} />
        </a>
      ))}
    </div>
  );
}

/* ─── Image that fades in once loaded (no pop-in) ───────────────────────── */
function FadeImg({ className = "", ...props }) {
  const [loaded, setLoaded] = useState(false);
  // Cached images may already be complete before onLoad can fire.
  const onRef = useCallback((el) => {
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
  }, []);
  return (
    <img
      {...props}
      ref={onRef}
      className={`wv-fadeimg ${className}`}
      data-loaded={loaded || undefined}
      onLoad={() => setLoaded(true)}
    />
  );
}

/* ─── Product overlay — front/back views, sizes, details ────────────────
 * Checkout slots in at `wv-product__buy`: drop the Square buy-button embed
 * there (or a per-size link) once the store exists. */
function ProductOverlay({ item, onClose }) {
  const views = item.views?.length
    ? item.views
    : [{ label: "Front", src: item.image }];
  // sizes accept plain strings or {size, soldOut, backorder}
  const sizes = (item.sizes || []).map((s) =>
    typeof s === "string" ? { size: s } : s
  );
  const [view, setView] = useState(0);
  const [size, setSize] = useState(null);
  const soldOut = item.status === "sold-out" || sizes.every((s) => s.soldOut);
  const soon = item.status === "soon";
  const canBuy = !soldOut && !soon && Boolean(item.checkoutUrl);
  // Square doesn't enforce stock, so require a size before we hand off.
  const needsSize = canBuy && sizes.length > 0 && !size;
  const picked = sizes.find((s) => s.size === size);
  const anyBackorder = sizes.some((s) => s.backorder && !s.soldOut);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="wv-product"
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button type="button" className="wv-product__close" aria-label="Close" onClick={onClose}>
        ×
      </button>

      <div className="wv-product__inner">
        <div className="wv-product__media">
          <div className="wv-product__frame">
            <FadeImg src={views[view].src} alt={`${item.name} — ${views[view].label}`} />
          </div>
          {views.length > 1 ? (
            <div className="wv-product__views">
              {views.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  className={`wv-product__view${i === view ? " is-active" : ""}`}
                  onClick={() => setView(i)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="wv-product__info">
          <h3 className="wv-product__name">{item.name}</h3>
          {item.tagline ? <p className="wv-product__tagline">{item.tagline}</p> : null}
          {item.price ? <p className="wv-product__price">{item.price}</p> : null}
          {item.description ? (
            <p className="wv-product__desc">{item.description}</p>
          ) : null}

          {sizes.length ? (
            <div className="wv-product__sizes">
              <span className="wv-product__label">Size</span>
              <div className="wv-product__sizerow">
                {sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    className={`wv-product__size${size === s.size ? " is-active" : ""}${
                      s.soldOut ? " is-out" : ""
                    }${s.backorder && !s.soldOut ? " is-backorder" : ""}`}
                    aria-pressed={size === s.size}
                    disabled={s.soldOut}
                    title={
                      s.soldOut
                        ? "Sold out"
                        : s.backorder
                          ? "Made to order — ships later"
                          : undefined
                    }
                    onClick={() => setSize(s.size)}
                  >
                    {s.size}
                    {s.backorder && !s.soldOut ? (
                      <span className="wv-product__dot" aria-hidden="true">
                        *
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              {anyBackorder ? (
                <p className="wv-product__legend">* Made to order</p>
              ) : null}
            </div>
          ) : null}

          {picked?.backorder && !picked.soldOut ? (
            <p className="wv-product__backorder">{BACKORDER_NOTE}</p>
          ) : null}

          <div className="wv-product__buy">
            <a
              className={`wv-boxlink${soldOut || needsSize ? " is-disabled" : ""}`}
              href={canBuy ? item.checkoutUrl : item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {soldOut
                ? "Sold out"
                : soon
                  ? "Get notified"
                  : needsSize
                    ? "Select a size"
                    : "Buy now"}
            </a>
            {canBuy && size ? (
              <p className="wv-product__note">
                Checkout opens on Square — choose {size} there to match.
              </p>
            ) : null}
          </div>

          {item.details?.length ? (
            <ul className="wv-product__details">
              {item.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ─── Title swirl — orbiting song names, player on click ──────────────── */
const SWIRL_BLUE = "#4ec8ff";

function swirlParticles(tracks) {
  return tracks.map((track, i) => {
    const depth = (i * 3) % 5;
    const label =
      track.title.length > 24 ? track.title.replace(/\s*\(.*$/, " Remix") : track.title;
    return {
      track,
      label,
      angle: i * 2.399963,
      speed: (i % 9 === 0 ? -0.65 : 1) * (0.1 + (i % 6) * 0.028),
      orbit: 0.62 + (i % 5) * 0.1,
      phase: i * 1.37,
      size: label.length > 18 ? 16 : 22 + (4 - depth) * 4,
      blue: track.release === "e/MOTION" || i % 4 === 0,
      opacity: 0.38 + (4 - depth) * 0.14,
    };
  });
}

function TitleSwirl({ tracks, spotifyUrl }) {
  const stageRef = useRef(null);
  const nodesRef = useRef([]);
  const pointer = useRef({ x: 0, y: 0, on: false });
  const visibleRef = useRef(false);
  const [playing, setPlaying] = useState(null);
  const [listMode, setListMode] = useState(false);
  const [reduced, setReduced] = useState(false);
  const particles = useMemo(() => swirlParticles(tracks), [tracks]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e) => {
      if (e.key === "Escape") setPlaying(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || listMode) return;
    let raf = 0;
    let running = false;
    let t = 0;
    let last = 0;
    const follow = { x: 0, y: 0 };
    const pos = particles.map(() => ({ x: 0, y: 0 }));
    const size = { w: 0, h: 0 };

    const measure = () => {
      size.w = stage.clientWidth;
      size.h = stage.clientHeight;
    };

    const layout = (time) => {
      const { w, h } = size;
      if (w < 10 || h < 10) return;
      const cx = w * 0.5 + follow.x;
      const cy = h * 0.5 + follow.y;
      const rx = w * 0.4;
      const ry = h * 0.38;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (reduced) {
          const ring = 0.58 + (i % 3) * 0.16;
          pos[i].x = w * 0.5 + Math.cos(p.angle) * rx * ring;
          pos[i].y = h * 0.5 + Math.sin(p.angle) * ry * ring;
        } else {
          const a = p.angle + time * p.speed;
          const wob = Math.sin(time * 0.32 + p.phase) * 0.08;
          pos[i].x =
            cx +
            Math.cos(a) * rx * (p.orbit + wob) +
            Math.cos(a * 2 + p.phase) * rx * 0.07;
          pos[i].y =
            cy +
            Math.sin(a) * ry * (p.orbit * 0.9 + wob) +
            Math.sin(a * 1.7 + p.phase) * ry * 0.06;
        }
      }
      if (!reduced) {
        const base = Math.max(128, Math.min(w, h) * 0.2);
        for (let pass = 0; pass < 3; pass++) {
          for (let i = 0; i < pos.length; i++) {
            for (let j = i + 1; j < pos.length; j++) {
              let dx = pos[i].x - pos[j].x;
              let dy = pos[i].y - pos[j].y;
              const min =
                base +
                (particles[i].label.length > 16 || particles[j].label.length > 16 ? 24 : 0);
              const d2 = dx * dx + dy * dy;
              if (d2 > 0 && d2 < min * min) {
                const d = Math.sqrt(d2);
                const push = (min - d) * 0.16;
                dx /= d;
                dy /= d;
                pos[i].x += dx * push;
                pos[i].y += dy * push;
                pos[j].x -= dx * push;
                pos[j].y -= dy * push;
              }
            }
          }
        }
        if (pointer.current.on) {
          const reach = Math.min(170, Math.min(w, h) * 0.2);
          const px = pointer.current.x;
          const py = pointer.current.y;
          let nearest = -1;
          let nearestD = 150;
          for (let i = 0; i < pos.length; i++) {
            const dx = pos[i].x - px;
            const dy = pos[i].y - py;
            const d = Math.hypot(dx, dy);
            if (d < nearestD) {
              nearest = i;
              nearestD = d;
            }
          }
          if (nearest >= 0) {
            pos[nearest].x += (px - pos[nearest].x) * 0.4;
            pos[nearest].y += (py - pos[nearest].y) * 0.4;
          }
          for (let i = 0; i < pos.length; i++) {
            if (i === nearest) continue;
            let dx = pos[i].x - px;
            let dy = pos[i].y - py;
            const d2 = dx * dx + dy * dy;
            if (d2 > 0 && d2 < reach * reach) {
              const d = Math.sqrt(d2);
              const push = ((reach - d) / reach) * 48;
              pos[i].x += (dx / d) * push;
              pos[i].y += (dy / d) * push;
            }
          }
        }
      }
      const scale = w < 700 ? 0.52 : 1;
      for (let i = 0; i < pos.length; i++) {
        const el = nodesRef.current[i];
        if (!el) continue;
        const p = particles[i];
        const est = Math.min(w * 0.92, p.size * scale * p.label.length);
        const half = est / 2 + 8;
        const x =
          half * 2 >= w
            ? w / 2
            : Math.max(half, Math.min(w - half, pos[i].x));
        const y = Math.max(28, Math.min(h - 28, pos[i].y));
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      stage.classList.add("is-ready");
    };

    const tick = (now) => {
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      if (pointer.current.on) {
        const tx = (pointer.current.x - size.w * 0.5) * 0.1;
        const ty = (pointer.current.y - size.h * 0.5) * 0.1;
        follow.x += (tx - follow.x) * 0.05;
        follow.y += (ty - follow.y) * 0.05;
      } else {
        follow.x *= 0.94;
        follow.y *= 0.94;
      }
      layout(t);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || !visibleRef.current) return;
      if (reduced) {
        layout(0);
        return;
      }
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    measure();
    const ro = new ResizeObserver(() => {
      measure();
      if (reduced) layout(0);
    });
    ro.observe(stage);
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) start();
        else stop();
      },
      { threshold: 0.08 }
    );
    io.observe(stage);
    if (reduced) layout(0);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, [particles, listMode, reduced]);

  const playingMeta =
    playing && playing.release && playing.release !== playing.title
      ? `${playing.release} · ${playing.year}`
      : playing?.year;

  return (
    <div className={`wv-swirl${playing ? " is-playing" : ""}${listMode ? " is-list" : ""}${reduced ? " is-still" : ""}`}>
      <div
        className="wv-swirl__stage"
        ref={stageRef}
        onPointerMove={(e) => {
          const rect = stageRef.current.getBoundingClientRect();
          pointer.current.x = e.clientX - rect.left;
          pointer.current.y = e.clientY - rect.top;
          pointer.current.on = true;
        }}
        onPointerLeave={() => {
          pointer.current.on = false;
        }}
      >
        {particles.map((p, i) => (
          <button
            key={p.track.id}
            type="button"
            ref={(el) => {
              nodesRef.current[i] = el;
            }}
            className={`wv-swirl__title${p.blue ? " is-blue" : ""}${playing?.id === p.track.id ? " is-current" : ""}`}
            style={{
              "--swirl-size": p.size,
              "--swirl-opacity": p.opacity,
              "--swirl-color": p.blue ? SWIRL_BLUE : "rgba(255,255,255,0.92)",
            }}
            aria-label={`Play ${p.track.title}`}
            onClick={() => setPlaying(p.track)}
          >
            <img className="wv-swirl__thumb" src={p.track.cover} alt="" />
            <span className="wv-swirl__label">{p.label}</span>
          </button>
        ))}
      </div>

      {listMode ? (
        <ul className="wv-songlist">
          {tracks.map((track) => (
            <li key={track.id}>
              <button
                type="button"
                className="wv-songlist__row"
                onClick={() => setPlaying(track)}
                aria-label={`Play ${track.title}`}
              >
                <img src={track.cover} alt="" width="52" height="52" />
                <span className="wv-songlist__name">{track.title}</span>
                <span className="wv-songlist__year">{track.year}</span>
                <span className="wv-songlist__play">Play</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {playing ? (
        <div className="wv-now" role="region" aria-label={`Now playing ${playing.title}`}>
          <button
            type="button"
            className="wv-now__close"
            aria-label="Close"
            onClick={() => setPlaying(null)}
          >
            ×
          </button>
          <img className="wv-now__cover" src={playing.cover} alt="" />
          <div className="wv-now__copy">
            <p className="wv-now__title">{playing.title}</p>
            <p className="wv-now__meta">{playingMeta}</p>
          </div>
          <iframe
            className="wv-now__embed"
            title={`${playing.title} on Spotify`}
            src={`https://open.spotify.com/embed/track/${playing.id}?utm_source=generator&theme=0`}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      ) : null}

      <div className="wv-swirl__bar">
        <button
          type="button"
          className="wv-boxlink wv-boxlink--sm"
          aria-pressed={listMode}
          onClick={() => setListMode((v) => !v)}
        >
          {listMode ? "Show the swirl" : "View all songs"}
        </button>
        <a
          href={spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="wv-underline-link"
        >
          Listen on Spotify
        </a>
      </div>
    </div>
  );
}

/* ─── YouTube IFrame API loader (shared) ────────────────────────────────── */
let ytApiPromise = null;
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

/* ─── Music video card — ambient muted autoplay in a clean frame ────────── */
function MusicVideoCard({ video, index }) {
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  // Permanent shield: hover never reaches the player (no YouTube chrome),
  // and tapping toggles sound via the API instead of exposing controls.
  const [muted, setMuted] = useState(true);

  // YouTube force-enables captions on muted autoplay and ignores
  // cc_load_policy for that. Attach the official IFrame API to each embed
  // and unload the caption modules on ready and whenever playback starts.
  useEffect(() => {
    let player = null;
    let cancelled = false;
    const kill = (p) => {
      try {
        p.unloadModule("captions");
        p.unloadModule("cc");
      } catch {
        /* player not ready yet — later events retry */
      }
    };
    loadYouTubeApi().then((YT) => {
      if (cancelled || !iframeRef.current) return;
      player = new YT.Player(iframeRef.current, {
        events: {
          onReady: (e) => kill(e.target),
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) kill(e.target);
          },
        },
      });
      playerRef.current = player;
    });
    return () => {
      cancelled = true;
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
    };
  }, []);

  return (
    <div
      className="wv-carousel__item wv-mv wv-reveal"
      style={{ "--wv-delay": `${index * 120}ms` }}
    >
      <div className="wv-mv__frame">
        <iframe
          ref={iframeRef}
          src={video.embedUrl}
          title={`${video.title} — music video`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        <button
          type="button"
          className="wv-mv__shield"
          aria-label={muted ? `Enable sound for ${video.title}` : `Mute ${video.title}`}
          onClick={() => {
            try {
              if (muted) playerRef.current?.unMute();
              else playerRef.current?.mute();
              setMuted(!muted);
            } catch {
              /* player not ready yet — tap again once it is */
            }
          }}
        >
          <span>{muted ? "Tap for sound" : "Mute"}</span>
        </button>
      </div>
      <p className="wv-mv__title">{video.title}</p>
    </div>
  );
}

/* ─── Carousel (scroll-snap + arrows, COBRAH prev/next style) ─────────────
 * Arrows disable at the ends, a hairline progress bar tracks position,
 * and the track supports mouse drag-to-scroll (touch scrolls natively). */
function Carousel({ label, children }) {
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [pos, setPos] = useState({ atStart: true, atEnd: true, progress: 0 });

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const x = track.scrollLeft;
    setPos({
      atStart: x <= 4,
      atEnd: x >= max - 4,
      progress: max > 0 ? Math.min(1, Math.max(0, x / max)) : 1,
    });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, children]);

  // The track is a horizontal scroller. A vertical wheel or trackpad
  // gesture over it — especially the side gutters beside a video frame —
  // gets captured by that scroller and never moves the page. Forward a
  // mostly-vertical gesture to the document; a mostly-horizontal one still
  // slides the carousel.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      const line = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      window.scrollBy(0, e.deltaY * line);
    };
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, []);

  const scrollByPage = useCallback((dir) => {
    const track = trackRef.current;
    if (!track) return;
    const item = track.querySelector(".wv-carousel__item");
    const step = item ? item.getBoundingClientRect().width + 24 : track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  }, []);

  const onPointerDown = (e) => {
    const track = trackRef.current;
    if (!track || e.pointerType !== "mouse") return;
    dragRef.current = { startX: e.clientX, startLeft: track.scrollLeft, moved: false };
    track.classList.add("is-dragging");
    track.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    const track = trackRef.current;
    if (!d || !track) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) d.moved = true;
    track.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    const track = trackRef.current;
    if (!dragRef.current || !track) return;
    track.classList.remove("is-dragging");
    if (dragRef.current.moved) suppressClickRef.current = true;
    dragRef.current = null;
  };
  const onClickCapture = (e) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  return (
    <div className="wv-carousel">
      {/* Window wraps the track so the side arrows center on it (COBRAH:
          arrows flank the cards mid-height, progress hairline below). */}
      <div className="wv-carousel__window">
        <div
          className="wv-carousel__track"
          ref={trackRef}
          aria-label={label}
          onScroll={update}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
        >
          {children}
        </div>
        <button
          type="button"
          className="wv-carousel__btn wv-carousel__btn--prev"
          aria-label="Previous"
          disabled={pos.atStart}
          onClick={() => scrollByPage(-1)}
        >
          ←
        </button>
        <button
          type="button"
          className="wv-carousel__btn wv-carousel__btn--next"
          aria-label="Next"
          disabled={pos.atEnd}
          onClick={() => scrollByPage(1)}
        >
          →
        </button>
      </div>
      <div className="wv-carousel__nav">
        <div className="wv-carousel__progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${pos.progress})` }} />
        </div>
      </div>
    </div>
  );
}

/**
 * Public-facing fan site at /website-draft — COBRAH-style redesign.
 *
 * Hero (video + overlay wordmark + icon row)
 *   → Tour (centered · 2027 Live Set Tour Laylo notify CTA)
 *   → Merch (product over live-photo band)
 *   → EP slide (E/MOTION · debut EP · LISTEN NOW, live-show backdrop)
 *   → Music (title swirl — Spotify player on click)
 *   → Videos (ambient muted autoplay, clean frames)
 *   → Footer (subscribe → Vault, icons)
 */
export default function EmskiSiteV2() {
  const [listenOpen, setListenOpen] = useState(false);
  const [product, setProduct] = useState(null);
  const rootRef = useRef(null);
  const nameWrapRef = useRef(null);

  // Esc closes the listen overlay
  useEffect(() => {
    if (!listenOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setListenOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listenOpen]);

  // Hero parallax — wordmark recedes slower than the video as you scroll.
  useEffect(() => {
    const el = nameWrapRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = Math.min(window.scrollY, window.innerHeight);
        el.style.setProperty("--wv-parallax", `${y * 0.22}px`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll reveal (data attribute so React re-renders can't wipe it).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      root.querySelectorAll(".wv-reveal").forEach((el) => {
        el.dataset.revealed = "true";
      });
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = "true";
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    root.querySelectorAll(".wv-reveal").forEach((el) => {
      if (!el.dataset.revealed) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const spotifyUrl = SOCIAL_ICONS.find((s) => s.icon === "spotify")?.url;

  return (
    <div className="wv-root" ref={rootRef}>
      {/* ── Hero ─────────────────────────────────────────── */}
      <header className="wv-hero" id="top">
        <video
          className="wv-hero__video"
          src={HERO_VIDEO_V2}
          poster="/ninjatune/assets/website-home-page-poster.jpg"
          preload="auto"
          autoPlay
          muted
          loop
          playsInline
        />

        <IconRow className="wv-icons--hero" />

        {/* Wordmark blends the raw video through itself — glassy COBRAH treatment */}
        <div className="wv-hero__name-wrap" ref={nameWrapRef}>
          <img className="wv-hero__name" src={logo} alt="EMSKI" />
        </div>
      </header>

      {/* ── Tour ─────────────────────────────────────────── */}
      <section className="wv-section wv-tour" id="tour">
        <FadeImg className="wv-tour__bg" src={TOUR_BG} alt="" aria-hidden="true" />
        <div className="wv-tour__veil" aria-hidden="true" />
        <div className="wv-tour__content">
          <h2 className="wv-section__title wv-reveal">Tour</h2>

          <div className="wv-tour__notify wv-reveal">
            <span className="wv-tour__notify-text">2027 Live Set Tour, get notified</span>
            <a href="https://laylo.com/emski" target="_blank" rel="noopener noreferrer" className="wv-boxlink">
              Get notified
            </a>
          </div>
        </div>
      </section>

      {/* ── Merch ────────────────────────────────────────── */}
      <section className="wv-merch-band" id="merch">
        <picture className="wv-merch-band__wash">
          <source srcSet={MERCH_BG_WEBP} type="image/webp" />
          <FadeImg src={MERCH_BG} alt="" aria-hidden="true" />
        </picture>
        <div className="wv-merch-band__veil" />
        <div className="wv-merch-band__inner">
          <h2 className="wv-section__title wv-reveal">Merch</h2>
          <div className="wv-merch">
            {MERCH_ITEMS.map((m) => {
              const allOut =
                Array.isArray(m.sizes) &&
                m.sizes.length > 0 &&
                m.sizes.every((s) => typeof s !== "string" && s.soldOut);
              const soldOut = m.status === "sold-out" || allOut;
              const soon = m.status === "soon";
              // Some sizes ship on a reprint — surfaced on the card so it's
              // known before opening the product.
              const hasBackorder =
                Array.isArray(m.sizes) &&
                m.sizes.some((s) => typeof s !== "string" && s.backorder && !s.soldOut);
              return (
                <div className="wv-merch__item wv-reveal" key={m.name}>
                  <button
                    type="button"
                    className="wv-merch__card"
                    onClick={() => setProduct(m)}
                    aria-label={`View ${m.name}`}
                  >
                    <FadeImg src={m.image} alt={m.name} loading="lazy" />
                    {soldOut || soon || hasBackorder ? (
                      <span className="wv-merch__badge">
                        {soldOut
                          ? "Sold out"
                          : soon
                            ? "Coming soon"
                            : "Some sizes made to order"}
                      </span>
                    ) : null}
                  </button>
                  <div className="wv-merch__panel">
                    <p className="wv-merch__name">{m.name}</p>
                    {m.price ? <p className="wv-merch__price">{m.price}</p> : null}
                    {m.sizes?.length ? (
                      <p className="wv-merch__sizes">
                        {m.sizes
                          .map((s) => (typeof s === "string" ? s : s.size))
                          .join(" · ")}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      className={`wv-boxlink${soldOut ? " is-disabled" : ""}`}
                      onClick={() => setProduct(m)}
                      aria-disabled={soldOut || undefined}
                    >
                      {soldOut ? "Sold out" : soon ? "Get notified" : "Shop now"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {MERCH_STORE_URL ? (
            <div className="wv-merch__all wv-reveal">
              <a
                className="wv-boxlink"
                href={MERCH_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Shop all merch
              </a>
            </div>
          ) : null}
        </div>
      </section>

      {/* ── EP slide ─────────────────────────────────────── */}
      <section className="wv-ep">
        <FadeImg className="wv-ep__bg" src={FEATURED_EP.bg} alt="" aria-hidden="true" />
        <div className="wv-ep__veil" />
        <div className="wv-ep__content">
          <h2 className="wv-ep__title wv-reveal">{FEATURED_EP.title}</h2>
          <p className="wv-ep__tagline wv-reveal">{FEATURED_EP.tagline}</p>
          <button
            type="button"
            className="wv-boxlink wv-reveal"
            onClick={() => setListenOpen(true)}
          >
            {FEATURED_EP.cta}
          </button>
        </div>
      </section>

      {/* ── Music — title swirl, embed on click ─────────── */}
      <section className="wv-music-band" id="music">
        <div className="wv-music-band__veil" aria-hidden="true" />
        <div className="wv-music-band__inner">
          <h2 className="wv-section__title wv-reveal">Music</h2>
          <TitleSwirl tracks={DISCOGRAPHY} spotifyUrl={spotifyUrl} />
        </div>
      </section>

      {/* ── Music videos ─────────────────────────────────── */}
      <section className="wv-section" id="video">
        <h2 className="wv-section__title wv-reveal">VIDEOS</h2>
        <Carousel label="Music videos">
          {MUSIC_VIDEOS.map((v, i) => (
            <MusicVideoCard video={v} index={i} key={v.id} />
          ))}
        </Carousel>
      </section>

      {/* ── Listen overlay — link-tree platform chooser ──── */}
      {listenOpen ? (
        <div
          className="wv-listen"
          role="dialog"
          aria-modal="true"
          aria-label="Choose a streaming platform"
          onClick={(e) => {
            if (e.target === e.currentTarget) setListenOpen(false);
          }}
        >
          <button
            type="button"
            className="wv-listen__close"
            aria-label="Close"
            onClick={() => setListenOpen(false)}
          >
            ×
          </button>
          <p className="wv-listen__title">{FEATURED_EP.title}</p>
          <p className="wv-listen__sub">Choose your platform</p>
          <div className="wv-listen__links">
            {EP_LISTEN_LINKS.map((l) => (
              <a
                key={l.name}
                className="wv-boxlink"
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.name}
              </a>
            ))}
          </div>
        </div>
      ) : null}

      {/* ── Product overlay ──────────────────────────────── */}
      {product ? (
        <ProductOverlay item={product} onClose={() => setProduct(null)} />
      ) : null}

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="wv-footer">
        <div className="wv-footer__row">
          <a
            href={VAULT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="wv-footer__subscribe"
          >
            Subscribe
          </a>
          <IconRow className="wv-icons--footer" />
        </div>
        <div className="wv-footer__meta">
          <span>
            Booking &amp; press · <a href={`mailto:${BOOKING_EMAIL}`}>{CONTACT_EMAIL}</a>
          </span>
          <span>© {new Date().getFullYear()} EMSKI</span>
        </div>
      </footer>
    </div>
  );
}
