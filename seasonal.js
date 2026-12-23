"use strict";

/* Local CC0 landscape gallery. All image bytes live in assets/landscapes/. */
(function attachSeasonal(root) {
  const SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);
  const PERIODS = Object.freeze(["sunrise", "day", "sunset", "night"]);
  const SCENE_LIBRARY = Object.freeze([
  {
    "id": "countryside-farmhouse",
    "title": "Hameau de campagne",
    "file": "countryside-farmhouse.png"
  },
  {
    "id": "stone-cottage-stream",
    "title": "Cottage au bord du ruisseau",
    "file": "stone-cottage-stream.png"
  },
  {
    "id": "pine-river-hills",
    "title": "Rivière dans les collines",
    "file": "pine-river-hills.png"
  },
  {
    "id": "rolling-green-meadow",
    "title": "Prairies vallonnées",
    "file": "rolling-green-meadow.png"
  },
  {
    "id": "bare-tree-lake",
    "title": "Lac et collines",
    "file": "bare-tree-lake.png"
  },
  {
    "id": "mountain-lake",
    "title": "Lac de montagne",
    "file": "mountain-lake.png"
  },
  {
    "id": "teal-mountain-lake",
    "title": "Montagnes bleutées",
    "file": "teal-mountain-lake.png"
  },
  {
    "id": "coastal-cliffs",
    "title": "Falaises du littoral",
    "file": "coastal-cliffs.png"
  },
  {
    "id": "green-hills-lake",
    "title": "Colline au bord du lac",
    "file": "green-hills-lake.png"
  },
  {
    "id": "snowy-teal-mountains",
    "title": "Forêt sous les sommets enneigés",
    "file": "snowy-teal-mountains.png"
  },
  {
    "id": "waterfall-valley",
    "title": "Vallée et cascade",
    "file": "waterfall-valley.png"
  },
  {
    "id": "low-poly-river",
    "title": "Vallée géométrique",
    "file": "low-poly-river.png"
  },
  {
    "id": "autumn-lake-forest",
    "title": "Lac et forêt d’automne",
    "file": "autumn-lake-forest.png"
  },
  {
    "id": "autumn-waterfall-mountains",
    "title": "Montagnes et cascade d’automne",
    "file": "autumn-waterfall-mountains.png"
  },
  {
    "id": "winter-snowy-village",
    "title": "Village sous la neige",
    "file": "winter-snowy-village.png"
  },
  {
    "id": "mirrored-lake-mountains",
    "title": "Montagnes reflétées dans le lac",
    "file": "mirrored-lake-mountains.png"
  },
  {
    "id": "green-landscape-lake-tree",
    "title": "Prairie avec arbre et lac",
    "file": "green-landscape-lake-tree.png"
  },
  {
    "id": "snowy-mountain-dusk",
    "title": "Lac alpin au crépuscule",
    "file": "snowy-mountain-dusk.png"
  },
  {
    "id": "autumn-field-trees",
    "title": "Campagne aux couleurs d’automne",
    "file": "autumn-field-trees.png"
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
    return "/assets/landscapes/" + SCENE_LIBRARY[variant].file;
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
    if (Number.isInteger(previous) && previous >= 0 && previous < SCENE_VARIANT_COUNT && chosen === previous) chosen = (chosen + 1) % SCENE_VARIANT_COUNT;
    return chosen;
  }
  const api = Object.freeze({ seasonAt, periodAt, sceneUrl, sceneTint, sceneSource, chooseSceneVariant, SCENE_LIBRARY, SCENE_VARIANT_COUNT });
  if (root) root.ORBIT_SEASONAL = api;
  if (typeof module === "object" && module && module.exports) module.exports = api;
})(typeof window === "object" ? window : globalThis);
