/**
 * Public-facing site content (fan-facing, lives at /website-draft).
 *
 * Isolated from src/data/content.js — that module is industry/EPK-facing.
 */

import {
  SOCIALS as EPK_SOCIALS,
  YOUTUBE_EMBED_URL,
  HERO_VIDEO_R2,
} from "../../data/content.js";

/* ─── Tour ────────────────────────────────────────────────────────────────
 * Single flat list. Each show uses an ISO date string (YYYY-MM-DD).
 * The render layer auto-splits upcoming vs. past based on today's date,
 * so this list never needs pruning.
 * ──────────────────────────────────────────────────────────────────────── */
export const SHOWS = [
  {
    date: "2026-04-17",
    venue: "Larimer Lounge",
    city: "Denver, CO",
  },
  {
    date: "2026-05-29",
    venue: "Deep Ellum Art Co.",
    city: "Dallas, TX",
    tickets:
      "https://app.opendate.io/e/emski-presents-the_effect-live-audio-visual-set-may-29-2026-691944",
  },
  {
    date: "2026-06-04",
    venue: "1902 Nightclub",
    city: "San Antonio, TX",
    tickets: "https://posh.vip/e/emski-presents-theeffect-a-live-audiovisual-set",
  },
  {
    date: "2026-06-11",
    venue: "ACL3TEN",
    city: "Austin, TX",
    tickets: "https://www.axs.com/events/1423299/emski-tickets?skin=3ten",
  },
  {
    date: "2026-06-20",
    venue: "La Bandida Vivo Bar",
    city: "McAllen, TX",
    tickets:
      "https://www.eventbrite.com/e/emski-presents-the-effect-tour-live-audio-visual-set-tickets-1988201257482?aff=oddtdtcreator",
  },
];

// Date helpers — keep today's shows in "upcoming" until end of day.
const showDate = (iso) => new Date(iso + "T23:59:59");
const todayStart = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export function splitShows(shows = SHOWS, now = todayStart()) {
  const upcoming = [];
  const past = [];
  for (const s of shows) (showDate(s.date) >= now ? upcoming : past).push(s);
  upcoming.sort((a, b) => showDate(a.date) - showDate(b.date));
  past.sort((a, b) => showDate(b.date) - showDate(a.date));
  return { upcoming, past };
}

export function formatShowDate(iso) {
  // "2026-05-29" → "MAY 29"
  const d = new Date(iso + "T12:00:00");
  return d
    .toLocaleString("en-US", { month: "short", day: "numeric" })
    .toUpperCase();
}

export function formatShowYear(iso) {
  return new Date(iso + "T12:00:00").getFullYear().toString();
}

/* ─── Music — released tracks ─────────────────────────────────────────────
 * At runtime, the site fetches the latest releases from /api/releases
 * (Spotify Web API). The list below is the static fallback used when that
 * call fails (or during local dev without env vars).
 *
 * Shape matches the function's response so the UI doesn't care which source it got.
 * ──────────────────────────────────────────────────────────────────────── */
const SPOTIFY_ARTIST_URL =
  "https://open.spotify.com/artist/3UqDUfl2fG8ygrFRlgHVZK";
const art = (path) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/600x600bb.jpg`;
const sp = (albumId) => `https://open.spotify.com/album/${albumId}`;

export const RELEASES = [
  { id: "fallback-1", title: "For You",      label: "The_Effect", releaseDate: "2026-07-16", cover: art("Music221/v4/dc/25/06/dc2506cb-5aa7-9a75-40a9-233b154730ff/612891035759.jpg"), spotifyUrl: sp("05Ekt5D8yBzFfR9zGrSgVH") },
  { id: "fallback-2", title: "Wait For Me",  label: "The_Effect", releaseDate: "2026-06-04", cover: art("Music221/v4/92/e9/01/92e9017a-7cb1-7ded-6724-c79aec4461ce/612891034462.jpg"), spotifyUrl: sp("2ysj0TVBSCQcxMsbIvlmta") },
  { id: "fallback-3", title: "Relief",       label: "The_Effect", releaseDate: "2026-04-30", cover: art("Music211/v4/a9/47/96/a94796a8-c777-eaea-3e4e-b6ea4693bdcc/663918956571.jpg"), spotifyUrl: sp("3UBxLCQ1zaNGCB2c9C9Yj0") },
  { id: "fallback-4", title: "Reality",      label: "The_Effect", releaseDate: "2026-03-27", cover: art("Music211/v4/d2/92/fc/d292fc74-ba0f-29ef-5ba9-64c2c0255851/663918918524.jpg"), spotifyUrl: sp("6VJSVtx6HhLxPZtBhlT8cV") },
  { id: "fallback-5", title: "DRIP",         label: "The_Effect", releaseDate: "2025-10-15", cover: art("Music211/v4/45/ac/8b/45ac8b03-91b1-c285-aca4-014da1c76db3/663918545966.jpg"), spotifyUrl: sp("42kf3I3ZIyNRdWk4L60OlV") },
  { id: "fallback-6", title: "Body on Mine", label: "HEXAGON",    releaseDate: "2025-09-12", cover: art("Music221/v4/55/c9/66/55c96622-38a9-6ddb-b2df-7fd35bfa27b4/8721416287664.png"), spotifyUrl: sp("1YpryApD3iqq7PCWfffkJm") },
  { id: "fallback-7", title: "Pyro (feat. Emski)", label: "Feed Me", releaseDate: "2025-08-15", cover: art("Music221/v4/35/88/cf/3588cf7d-8576-7585-dd26-bc2debd009bd/5055199579306.png"), spotifyUrl: sp("342mmDGOIUhV5NQOIUTC3b") },
  { id: "fallback-8", title: "SWEAT",        label: "mau5trap",   releaseDate: "2025-04-25", cover: art("Music221/v4/46/4f/c6/464fc66c-247c-9682-e5e4-8abcad5adfc7/663918167199.jpg"), spotifyUrl: sp("2EzhFRr2MsmRsBPeeWR655") },
];

/* ─── Discography — /website-draft Music, newest first ───────────────────
 * One entry per song. Tracks that share a `release` name become one carousel
 * card (e/MOTION, Duck & Cover | Get Down). `id` is the Spotify track id.
 * Cover art comes from Spotify oEmbed. Add a song by appending a row.
 * ──────────────────────────────────────────────────────────────────────── */
const cover640 = (url) => url.replace("ab67616d00001e02", "ab67616d0000b273");

export const DISCOGRAPHY = [
  { id: "3V5BEPY0bRYA1dhRpfmZqq", title: "e/_00", release: "e/MOTION", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0269d101b585b68f3ac0d15c60") },
  { id: "0QBqz3rbUS6nJvMd4ajr8z", title: "Wait For Me", release: "e/MOTION", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0269d101b585b68f3ac0d15c60") },
  { id: "54aFODaDl0oThJFbZQeJwn", title: "Calm Down", release: "e/MOTION", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0269d101b585b68f3ac0d15c60") },
  { id: "6grKIt0p4bBnduYJfQUriQ", title: "For You", release: "e/MOTION", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0269d101b585b68f3ac0d15c60") },
  { id: "2m1Ipxt9SPz6hP4oL9aA6T", title: "Hold Me Up", release: "e/MOTION", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0269d101b585b68f3ac0d15c60") },
  { id: "2aoxPNEjbIMcRqR2B0JlMj", title: "Never Let Go", release: "e/MOTION", year: "2026", cover: cover640("https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0269d101b585b68f3ac0d15c60") },
  { id: "5VXcpMFZAdBMaYTgvLLRrO", title: "Relief", release: "Relief", year: "2026", cover: cover640("https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02fd6ac8b2a64b673ff29dbf85") },
  { id: "3blTpMeg5rN4AXZfZUvEA4", title: "Reality", release: "Reality", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02b2a3e7b5e94b46f4834ab3fd") },
  { id: "0UY5iCKWaFdm1sH6kv9JKd", title: "Duck & Cover", release: "Duck & Cover | Get Down", year: "2026", cover: cover640("https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02c4b3a6d563b50d2c0489edbe") },
  { id: "5My0ZBlxJ5hgqdeMXTVcM2", title: "Get Down", release: "Duck & Cover | Get Down", year: "2026", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02c4b3a6d563b50d2c0489edbe") },
  { id: "62wK4KeQvoDDdo813pZCZF", title: "DRIP", release: "DRIP", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0252e16c1ac4c40595497fca8f") },
  { id: "0Aaj3xrVncL3Bu0MKGoxKh", title: "Roth (feat. EMSKI)", release: "Roth (feat. EMSKI)", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02917a0065b4e9a67ec50b3fb9") },
  { id: "2lsHvYMw4lqSjWCwJhuuKE", title: "Body On Mine", release: "Body On Mine", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02d364d2942011f9f7bd607402") },
  { id: "5jN9CZatmP4sQWBk6sYU3B", title: "Pyro", release: "Pyro", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0267fdfb05d0e8494ba9a5c778") },
  { id: "4W2mMZrIdCu8wmHB9Eq2ER", title: "Bad Intentions", release: "Bad Intentions", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02cf3400024f62d597aac36f30") },
  { id: "1VZqLJsdtzBP9qlrRFSnA0", title: "Heal (Tech Panda & Kenzani Remix)", release: "Heal (Tech Panda & Kenzani Remix)", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e025863f71500831cbcbbe10e00") },
  { id: "2tP7W4KskPeCX38I5S9Jhx", title: "SWEAT", release: "SWEAT", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e029cfdcd85005a2892c7b2dcf5") },
  { id: "2k4qRPGx4efmwB5sS4gfI0", title: "Heal", release: "Heal", year: "2025", cover: cover640("https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e027f44093b2c6f2650ed3771e7") },
];

// Streaming destinations (Listen-on links beneath the grid)
export const STREAMING_LINKS = [
  {
    name: "Spotify",
    url: "https://open.spotify.com/artist/3UqDUfl2fG8ygrFRlgHVZK?si=mIf5D4rVSuu15HD6MvMpfQ",
  },
  { name: "Apple Music", url: "https://music.apple.com/us/artist/emski/1658955209" },
  { name: "SoundCloud", url: "https://soundcloud.com/emskiiiiiiiiiii" },
];

/* ─── Vault (newsletter) ─────────────────────────────────────────────── */
export const VAULT_URL = "https://emski.vault.fm/";
export const VAULT_OFFERS = [
  "New music first",
  "Early ticket access",
  "Behind-the-scenes drops",
];

/* ─── Videos ─────────────────────────────────────────────────────────── */
export const VIDEOS = [
  {
    title: "THE_EFFECT — LIVE",
    embedUrl: YOUTUBE_EMBED_URL,
  },
];

/* ─── Hero ───────────────────────────────────────────────────────────── */
export const HERO_VIDEO = HERO_VIDEO_R2;
/* ═══ V2 (COBRAH-style redesign) content ═══════════════════════════
 * Everything below powers EmskiSiteV2. Edit freely — all links/copy in one place.
 * ══════════════════════════════════════════════════════════════ */

// Hero background video — Emma's website-home-page.mov, 1920x1080 H.264, muted loop.
// Previous hero: "/ninjatune/assets/hq-production.mp4".
export const HERO_VIDEO_V2 = "/ninjatune/assets/website-home-page.mp4";
export const HERO_VIDEO_V2_MOBILE = "/ninjatune/assets/website-home-page-mobile.mp4";
// 720p landscape encode for phones held sideways. The 24 MiB 1080p master
// stalls on cellular, and a phone in landscape is often wider than 768px.
export const HERO_VIDEO_V2_MOBILE_LANDSCAPE =
  "/ninjatune/assets/website-home-page-mobile-landscape.mp4";
// Portrait first frame of the phone crop. Desktop keeps the wide poster so the
// landscape hero doesn't flash a tall frame before the 1080p video starts.
export const HERO_POSTER_V2 = "/ninjatune/assets/website-home-page-poster.webp";
export const HERO_POSTER_V2_WIDE = "/ninjatune/assets/website-home-page-poster-wide.webp";

// Main EP slide — "Listen now" opens the in-page platform chooser below.
// `bg` is Emma against the blue tiled wall; `cover` kept for future EP art.
export const FEATURED_EP = {
  title: "E/MOTION",
  tagline: "Debut EP out now",
  cta: "Listen now",
  bg: "/photos/emotion-ep-bg.jpg",
  url: "https://open.spotify.com/artist/3UqDUfl2fG8ygrFRlgHVZK",
};

// Platform chooser for the EP CTA (link-tree style overlay).
export const EP_LISTEN_LINKS = [
  ...STREAMING_LINKS,
  { name: "YouTube", url: "https://www.youtube.com/@emskimusic333" },
];

// Music videos — embedded YouTube players (autoplay muted, unmute via controls).
// cc_load_policy=3 keeps captions off by default (YouTube force-enables them on
// muted autoplay otherwise); iv_load_policy=3 hides annotation overlays.
// controls=0: no YouTube chrome at all — the on-page shield toggles sound.
// origin is required for the IFrame API to accept unMute/playVideo commands.
export function ytEmbed(id) {
  const origin =
    typeof window !== "undefined" ? `&origin=${encodeURIComponent(window.location.origin)}` : "";
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&modestbranding=1&playsinline=1&cc_load_policy=3&iv_load_policy=3&enablejsapi=1${origin}`;
}

export const MUSIC_VIDEOS = [
  { title: "Wait For Me", id: "I-bVDnsQJIs" },
  { title: "DRIP", id: "T4FQgsZhEY8" },
  { title: "The_effect: Live A/V Set", id: "Z7tTQKy81CM" },
  { title: "Psycho", id: "rZBWLj2rZsQ" },
];

// Music section — one live-photo backdrop behind all release slides (COBRAH).
// Brightened in CSS so the overlay-blend titles still read glassy.
export const MUSIC_BG = "/photos/live-1.jpg";

// Tour section backdrop — wide room shot, same treatment as the merch band.
export const TOUR_BG = "/photos/live-5.jpg";

// Merch band — darkened, slightly blurred e/MOTION art. The shirt stays the focus.
export const MERCH_BG = "/photos/bands/merch-bg-emotion-art.jpg";
export const MERCH_BG_WEBP = "/photos/bands/merch-bg-emotion-art.webp";

/* ─── Merch ───────────────────────────────────────────────────────────────
 * Store-agnostic: each item just needs a `url` pointing at its product page.
 * When the Square Online store is live, set MERCH_STORE_URL and swap each
 * item's `url` for its Square product link — nothing else has to change.
 *
 * Per item:
 *   name        — product title
 *   image       — card thumbnail
 *   views       — [{label, src}] for the front/back toggle in the overlay
 *   price       — display string, e.g. "$35"; omit while unannounced
 *   sizes       — ["S","M","L","XL"] or [{size, soldOut, backorder}] per size.
 *                 backorder = out of stock but still sellable on a longer
 *                 lead time; soldOut = not sellable at all.
 *   status      — "available" | "soon" | "sold-out" (drives badge + CTA)
 *   checkoutUrl — Square payment link (https://square.link/u/XXXX). When set
 *                 and status is "available", the CTA becomes real checkout.
 *   url         — fallback link (Vault signup) while there's no checkout
 *
 * IMPORTANT — Square payment links do NOT reliably enforce inventory
 * (Square's own dev forum confirms; merchants report overselling races).
 * So stock is guarded HERE: mark a size soldOut as it runs out, and flip
 * `status` to "sold-out" when the run is gone. Treat this file as the
 * source of truth for what's buyable, not the Square dashboard.
 * ──────────────────────────────────────────────────────────────────────── */

// Shown when a customer picks a backordered size. EDIT THIS to the real
// lead time before launch — it's a promise to the customer, and right now
// it deliberately avoids naming a number we haven't confirmed with the printer.
export const BACKORDER_NOTE =
  "Out of the current run — this size is reprinted to order and ships later than in-stock sizes. We'll email you a ship date after checkout.";

// Set this once the Square store exists — powers the "Shop all" link.
export const MERCH_STORE_URL = "";

export const MERCH_ITEMS = [
  {
    id: "emotion-ep-shirt",
    name: "e/MOTION BOX TEE",
    // On-model front and back in one 1122×1402 (4:5) frame. Single view —
    // the photo already shows both sides, so there is no front/back toggle.
    image: "/photos/merch/emotion-ep-shirt.jpg",
    views: [
      { label: "Front and back", src: "/photos/merch/emotion-ep-shirt.jpg" },
    ],
    price: "$45",
    // Stock counts were set Dec 3, 2026 and match Square. No size is on
    // backorder. Square does not hard-enforce stock on payment links, so
    // these counts are the guard — flip `soldOut` as a size runs out.
    sizes: [
      { size: "S", stock: 20 },
      { size: "M", stock: 25 },
      { size: "L", stock: 22 },
      { size: "XL", stock: 31 },
      { size: "2XL", stock: 9 },
    ],
    status: "available",
    // Square payment link (item "e/MOTION BOX TEE", all 5 size variations).
    // Square does NOT hard-enforce stock on payment links — the counts above
    // are the guard. Keep them current.
    checkoutUrl: "https://square.link/u/GbX8Ntbd",
    url: VAULT_URL,
    tagline: "Numb isn't neutral",
    details: [
      "Shaka Wear 6.5oz retro garment dye, Shadow",
      "Oversized fit, 3-colour screen print",
      "Front print 16\" × 16.5\"",
      "Back print 11.6\" × 17\"",
      "Screen printed in Austin, TX",
    ],
  },
];

// Icon row at the top of the hero + footer (order matters).
export const SOCIAL_ICONS = [
  { icon: "instagram", label: "Instagram", url: "https://instagram.com/emskimusic" },
  { icon: "tiktok", label: "TikTok", url: "https://tiktok.com/@emskimusic" },
  { icon: "youtube", label: "YouTube", url: "https://www.youtube.com/@emskimusic333" },
  {
    icon: "spotify",
    label: "Spotify",
    url: "https://open.spotify.com/artist/3UqDUfl2fG8ygrFRlgHVZK?si=mIf5D4rVSuu15HD6MvMpfQ",
  },
  {
    icon: "apple",
    label: "Apple Music",
    url: "https://music.apple.com/us/artist/emski/1658955209",
  },
  { icon: "soundcloud", label: "SoundCloud", url: "https://soundcloud.com/emskiiiiiiiiiii" },
  { icon: "mail", label: "Contact", url: "mailto:contact@emskimusic.com" },
];
/* ─── Footer / contact ───────────────────────────────────────────────── */
export const SOCIALS = [
  ...EPK_SOCIALS,
  { name: "SoundCloud", url: "https://soundcloud.com/emskiiiiiiiiiii" },
  { name: "Vault", url: VAULT_URL },
];

export const CONTACT_EMAIL = "contact@emskimusic.com";
export const BOOKING_EMAIL = "contact@emskimusic.com";

/* ─── Nav ────────────────────────────────────────────────────────────── */
export const NAV = [
  { label: "Tour", href: "#tour" },
  { label: "Music", href: "#music" },
  { label: "Vault", href: "#vault" },
  { label: "Merch", href: "#merch" },
];
