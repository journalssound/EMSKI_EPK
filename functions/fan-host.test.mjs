import assert from "node:assert/strict";
import { fanDecision } from "./_middleware.js";

const cases = [
  ["https://www.emskimusic.com/blackout?x=1", 301, "https://emskimusic.com/blackout?x=1"],
  ["https://www.emskimusic.com/", 301, "https://emskimusic.com/"],
  ["https://emskimusic.com/website-draft", 301, "https://emskimusic.com/"],
  ["https://emskimusic.com/website-draft/", 301, "https://emskimusic.com/"],
  ["https://emskimusic.com/the_effect_tour_summary", 301, "https://emski-epk.com/the_effect_tour_summary"],
  ["https://emskimusic.com/blackout", 301, "https://emski-epk.com/blackout"],
  ["https://emskimusic.com/blackout?ref=ig", 301, "https://emski-epk.com/blackout?ref=ig"],
  ["https://emskimusic.com/press", 301, "https://emski-epk.com/press"],
  ["https://emskimusic.com/stardust_pitch_v3", 301, "https://emski-epk.com/stardust_pitch_v3"],
  ["https://emskimusic.com/nov20_venues", 301, "https://emski-epk.com/nov20_venues"],
  ["https://emskimusic.com/e_motion_tour_summary", 301, "https://emski-epk.com/e_motion_tour_summary"],
  ["https://emskimusic.com/generative_art/sculpted", 301, "https://emski-epk.com/generative_art/sculpted"],
  ["https://emskimusic.com/merch-1", 301, "https://emskimusic.com/#merch"],
  ["https://emskimusic.com/merch-1/", 301, "https://emskimusic.com/#merch"],
  ["https://emskimusic.com/cart", 301, "https://emskimusic.com/#merch"],
  ["https://emskimusic.com/cart/", 301, "https://emskimusic.com/#merch"],
  ["https://emskimusic.com/showsandtickets", 301, "https://emskimusic.com/#tour"],
  ["https://emskimusic.com/showsandtickets/", 301, "https://emskimusic.com/#tour"],
  ["https://emskimusic.com/photosandvideos", 301, "https://emskimusic.com/#video"],
  ["https://emskimusic.com/photosandvideos/", 301, "https://emskimusic.com/#video"],
  ["https://emskimusic.com/mentorship", 301, "https://emskimusic.com/"],
  ["https://emskimusic.com/mentorship/", 301, "https://emskimusic.com/"],
  ["https://emskimusic.com/", "fan", ""],
  ["https://emskimusic.com/api/releases", "next", ""],
  ["https://emskimusic.com/sig/emski-logo.png", "next", ""],
  ["https://emskimusic.com/photos/live-1.jpg", "next", ""],
  ["https://emski-epk.com/", "next", ""],
  ["https://emski-epk.com/website-draft", "next", ""],
  ["https://emski-epk.com/blackout", "next", ""],
  ["https://emski-epk.com/the_effect_tour_summary", "next", ""],
  ["https://website-draft-combined.emski-epk-v2.pages.dev/", "next", ""],
  ["https://website-draft-combined.emski-epk-v2.pages.dev/?site=fan", "next", ""],
  ["https://website-draft-combined.emski-epk-v2.pages.dev/website-draft", "next", ""],
  ["https://website-draft-combined.emski-epk-v2.pages.dev/blackout", "next", ""],
];

const rows = [];
for (const [input, action, location] of cases) {
  const decision = fanDecision(input);
  const status = decision.action === "redirect" ? 301 : decision.action;
  assert.equal(decision.action === "redirect" ? "redirect" : decision.action, action === 301 ? "redirect" : action, input);
  if (action === 301) assert.equal(decision.location, location, input);
  rows.push({ path: new URL(input).pathname + new URL(input).search, host: new URL(input).host, status, location: decision.location || "" });
}

console.log(JSON.stringify(rows, null, 2));
console.log(`ok ${rows.length}`);
