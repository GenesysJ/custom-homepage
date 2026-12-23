"use strict";

/* Curated real landscape images; no homepage scene artwork is drawn or generated here. */
(function attachSeasonal(root) {
  const SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);
  const PERIODS = Object.freeze(["sunrise", "day", "sunset", "night"]);
  const SCENE_LIBRARY = Object.freeze([
  {
    "id": "countryside-farmhouse",
    "title": "Hameau de campagne",
    "imageUrl": "https://freesvg.org/img/1549403924.png",
    "sourceUrl": "https://freesvg.org/green-countryside-landscape-with-farmhouse"
  },
  {
    "id": "stone-cottage-stream",
    "title": "Cottage au bord du ruisseau",
    "imageUrl": "https://freesvg.org/img/1552407501.png",
    "sourceUrl": "https://freesvg.org/stone-cottage-by-a-stream-in-green-hills"
  },
  {
    "id": "pine-river-hills",
    "title": "Rivière dans les collines",
    "imageUrl": "https://freesvg.org/img/1549225802.png",
    "sourceUrl": "https://freesvg.org/green-hills-river-landscape-with-pine-trees"
  },
  {
    "id": "rolling-green-meadow",
    "title": "Prairies vallonnées",
    "imageUrl": "https://freesvg.org/img/1699857109green-landscape.png",
    "sourceUrl": "https://freesvg.org/flat-green-meadow-landscape-with-trees-and-clouds"
  },
  {
    "id": "bare-tree-lake",
    "title": "Lac et collines",
    "imageUrl": "https://freesvg.org/img/1553516018.png",
    "sourceUrl": "https://freesvg.org/landscape-with-bare-tree-lake-and-green-hills"
  },
  {
    "id": "mountain-lake",
    "title": "Lac de montagne",
    "imageUrl": "https://freesvg.org/img/1546526049.png",
    "sourceUrl": "https://freesvg.org/lake-landscape-with-trees-and-snowy-mountain"
  },
  {
    "id": "teal-mountain-lake",
    "title": "Montagnes bleutées",
    "imageUrl": "https://freesvg.org/img/1546537103.png",
    "sourceUrl": "https://freesvg.org/teal-mountain-landscape-with-lake-and-trees"
  },
  {
    "id": "coastal-cliffs",
    "title": "Falaises du littoral",
    "imageUrl": "https://freesvg.org/img/1715006439sea-shore.png",
    "sourceUrl": "https://freesvg.org/sea-coast-with-orange-cliffs-and-sandy-beach"
  },
  {
    "id": "green-hills-lake",
    "title": "Colline au bord du lac",
    "imageUrl": "https://freesvg.org/img/1546182636.png",
    "sourceUrl": "https://freesvg.org/green-hills-landscape-with-tree-and-lake"
  },
  {
    "id": "snowy-teal-mountains",
    "title": "Forêt sous les sommets enneigés",
    "imageUrl": "https://freesvg.org/img/1555188877.png",
    "sourceUrl": "https://freesvg.org/snowy-teal-mountains-and-pine-forest-scene"
  },
  {
    "id": "waterfall-valley",
    "title": "Vallée et cascade",
    "imageUrl": "https://freesvg.org/img/1548434630.png",
    "sourceUrl": "https://freesvg.org/landscape-with-waterfall-river-tree-and-clouds"
  },
  {
    "id": "low-poly-river",
    "title": "Vallée géométrique",
    "imageUrl": "https://freesvg.org/img/1541893595.png",
    "sourceUrl": "https://freesvg.org/low-poly-mountain-landscape-with-river-and-pine-trees"
  }
].map(item => Object.freeze(item)));
  const SCENE_VARIANT_COUNT = SCENE_LIBRARY.length;
  const SCENE_TINTS = Object.freeze({
    spring: Object.freeze({ sunrise:"rgba(246,180,136,.20)", day:"rgba(141,220,186,.07)", sunset:"rgba(236,133,126,.20)", night:"rgba(37,56,112,.40)" }),
    summer: Object.freeze({ sunrise:"rgba(255,185,120,.20)", day:"rgba(255,223,140,.08)", sunset:"rgba(239,126,75,.22)", night:"rgba(30,53,105,.42)" }),
    autumn: Object.freeze({ sunrise:"rgba(209,140,99,.24)", day:"rgba(174,118,69,.14)", sunset:"rgba(203,90,64,.27)", night:"rgba(48,39,68,.45)" }),
    winter: Object.freeze({ sunrise:"rgba(181,202,229,.23)", day:"rgba(175,213,233,.10)", sunset:"rgba(181,122,134,.20)", night:"rgba(24,43,78,.50)" })
  });
  function assertCombination(season, period) {
    if (!SEASONS.includes(season)) throw new RangeError("Unknown season: " + season);
    if (!PERIODS.includes(period)) throw new RangeError("Unknown period: " + period);
  }
  function assertValidDate(date) {
    if (!(date instanceof Date) || !Number.isFinite(date.getTime())) throw new TypeError("A valid Date instance is required");
  }
  function seasonAt(date, hemisphere = "north") {
    assertValidDate(date);
    const month = date.getMonth() + 1, day = date.getDate();
    let season;
    if ((month === 3 && day >= 20) || month === 4 || month === 5 || (month === 6 && day < 21)) season = "spring";
    else if ((month === 6 && day >= 21) || month === 7 || month === 8 || (month === 9 && day < 23)) season = "summer";
    else if ((month === 9 && day >= 23) || month === 10 || month === 11 || (month === 12 && day < 21)) season = "autumn";
    else season = "winter";
    if (hemisphere !== "south") return season;
    return { spring:"autumn", summer:"winter", autumn:"spring", winter:"summer" }[season];
  }
  function periodAt(date) {
    assertValidDate(date);
    const hour = date.getHours();
    if (hour >= 5 && hour < 10) return "sunrise";
    if (hour >= 10 && hour < 17) return "day";
    if (hour >= 17 && hour < 21) return "sunset";
    return "night";
  }
  function sceneUrl(season, period, variant = 0) {
    assertCombination(season, period);
    if (!Number.isInteger(variant) || variant < 0 || variant >= SCENE_VARIANT_COUNT) throw new RangeError("Scene variant is out of range.");
    return SCENE_LIBRARY[variant].imageUrl;
  }
  function sceneTint(season, period) {
    assertCombination(season, period);
    return SCENE_TINTS[season][period];
  }
  function sceneSource(variant = 0) {
    if (!Number.isInteger(variant) || variant < 0 || variant >= SCENE_VARIANT_COUNT) throw new RangeError("Scene variant is out of range.");
    return SCENE_LIBRARY[variant];
  }
  function chooseSceneVariant(random = Math.random, previous = -1) {
    if (typeof random !== "function") throw new TypeError("A random-number function is required");
    const sample = random();
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new RangeError("The random-number function must return a value in [0, 1).");
    let chosen = Math.floor(sample * SCENE_VARIANT_COUNT);
    if (Number.isInteger(previous) && previous >= 0 && previous < SCENE_VARIANT_COUNT && chosen === previous) chosen = (previous + 1) % SCENE_VARIANT_COUNT;
    return chosen;
  }
  const api = Object.freeze({ seasonAt, periodAt, sceneUrl, sceneTint, sceneSource, chooseSceneVariant, SCENE_LIBRARY, SCENE_VARIANT_COUNT });
  if (root) root.ORBIT_SEASONAL = api;
  if (typeof module === "object" && module && module.exports) module.exports = api;
})(typeof window === "object" ? window : globalThis);
