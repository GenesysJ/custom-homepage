"use strict";

/*
 * Small shared date/time selector for ORBIT's local seasonal illustrations.
 * Uses the visitor's browser-local calendar and clock; no API or timers here.
 */
(function attachSeasonal(root) {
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

    // Fixed calendar cutoffs approximate the equinoxes and solstices.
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

  const api = Object.freeze({ seasonAt, periodAt });
  if (root) root.ORBIT_SEASONAL = api;
  if (typeof module === "object" && module && module.exports) module.exports = api;
})(typeof window === "object" ? window : globalThis);
