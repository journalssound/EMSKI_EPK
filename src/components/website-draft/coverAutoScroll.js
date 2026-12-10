// Embla auto-scroll (v8.6) with a time-based speed.
// `speed` is pixels per second, not pixels per frame, so 60Hz and 120Hz
// move at the same pace. A long gap (hidden tab, stalled frame) adds no
// distance, and each resume eases in instead of starting at full speed.

const defaultOptions = {
  direction: "forward",
  speed: 45,
  startDelay: 0,
  active: true,
  breakpoints: {},
  playOnInit: false,
  stopOnFocusIn: false,
  stopOnInteraction: true,
  stopOnMouseEnter: false,
  rootNode: null,
};

const EASE_MS = 420;
const MAX_FRAME_MS = 34;

function CoverAutoScroll(userOptions = {}) {
  let options;
  let emblaApi;
  let destroyed;
  let startDelay;
  let timerId = 0;
  let autoScrollActive = false;
  let defaultScrollBehaviour;
  let lastTime = 0;
  let ease = 1;

  function init(emblaApiInstance, optionsHandler) {
    emblaApi = emblaApiInstance;
    const { mergeOptions, optionsAtMedia } = optionsHandler;
    const optionsBase = mergeOptions(defaultOptions, CoverAutoScroll.globalOptions);
    options = optionsAtMedia(mergeOptions(optionsBase, userOptions));
    if (emblaApi.scrollSnapList().length <= 1) return;
    startDelay = options.startDelay;
    destroyed = false;
    defaultScrollBehaviour = emblaApi.internalEngine().scrollBody;
    const isDraggable = !!emblaApi.internalEngine().options.watchDrag;
    if (isDraggable) emblaApi.on("pointerDown", pointerDown);
    if (options.playOnInit) startAutoScroll();
  }

  function destroy() {
    emblaApi.off("pointerDown", pointerDown);
    stopAutoScroll();
    destroyed = true;
    autoScrollActive = false;
  }

  function startAutoScroll() {
    if (destroyed || autoScrollActive) return;
    emblaApi.emit("autoScroll:play");
    const engine = emblaApi.internalEngine();
    ease = 0;
    lastTime = performance.now();
    timerId = engine.ownerWindow.setTimeout(() => {
      engine.scrollBody = createBehaviour(engine);
      engine.animation.start();
    }, startDelay);
    autoScrollActive = true;
  }

  function stopAutoScroll() {
    if (destroyed || !autoScrollActive) return;
    emblaApi.emit("autoScroll:stop");
    const engine = emblaApi.internalEngine();
    engine.scrollBody = defaultScrollBehaviour;
    engine.ownerWindow.clearTimeout(timerId);
    timerId = 0;
    autoScrollActive = false;
  }

  function createBehaviour(engine) {
    const {
      location,
      previousLocation,
      offsetLocation,
      target,
      scrollTarget,
      index,
      indexPrevious,
      limit: { reachedMin, reachedMax, constrain },
      options: { loop },
    } = engine;
    const directionSign = options.direction === "forward" ? -1 : 1;
    const noop = () => self;
    let bodyVelocity = 0;
    let scrollDirection = 0;
    let rawLocation = location.get();
    let rawLocationPrevious = rawLocation;
    let hasSettled = false;

    function seek() {
      const now = performance.now();
      let dt = lastTime ? now - lastTime : 16.67;
      lastTime = now;
      // A hidden tab or a stalled frame must not fling the row forward.
      if (document.hidden || dt > 64) dt = 0;
      else dt = Math.min(dt, MAX_FRAME_MS);
      ease = Math.min(1, ease + dt / EASE_MS);
      const ramp = ease * ease * (3 - 2 * ease);
      previousLocation.set(location);
      bodyVelocity = directionSign * (options.speed * dt / 1000) * ramp;
      rawLocation += bodyVelocity;
      location.add(bodyVelocity);
      target.set(location);
      const directionDiff = rawLocation - rawLocationPrevious;
      scrollDirection = Math.sign(directionDiff);
      rawLocationPrevious = rawLocation;
      const currentIndex = scrollTarget.byDistance(0, false).index;
      if (index.get() !== currentIndex) {
        indexPrevious.set(index.get());
        index.set(currentIndex);
        emblaApi.emit("select");
      }
      const reachedEnd = options.direction === "forward"
        ? reachedMin(offsetLocation.get())
        : reachedMax(offsetLocation.get());
      if (!loop && reachedEnd) {
        hasSettled = true;
        const constrainedLocation = constrain(location.get());
        location.set(constrainedLocation);
        target.set(location);
        stopAutoScroll();
      }
      return self;
    }

    const self = {
      direction: () => scrollDirection,
      duration: () => -1,
      velocity: () => bodyVelocity,
      settled: () => hasSettled,
      seek,
      useBaseFriction: noop,
      useBaseDuration: noop,
      useFriction: noop,
      useDuration: noop,
    };
    return self;
  }

  function pointerDown() {
    stopAutoScroll();
  }

  function play(startDelayOverride) {
    if (typeof startDelayOverride !== "undefined") startDelay = startDelayOverride;
    startAutoScroll();
  }

  function stop() {
    if (autoScrollActive) stopAutoScroll();
  }

  function reset() {
    if (autoScrollActive) stopAutoScroll();
  }

  function isPlaying() {
    return autoScrollActive;
  }

  return {
    name: "autoScroll",
    options: userOptions,
    init,
    destroy,
    play,
    stop,
    reset,
    isPlaying,
  };
}

CoverAutoScroll.globalOptions = undefined;

export default CoverAutoScroll;
