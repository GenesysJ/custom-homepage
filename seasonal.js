"use strict";

/* Curated landscape gallery: bundled Pexels photographs plus direct Unsplash CDN renditions with source credits. */
(function attachSeasonal(root) {
  const SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);
  const PERIODS = Object.freeze(["sunrise", "day", "sunset", "night"]);
  const SCENE_LIBRARY = Object.freeze([
  {
    "id": "alpine-lake-morning",
    "title": "Lac alpin et forêt",
    "file": "alpine-lake-morning.jpg",
    "author": "Francesco Ungaro",
    "source": "https://www.pexels.com/photo/breathtaking-mountain-landscape-with-lake-view-29512276/"
  },
  {
    "id": "mirror-lake-forest",
    "title": "Reflet des montagnes dans le lac",
    "file": "mirror-lake-forest.jpg",
    "author": "eberhard grossgasteiger",
    "source": "https://www.pexels.com/photo/mountainous-landscape-reflecting-in-water-14730091/"
  },
  {
    "id": "rocky-mountain-lake",
    "title": "Lac au pied des montagnes rocheuses",
    "file": "rocky-mountain-lake.jpg",
    "author": "Alex Moliski",
    "source": "https://www.pexels.com/photo/a-mountain-lake-surrounded-by-trees-and-rocks-27602346/"
  },
  {
    "id": "pine-forest-lake",
    "title": "Lac dans la forêt de pins",
    "file": "pine-forest-lake.jpg",
    "author": "Jaralol",
    "source": "https://www.pexels.com/photo/a-lake-surrounded-by-trees-and-mountains-28246327/"
  },
  {
    "id": "turquoise-mountain-lake",
    "title": "Lac turquoise en montagne",
    "file": "turquoise-mountain-lake.jpg",
    "author": "Lars Mai",
    "source": "https://www.pexels.com/photo/forest-and-mountain-near-lake-4122448/"
  },
  {
    "id": "alpine-lake-forest",
    "title": "Lac alpin entouré de forêt",
    "file": "alpine-lake-forest.jpg",
    "author": "Birtakımhisler",
    "source": "https://www.pexels.com/photo/scenic-mountain-lake-surrounded-by-forest-32675593/"
  },
  {
    "id": "misty-mountain-dusk",
    "title": "Cimes dans la brume au crépuscule",
    "file": "misty-mountain-dusk.jpg",
    "author": "Diogo Miranda",
    "source": "https://www.pexels.com/photo/scenic-mountain-lake-at-dusk-with-foggy-peaks-30322574/"
  },
  {
    "id": "river-rainforest-aerial",
    "title": "Rivière dans la forêt tropicale",
    "file": "river-rainforest-aerial.jpg",
    "author": "Mikhail Nilov",
    "source": "https://www.pexels.com/photo/waterfalls-and-a-river-in-a-rain-forest-in-aerial-photography-8332636/"
  },
  {
    "id": "autumn-waterfall",
    "title": "Cascade au milieu des feuilles d’automne",
    "file": "autumn-waterfall.jpg",
    "author": "Petr Ganaj",
    "source": "https://www.pexels.com/photo/waterfalls-on-rocky-ground-4072442/"
  },
  {
    "id": "winter-frozen-lake",
    "title": "Lac gelé sous la neige",
    "file": "winter-frozen-lake.jpg",
    "author": "Elger Toss",
    "source": "https://www.pexels.com/photo/winter-landscape-with-snowy-forest-and-frozen-lake-30172317/"
  },
  {
    "id": "autumn-lake",
    "title": "Lac bordé d’arbres aux couleurs d’automne",
    "file": "autumn-lake.jpg",
    "author": "photoGraph",
    "source": "https://www.pexels.com/photo/landscape-with-lake-and-autumn-forest-6151243/"
  },
  {
    "id": "golden-hills",
    "title": "Collines boisées dans la lumière dorée",
    "file": "golden-hills.jpg",
    "author": "Vash Project",
    "source": "https://www.pexels.com/photo/green-forest-on-hills-20042137/"
  },
  {
    "id": "sea-cliffs-aerial",
    "title": "Falaises et mer turquoise vues du ciel",
    "file": "sea-cliffs-aerial.jpg",
    "author": "Taylor Marx",
    "source": "https://www.pexels.com/photo/sea-beach-and-cliff-11448178/"
  },
  {
    "id": "mediterranean-coast",
    "title": "Crique méditerranéenne aux falaises rouges",
    "file": "mediterranean-coast.jpg",
    "author": "SlimMars 13",
    "source": "https://www.pexels.com/photo/aerial-view-of-a-coastal-cliff-13136778/"
  },
  {
    "id": "meadow-sunset",
    "title": "Herbes de prairie au soleil couchant",
    "file": "meadow-sunset.jpg",
    "author": "James Owen",
    "source": "https://www.pexels.com/photo/rural-field-at-sunset-4928049/"
  },
  {
    "id": "green-fields-sunset",
    "title": "Champs vallonnés à la lumière du soir",
    "file": "green-fields-sunset.jpg",
    "author": "Igor Meghega",
    "source": "https://www.pexels.com/photo/a-magical-landscape-with-the-sunset-16547167/"
  },
  {
    "id": "trentino-alpine-lake",
    "title": "Lac et sommets du Trentin",
    "file": "trentino-alpine-lake.jpg",
    "author": "Alessandro Bonfiglio",
    "source": "https://www.pexels.com/photo/landscape-of-the-mountains-and-a-lake-20462573/"
  },
  {
    "id": "forest-waterfall",
    "title": "Cascade dans une forêt brumeuse",
    "file": "forest-waterfall.jpg",
    "author": "fred 9527",
    "source": "https://www.pexels.com/photo/a-waterfall-in-a-forest-with-green-water-27631650/"
  },
  {
    "id": "mountain-waterfall",
    "title": "Cascade au creux des montagnes",
    "file": "mountain-waterfall.jpg",
    "author": "Lorenza Magnaghi",
    "source": "https://www.pexels.com/photo/majestic-mountain-landscape-with-waterfall-31653607/"
  },
  {
    "id": "sunlit-meadow",
    "title": "Prairie brumeuse au soleil couchant",
    "file": "sunlit-meadow.jpg",
    "author": "Cristina Tarantino",
    "source": "https://www.pexels.com/photo/view-of-a-countryside-field-with-trees-and-hills-in-the-background-at-sunset-16677272/"
  }

  ,
  {
    "id": "gosauseen-alpine-lake",
    "title": "Lac alpin du Gosausee",
    "author": "Daniel J. Schwarz",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/alpine-lake-surrounded-by-forests-and-mountains-hk_EGGNprdU",
    "image": "https://images.unsplash.com/photo-1783586885146-2389f652147d?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "kaunertal-waterfall-lake",
    "title": "Cascade et lac du Kaunertal",
    "author": "Patrick Mueller",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/a-waterfall-flowing-into-a-lake-surrounded-by-trees-Igeq8rUfjsY",
    "image": "https://images.unsplash.com/photo-1623393571710-45492f7f91a6?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "alpine-valley-lake",
    "title": "Lac alpin au creux de la vallée",
    "author": "Jan Jobczyk",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/alpine-lake-in-mountain-valley-SB0pcLnpklU",
    "image": "https://images.unsplash.com/photo-1791225454227-b547450dd35c?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "glacier-national-park",
    "title": "Lac du Glacier National Park",
    "author": "Zihao Wang",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/a-majestic-mountain-peak-overlooks-a-serene-alpine-lake-Flkv4kpZT6A",
    "image": "https://images.unsplash.com/photo-1767899652668-59e08fca3b94?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "geroldsee-reflection",
    "title": "Reflets alpins du Geroldsee",
    "author": "Daniel Seßler",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/lake-below-jagged-mountain-peaks-1rNillZrlZk",
    "image": "https://images.unsplash.com/photo-1792443074929-4471c41c7a86?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "banff-forest-waterfall",
    "title": "Cascade de la forêt de Banff",
    "author": "Ryan Stone",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/landscape-photography-of-mountain-and-forest-3-Pf245rtFc",
    "image": "https://images.unsplash.com/photo-1532530547404-5821d26a92a4?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "fornogletscher-alpine-lake",
    "title": "Lac alpin du Fornogletscher",
    "author": "Christopher Politano",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/alpine-lake-reflecting-green-mountains-mseV4ldbf_k",
    "image": "https://images.unsplash.com/photo-1789414297236-295409dfeb37?auto=format&fit=max&w=3840&q=86&fm=webp"
  },
  {
    "id": "rocky-alpine-reflection",
    "title": "Reflets des sommets alpins",
    "author": "Michael Halladay",
    "provider": "Unsplash",
    "source": "https://unsplash.com/photos/alpine-lake-reflecting-rocky-mountains-and-evergreen-forests-hlTrJWGT1mU",
    "image": "https://images.unsplash.com/photo-1784345480763-8953e69bcf1b?auto=format&fit=max&w=3840&q=86&fm=webp"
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
    const scene = SCENE_LIBRARY[variant];
    return scene.image || ("/assets/landscapes/" + scene.file);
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
