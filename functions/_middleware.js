/**
 * Hostname gate for emskimusic.com.
 *
 * Runs on HTML and API routes (static files are excluded in _routes.json).
 * Every other host, including emski-epk.com and *.pages.dev, is passed
 * through untouched. The ?site=fan override is client-side only, so the
 * preview can show the fan homepage without these redirects.
 */

const FAN_HOSTS = new Set(["emskimusic.com", "www.emskimusic.com"]);

const EPK_PATHS = new Set([
  "/press",
  "/website-draft-v1",
  "/generative_art",
  "/generative_art/sculpted",
  "/generative_art/v0",
  "/the_effect_tour_summary",
  "/blackout",
  "/stardust_pitch",
  "/stardust_pitch_v2",
  "/stardust_pitch_v3",
  "/nov20_venues",
  "/e_motion_tour_summary",
]);

const LEGACY_PATHS = {
  "/merch-1": "/#merch",
  "/cart": "/#merch",
  "/showsandtickets": "/#tour",
  "/photosandvideos": "/#video",
  "/mentorship": "/",
};

const FAN_META = {
  title: "EMSKI",
  description: "EMSKI — music, videos, tour and merch.",
  url: "https://emskimusic.com/",
  image: "https://emskimusic.com/og-image.jpg",
};

function logicalPath(pathname) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function hasFileExtension(pathname) {
  const last = pathname.split("/").pop() || "";
  return last.includes(".");
}

/**
 * @returns {{ action: "next" | "redirect" | "fan", location?: string }}
 */
export function fanDecision(requestUrl) {
  const url = requestUrl instanceof URL ? requestUrl : new URL(requestUrl);
  const host = url.hostname.toLowerCase();
  if (!FAN_HOSTS.has(host)) return { action: "next" };

  if (host === "www.emskimusic.com") {
    const target = new URL(url.href);
    target.protocol = "https:";
    target.hostname = "emskimusic.com";
    return { action: "redirect", location: target.toString() };
  }

  const path = logicalPath(url.pathname).toLowerCase();

  if (path === "/website-draft") {
    return { action: "redirect", location: `https://emskimusic.com/${url.search}` };
  }

  if (Object.prototype.hasOwnProperty.call(LEGACY_PATHS, path)) {
    return { action: "redirect", location: `https://emskimusic.com${LEGACY_PATHS[path]}` };
  }

  if (EPK_PATHS.has(path)) {
    return {
      action: "redirect",
      location: `https://emski-epk.com${url.pathname}${url.search}`,
    };
  }

  if (path === "/" || path === "/index.html") return { action: "fan" };
  if (path.startsWith("/api/") || path === "/api") return { action: "next" };
  if (hasFileExtension(url.pathname)) return { action: "next" };

  return {
    action: "redirect",
    location: `https://emski-epk.com${url.pathname}${url.search}`,
  };
}

function rewriteFanHtml(response) {
  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/html") || typeof HTMLRewriter === "undefined") return response;
  const content = (value) => ({
    element(el) {
      el.setAttribute("content", value);
    },
  });
  return new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(FAN_META.title);
      },
    })
    .on("head", {
      element(el) {
        el.append(`<link rel="canonical" href="${FAN_META.url}" />`, { html: true });
      },
    })
    .on('meta[name="description"]', content(FAN_META.description))
    .on('meta[property="og:title"]', content(FAN_META.title))
    .on('meta[property="og:description"]', content(FAN_META.description))
    .on('meta[property="og:url"]', content(FAN_META.url))
    .on('meta[property="og:image"]', content(FAN_META.image))
    .on('meta[name="twitter:title"]', content(FAN_META.title))
    .on('meta[name="twitter:description"]', content(FAN_META.description))
    .on('meta[name="twitter:image"]', content(FAN_META.image))
    .transform(response);
}

export async function onRequest(context) {
  const decision = fanDecision(context.request.url);
  if (decision.action === "redirect") {
    return Response.redirect(decision.location, 301);
  }
  const response = await context.next();
  if (decision.action === "fan") return rewriteFanHtml(response);
  return response;
}
