import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "./coverAutoScroll.js";
import logo from "../../assets/EMSKI-logo-white-rgb.png";
import {
  DISCOGRAPHY,
  VAULT_URL,
  HERO_VIDEO_V2,
  HERO_VIDEO_V2_MOBILE,
  HERO_VIDEO_V2_MOBILE_LANDSCAPE,
  HERO_POSTER_V2,
  HERO_POSTER_V2_WIDE,
  FEATURED_EP,
  MUSIC_VIDEOS,
  ytEmbed,
  TOUR_BG,
  MERCH_BG,
  MERCH_BG_WEBP,
  MERCH_ITEMS,
  MERCH_STORE_URL,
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
  const soldOut = item.status === "sold-out" || sizes.every((s) => s.soldOut);
  const soon = item.status === "soon";
  const canBuy = !soldOut && !soon && Boolean(item.checkoutUrl);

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
            <p className="wv-product__sizes">
              {sizes.map((s) => s.size).join(" · ")}
            </p>
          ) : null}

          <div className="wv-product__buy">
            <a
              className={`wv-boxlink${soldOut ? " is-disabled" : ""}`}
              href={canBuy ? item.checkoutUrl : item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {soldOut ? "Sold out" : soon ? "Get notified" : "Buy now"}
            </a>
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

/* ─── Cover carousel — Embla, titles on hover, player on click ── */
function useMedia(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const apply = () => setMatches(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [query]);
  return matches;
}

const RELEASE_KIND = {
  "e/MOTION": "EP",
  "Duck & Cover | Get Down": "EP",
};

function groupReleases(tracks) {
  const groups = [];
  const byName = new Map();
  for (const track of tracks) {
    let group = byName.get(track.release);
    if (!group) {
      const kind = RELEASE_KIND[track.release] || "Single";
      group = {
        key: track.release,
        title: track.release,
        year: track.year,
        cover: track.cover,
        kind,
        tracks: [],
      };
      byName.set(track.release, group);
      groups.push(group);
    }
    group.tracks.push(track);
  }
  return groups;
}

function groupMeta(group) {
  const count = group.tracks.length;
  if (count > 1) return `${group.kind} · ${count} songs · ${group.year}`;
  return `Single · ${group.year}`;
}

function NowPanel({ release, active, onPick, onClose, inline = false, dialogRef }) {
  const multi = release.tracks.length > 1;
  return (
    <div
      ref={dialogRef}
      className={`wv-now${inline ? " wv-now--inline" : ""}${multi ? " is-multi" : ""}`}
      role="dialog"
      aria-modal={inline ? undefined : "true"}
      aria-label={`Now playing ${release.title}`}
    >
      <button type="button" className="wv-now__close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <img className="wv-now__cover" src={release.cover} alt="" />
      <div className="wv-now__copy">
        <p className="wv-now__title">{release.title}</p>
        <p className="wv-now__meta">{groupMeta(release)}</p>
      </div>
      {multi ? (
        <div className="wv-now__tracks">
          {release.tracks.map((song) => (
            <button
              key={song.id}
              type="button"
              className={`wv-now__track${song.id === active?.id ? " is-on" : ""}`}
              aria-pressed={song.id === active?.id}
              onClick={() => onPick(song.id)}
            >
              <span>{song.title}</span>
              <span>{song.id === active?.id ? "Playing" : "Play"}</span>
            </button>
          ))}
        </div>
      ) : null}
      {active ? (
        <iframe
          key={active.id}
          className="wv-now__embed"
          title={`${active.title} on Spotify`}
          src={`https://open.spotify.com/embed/track/${active.id}?utm_source=generator&theme=0`}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      ) : null}
    </div>
  );
}

function CoverCarousel({ tracks, spotifyUrl, appleUrl }) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const coarse = useMedia("(hover: none), (pointer: coarse)");
  const canHover = useMedia("(hover: hover) and (pointer: fine)");
  const releases = useMemo(() => groupReleases(tracks), [tracks]);
  const [playing, setPlaying] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [listMode] = useState(false);
  const selectedRef = useRef(0);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const playingRef = useRef(false);
  const syncScrollRef = useRef(() => {});
  // Pixels per second. 45px/s is 0.75px per frame at 60Hz, and the same
  // distance per second at 120Hz.
  const autoScroll = useRef(
    AutoScroll({
      speed: 45,
      startDelay: 0,
      direction: "forward",
      playOnInit: false,
      stopOnInteraction: true,
      stopOnMouseEnter: false,
      stopOnFocusIn: false,
    })
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center", skipSnaps: false, dragFree: false },
    reduced ? [] : [autoScroll.current]
  );

  useEffect(() => {
    let cancel = false;
    releases.forEach((group) => {
      const img = new Image();
      img.decoding = "async";
      img.src = group.cover;
      img.decode?.().then(() => {
        if (cancel) return;
      }).catch(() => {});
    });
    return () => {
      cancel = true;
    };
  }, [releases]);

  useEffect(() => {
    if (!emblaApi) return;
    const mark = () => {
      const index = emblaApi.selectedScrollSnap();
      selectedRef.current = index;
      emblaApi.slideNodes().forEach((node, i) => {
        const on = i === index;
        node.classList.toggle("is-selected", on);
        const hit = node.querySelector(".wv-covers__hit");
        if (!hit) return;
        if (on) hit.setAttribute("aria-current", "true");
        else hit.removeAttribute("aria-current");
      });
    };
    emblaApi.on("select", mark);
    emblaApi.on("reInit", mark);
    mark();
    return () => {
      emblaApi.off("select", mark);
      emblaApi.off("reInit", mark);
    };
  }, [emblaApi]);

  useLayoutEffect(() => {
    if (!emblaApi) return;
    const index = selectedRef.current;
    emblaApi.slideNodes().forEach((node, i) => {
      node.classList.toggle("is-selected", i === index);
    });
  }, [emblaApi, playing, releases]);

  useEffect(() => {
    if (!emblaApi) return;
    const reinit = () => emblaApi.reInit();
    window.addEventListener("resize", reinit);
    return () => window.removeEventListener("resize", reinit);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const root = emblaApi.rootNode();
    let acc = 0;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return;
      if (Math.abs(e.deltaX) < 2) return;
      e.preventDefault();
      acc += e.deltaX;
      if (Math.abs(acc) < 50) return;
      emblaApi.plugins()?.autoScroll?.stop();
      if (acc > 0) emblaApi.scrollNext();
      else emblaApi.scrollPrev();
      acc = 0;
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || reduced) {
      syncScrollRef.current = () => {};
      return;
    }
    const plugin = () => emblaApi.plugins()?.autoScroll;
    const frame = emblaApi.rootNode().closest(".wv-covers__frame") || emblaApi.rootNode();
    const state = { hover: false, view: false };
    const sync = () => {
      const scroll = plugin();
      if (!scroll) return;
      const allow = state.view && !state.hover && !playingRef.current;
      if (allow) {
        if (!scroll.isPlaying()) scroll.play(0);
      } else if (scroll.isPlaying()) {
        scroll.stop();
      }
    };
    syncScrollRef.current = sync;
    const hoverOk = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onEnter = () => {
      state.hover = true;
      plugin()?.stop();
    };
    const onLeave = () => {
      state.hover = false;
      sync();
    };
    if (hoverOk) {
      frame.addEventListener("mouseenter", onEnter);
      frame.addEventListener("mouseleave", onLeave);
    }
    const onVisibility = () => {
      if (document.hidden) plugin()?.stop();
      else sync();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onSettle = () => sync();
    emblaApi.on("settle", onSettle);
    // reInit rebuilds the plugin with playOnInit off, so start the drift again.
    emblaApi.on("reInit", sync);
    const io = new IntersectionObserver(
      ([entry]) => {
        state.view = entry.isIntersecting;
        sync();
      },
      { threshold: 0.25 }
    );
    io.observe(frame);
    return () => {
      frame.removeEventListener("mouseenter", onEnter);
      frame.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      emblaApi.off("settle", onSettle);
      emblaApi.off("reInit", sync);
      io.disconnect();
      plugin()?.stop();
      syncScrollRef.current = () => {};
    };
  }, [emblaApi, reduced]);

  useEffect(() => {
    playingRef.current = !!playing;
    syncScrollRef.current();
  }, [playing]);

  const go = (dir) => {
    if (!emblaApi) return;
    emblaApi.plugins()?.autoScroll?.stop();
    if (dir > 0) emblaApi.scrollNext();
    else emblaApi.scrollPrev();
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };
  const openRelease = (group, index) => {
    if (coarse && index !== selectedRef.current) {
      emblaApi?.plugins()?.autoScroll?.stop();
      emblaApi?.scrollTo(index);
      return;
    }
    playingRef.current = true;
    emblaApi?.plugins()?.autoScroll?.stop();
    openerRef.current = document.activeElement;
    setPlaying(group);
    setActiveId(group.tracks.length === 1 ? group.tracks[0].id : null);
  };
  const openSong = (track) => {
    const group = releases.find((item) => item.tracks.some((song) => song.id === track.id));
    setPlaying(group || { ...groupReleases([track])[0] });
    setActiveId(track.id);
  };
  const closePlayer = () => {
    playingRef.current = false;
    setPlaying(null);
    setActiveId(null);
  };
  const activeTrack = playing?.tracks.find((song) => song.id === activeId) || null;

  useEffect(() => {
    if (!playing || listMode) return;
    const root = dialogRef.current;
    if (!root) return;
    const previous = openerRef.current;
    const items = () =>
      [...root.querySelectorAll("button, iframe")].filter((el) => !el.hasAttribute("disabled"));
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePlayer();
        return;
      }
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    items()[0]?.focus();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [playing, listMode, activeId]);

  return (
    <div className={`wv-covers${listMode ? " is-list" : ""}${reduced ? " is-still" : ""}${canHover ? " is-pointer" : ""}`}>
      {listMode ? (
        <ul className="wv-songlist">
          {tracks.map((track) => (
            <li key={track.id}>
              <button
                type="button"
                className="wv-songlist__row"
                onClick={() => openSong(track)}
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
      ) : (
        <div className="wv-covers__frame" onKeyDown={onKey}>
          <div className="wv-covers__viewport" ref={emblaRef} aria-roledescription="carousel" aria-label="EMSKI releases">
            <div className="wv-covers__row">
              {releases.map((group, index) => (
                <div className="wv-covers__slide" key={group.key}>
                  <div className="wv-covers__fit">
                  <button
                    type="button"
                    className="wv-covers__hit"
                    aria-label={`Play ${group.title}`}
                    aria-roledescription="slide"
                    onClick={() => openRelease(group, index)}
                  >
                    <img
                      src={group.cover}
                      alt=""
                      width="640"
                      height="640"
                      decoding="async"
                      loading="eager"
                      fetchPriority={index < 4 ? "high" : "low"}
                    />
                    <span className="wv-covers__shade">
                      <span className="wv-covers__play" aria-hidden="true" />
                      <span className="wv-covers__copy">
                        <span className="wv-covers__name">{group.title}</span>
                        <span className="wv-covers__meta">{groupMeta(group)}</span>
                      </span>
                    </span>
                  </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button type="button" className="wv-covers__arrow wv-covers__arrow--prev" aria-label="Previous release" onClick={() => go(-1)}>
            ←
          </button>
          <button type="button" className="wv-covers__arrow wv-covers__arrow--next" aria-label="Next release" onClick={() => go(1)}>
            →
          </button>
        </div>
      )}
      {playing && !listMode
        ? createPortal(
            <div
              className="wv-now-scrim"
              onClick={(e) => {
                if (e.target === e.currentTarget) closePlayer();
              }}
            >
              <NowPanel
                release={playing}
                active={activeTrack}
                onPick={setActiveId}
                onClose={closePlayer}
                dialogRef={dialogRef}
              />
            </div>,
            document.body
          )
        : null}

      {listMode && playing ? (
        <NowPanel
          release={playing}
          active={activeTrack}
          onPick={setActiveId}
          onClose={closePlayer}
          inline
        />
      ) : null}

      <div className="wv-covers__bar">
        <a href={spotifyUrl} target="_blank" rel="noopener noreferrer" className="wv-boxlink wv-boxlink--sm wv-covers__listen" aria-label="EMSKI on Spotify">
          <SocialIcon icon="spotify" />
          Spotify
        </a>
        <a href={appleUrl} target="_blank" rel="noopener noreferrer" className="wv-boxlink wv-boxlink--sm wv-covers__listen" aria-label="EMSKI on Apple Music">
          <SocialIcon icon="apple" />
          Apple Music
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
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef(null);
  const [near, setNear] = useState(false);
  // The tap can land before the player is ready. Remember the choice so
  // onReady does not mute the video again after the visitor asked for sound.
  const wantSoundRef = useRef(false);

  const liveIframe = () => frameRef.current?.querySelector("iframe") || iframeRef.current;

  const postPlayer = (func, args = []) => {
    const frame = liveIframe();
    try {
      frame?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "https://www.youtube-nocookie.com"
      );
    } catch {
      /* iframe not ready */
    }
  };

  const applySound = (player, soundOn) => {
    try {
      if (soundOn) {
        player?.unMute?.();
        player?.setVolume?.(100);
        player?.playVideo?.();
      } else {
        player?.mute?.();
      }
    } catch {
      /* player not ready — postMessage below still reaches the iframe */
    }
    if (soundOn) {
      postPlayer("unMute");
      postPlayer("setVolume", [100]);
      postPlayer("playVideo");
    } else {
      postPlayer("mute");
    }
  };

  useEffect(() => {
    const el = frameRef.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "240px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // YouTube force-enables captions on muted autoplay and ignores
  // cc_load_policy for that. Attach the official IFrame API to each embed
  // and unload the caption modules on ready and whenever playback starts.
  useEffect(() => {
    if (!near) return;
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
          onReady: (e) => {
            kill(e.target);
            playerRef.current = e.target;
            try {
              if (wantSoundRef.current) {
                e.target.unMute();
                e.target.setVolume(100);
              } else {
                e.target.mute();
              }
              e.target.playVideo();
            } catch {
              /* autoplay can wait for a tap */
            }
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) {
              kill(e.target);
              setPlaying(true);
            }
          },
        },
      });
      playerRef.current = player;
    });
    return () => {
      cancelled = true;
      if (playerRef.current === player) playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        /* already gone */
      }
    };
  }, [near]);

  return (
    <div
      className="wv-carousel__item wv-mv wv-reveal"
      style={{ "--wv-delay": `${index * 120}ms` }}
    >
      <div className="wv-mv__frame" ref={frameRef}>
        {near ? (
          <iframe
            ref={iframeRef}
            src={ytEmbed(video.id)}
            title={`${video.title} — music video`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : null}
        <img
          className={`wv-mv__poster${playing ? " is-hidden" : ""}`}
          src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
          alt=""
        />
        <button
          type="button"
          className="wv-mv__shield"
          aria-label={muted ? `Enable sound for ${video.title}` : `Mute ${video.title}`}
          onClick={() => {
            const soundOn = muted;
            wantSoundRef.current = soundOn;
            applySound(playerRef.current, soundOn);
            setMuted(!soundOn);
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
  const [caption, setCaption] = useState("");

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const x = track.scrollLeft;
    const items = [...track.querySelectorAll(".wv-carousel__item")];
    const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
    let active = 0;
    let best = Infinity;
    items.forEach((item, i) => {
      const rect = item.getBoundingClientRect();
      const dist = Math.abs(rect.left + rect.width / 2 - mid);
      if (dist < best) {
        best = dist;
        active = i;
      }
    });
    const title = items[active]?.querySelector(".wv-mv__title")?.textContent ?? "";
    setCaption((prev) => (prev === title ? prev : title));
    setPos({
      atStart: x <= 4,
      atEnd: x >= max - 4,
      progress: max > 0 ? Math.min(1, Math.max(0, x / max)) : 1,
    });
  }, []);

  useLayoutEffect(() => {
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
    // Do not capture the pointer or mark the track as dragging yet.
    // Capture retargets pointerup to the track, and .is-dragging sets
    // pointer-events: none on the sound button, so a still click never
    // reaches "Tap for sound".
    dragRef.current = {
      startX: e.clientX,
      startLeft: track.scrollLeft,
      moved: false,
      pointerId: e.pointerId,
    };
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    const track = trackRef.current;
    if (!d || !track) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      track.classList.add("is-dragging");
      try {
        track.setPointerCapture(d.pointerId);
      } catch {
        /* pointer already released */
      }
    }
    if (d.moved) track.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    const track = trackRef.current;
    const d = dragRef.current;
    if (!d || !track) return;
    track.classList.remove("is-dragging");
    if (d.moved) {
      suppressClickRef.current = true;
      try {
        if (track.hasPointerCapture?.(d.pointerId)) track.releasePointerCapture(d.pointerId);
      } catch {
        /* already released */
      }
    }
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
        {/* Static wrapper so desktop arrows still anchor to the window.
            On small screens this row is prev, the current title, next. */}
        <div className="wv-carousel__arrows">
          <button
            type="button"
            className="wv-carousel__btn wv-carousel__btn--prev"
            aria-label="Previous"
            disabled={pos.atStart}
            onClick={() => scrollByPage(-1)}
          >
            ←
          </button>
          <p className="wv-carousel__caption">{caption}</p>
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
 *   → Music (cover carousel — Spotify player on click)
 *   → Videos (ambient muted autoplay, clean frames)
 *   → Footer (subscribe → Vault, icons)
 */
function HeroCue() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("top");
      const limit = (hero ? hero.offsetHeight : window.innerHeight) * 0.72;
      setHidden(window.scrollY > limit);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`wv-hero__cue${hidden ? " is-hidden" : ""}`}
      aria-label="Scroll to next section"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : 0}
      onClick={() => {
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("tour")?.scrollIntoView({
          behavior: reduce ? "auto" : "smooth",
          block: "start",
        });
      }}
    >
      <svg viewBox="0 0 26 26" aria-hidden="true" focusable="false">
        <polyline
          points="4.5,9 13,17.5 21.5,9"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function readHeroAssets() {
  if (typeof window === "undefined") {
    return { src: HERO_VIDEO_V2, poster: HERO_POSTER_V2_WIDE, key: "desktop" };
  }
  // Portrait phones keep the tall crop. A phone in landscape is often wider
  // than 768px, so the old breakpoint handed it the 24 MiB 1080p master.
  if (window.matchMedia("(max-width: 768px)").matches) {
    return { src: HERO_VIDEO_V2_MOBILE, poster: HERO_POSTER_V2, key: "mobile" };
  }
  if (
    window.matchMedia(
      "(pointer: coarse) and (orientation: landscape) and (max-height: 500px)"
    ).matches
  ) {
    return {
      src: HERO_VIDEO_V2_MOBILE_LANDSCAPE,
      poster: HERO_POSTER_V2_WIDE,
      key: "mobile-landscape",
    };
  }
  return { src: HERO_VIDEO_V2, poster: HERO_POSTER_V2_WIDE, key: "desktop" };
}

function useHeroAssets() {
  const [assets, setAssets] = useState(readHeroAssets);
  useEffect(() => {
    const update = () => setAssets(readHeroAssets());
    update();
    const queries = [
      "(max-width: 768px)",
      "(pointer: coarse)",
      "(orientation: landscape)",
      "(max-height: 500px)",
    ].map((query) => window.matchMedia(query));
    queries.forEach((mq) => mq.addEventListener("change", update));
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      queries.forEach((mq) => mq.removeEventListener("change", update));
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);
  return assets;
}

// React sets the muted property but not the muted content attribute.
// iOS Safari's autoplay check looks at the attribute, and Low Power Mode
// still blocks playback until a tap — both need an imperative kick.
function armHeroVideo(video) {
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.setAttribute("autoplay", "");
}

function HeroFilm() {
  const { src, poster, key } = useHeroAssets();
  const videoRef = useRef(null);
  const [blocked, setBlocked] = useState(false);
  const [activeSrc, setActiveSrc] = useState(src);
  if (src !== activeSrc) {
    setActiveSrc(src);
    setBlocked(false);
  }

  useLayoutEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    armHeroVideo(video);
    if (video.getAttribute("src") !== src) {
      video.setAttribute("src", src);
      video.load();
    }
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    let hasPlayed = false;

    const tryPlay = () => {
      if (cancelled || document.hidden) return;
      armHeroVideo(video);
      if (!video.paused && !video.ended) return;
      const pending = video.play();
      if (pending && typeof pending.catch === "function") {
        pending.catch((err) => {
          // StrictMode remounts abort the first play(); that is not a block.
          if (cancelled || err?.name === "AbortError") return;
          setBlocked(true);
        });
      }
    };

    const onPlaying = () => {
      hasPlayed = true;
      if (!cancelled) setBlocked(false);
    };
    const onEnded = () => {
      try {
        video.currentTime = 0;
      } catch {
        /* seek can fail before metadata */
      }
      tryPlay();
    };
    const onPause = () => {
      // Safari can pause a hero that already started. Don't loop play()
      // attempts when autoplay was blocked from the first frame.
      // Resume on the next turn: some browsers ignore play() inside pause.
      if (hasPlayed && !document.hidden) {
        window.setTimeout(tryPlay, 0);
      }
    };
    const onVisible = () => {
      if (!document.hidden) tryPlay();
    };

    video.addEventListener("playing", onPlaying);
    video.addEventListener("loadeddata", tryPlay);
    video.addEventListener("canplay", tryPlay);
    video.addEventListener("ended", onEnded);
    video.addEventListener("pause", onPause);
    video.addEventListener("stalled", tryPlay);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", tryPlay);
    window.addEventListener("touchstart", tryPlay, { passive: true });
    window.addEventListener("click", tryPlay);

    tryPlay();
    return () => {
      cancelled = true;
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("loadeddata", tryPlay);
      video.removeEventListener("canplay", tryPlay);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("stalled", tryPlay);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", tryPlay);
      window.removeEventListener("touchstart", tryPlay);
      window.removeEventListener("click", tryPlay);
    };
  }, [src]);

  return (
    <>
      <img
        className={`wv-hero__poster${blocked ? " is-visible" : ""}`}
        src={poster}
        alt=""
      />
      <video
        ref={videoRef}
        className={`wv-hero__video${blocked ? " is-blocked" : ""}`}
        poster={poster}
        src={src}
        preload="auto"
        autoPlay
        muted
        loop
        playsInline
        key={key}
      />
    </>
  );
}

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
  const appleUrl = SOCIAL_ICONS.find((s) => s.icon === "apple")?.url;

  return (
    <div className="wv-root" ref={rootRef}>
      {/* ── Hero ─────────────────────────────────────────── */}
      <header className="wv-hero" id="top">
        <HeroFilm />

        <IconRow className="wv-icons--hero" />

        {/* Wordmark blends the raw video through itself — glassy COBRAH treatment */}
        <div className="wv-hero__name-wrap" ref={nameWrapRef}>
          <img className="wv-hero__name" src={logo} alt="EMSKI" />
        </div>
        <HeroCue />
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
                    {soldOut || soon || !m.checkoutUrl ? (
                      <button
                        type="button"
                        className={`wv-boxlink${soldOut ? " is-disabled" : ""}`}
                        onClick={() => setProduct(m)}
                        aria-disabled={soldOut || undefined}
                      >
                        {soldOut ? "Sold out" : "Get notified"}
                      </button>
                    ) : (
                      <a
                        className="wv-boxlink"
                        href={m.checkoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Shop now
                      </a>
                    )}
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

      {/* ── Music — cover carousel, embed on click ────── */}
      <section className="wv-music-band" id="music">
        <div className="wv-music-band__veil" aria-hidden="true" />
        <div className="wv-music-band__inner">
          <h2 className="wv-section__title wv-reveal">Music</h2>
          <CoverCarousel tracks={DISCOGRAPHY} spotifyUrl={spotifyUrl} appleUrl={appleUrl} />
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
