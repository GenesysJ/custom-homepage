"use strict";

/* Local seasonal selector and first-party illustration catalogue. */
(function attachSeasonal(root) {
  const SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);
  const PERIODS = Object.freeze(["sunrise", "day", "sunset", "night"]);
  const SCENE_VARIANT_COUNT = 4;

  function assertValidDate(date) {
    if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
      throw new TypeError("A valid Date instance is required");
    }
  }

  function seasonAt(date, hemisphere = "north") {
    assertValidDate(date);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    let season;
    if ((month === 3 && day >= 20) || month === 4 || month === 5 || (month === 6 && day < 21)) {
      season = "spring";
    } else if ((month === 6 && day >= 21) || month === 7 || month === 8 || (month === 9 && day < 23)) {
      season = "summer";
    } else if ((month === 9 && day >= 23) || month === 10 || month === 11 || (month === 12 && day < 21)) {
      season = "autumn";
    } else {
      season = "winter";
    }
    if (hemisphere !== "south") return season;
    return { spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" }[season];
  }

  function periodAt(date) {
    assertValidDate(date);
    const hour = date.getHours();
    if (hour >= 5 && hour < 10) return "sunrise";
    if (hour >= 10 && hour < 17) return "day";
    if (hour >= 17 && hour < 21) return "sunset";
    return "night";
  }

  function scenePath(season, period, variant = 0) {
    if (!SEASONS.includes(season)) throw new RangeError("Unknown season: " + season);
    if (!PERIODS.includes(period)) throw new RangeError("Unknown period: " + period);
    if (!Number.isInteger(variant) || variant < 0 || variant >= SCENE_VARIANT_COUNT) {
      throw new RangeError("Scene variant is out of range.");
    }
    const suffix = variant === 0 ? "" : "-" + variant;
    return "assets/seasonal/" + season + "-" + period + suffix + ".svg";
  }

  function chooseSceneVariant(random = Math.random, previous = -1) {
    if (typeof random !== "function") throw new TypeError("A random-number function is required");
    const sample = random();
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
      throw new RangeError("The random-number function must return a value in [0, 1).");
    }
    let chosen = Math.floor(sample * SCENE_VARIANT_COUNT);
    if (Number.isInteger(previous) && previous >= 0 && previous < SCENE_VARIANT_COUNT && chosen === previous) {
      chosen = (chosen + 1) % SCENE_VARIANT_COUNT;
    }
    return chosen;
  }

  const api = Object.freeze({ seasonAt, periodAt, scenePath, chooseSceneVariant, SCENE_VARIANT_COUNT });
  if (root) root.ORBIT_SEASONAL = api;
  if (typeof module === "object" && module && module.exports) module.exports = api;
})(typeof window === "object" ? window : globalThis);
