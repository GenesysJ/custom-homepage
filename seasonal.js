"use strict";

/* Gallery: 24 local JPG/PNG files and 8 credited Unsplash CDN scenes. */
(function attachSeasonal(root) {
  const SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);
  const PERIODS = Object.freeze(["sunrise", "day", "sunset", "night"]);
  const SCENE_LIBRARY = Object.freeze([
    { id:"colorful-mountains-landscape", title:"Montagnes colorées", file:"Colorful-Mountains-Landscape-Minimalist.jpg", provider:"Local" },
    { id:"blue-purple-minimalist", title:"Horizon minimaliste bleu et violet", file:"Blue-purple-minimalist.png", provider:"Local" },
    { id:"ending-fire", title:"Lueur au bout du chemin", file:"Death-Stranding-Ending-Fire.png", provider:"Local" },
    { id:"green-nature", title:"Nature verdoyante", file:"Death-Stranding-Nature.jpg", provider:"Local" },
    { id:"green-firewatch", title:"Forêt et lumière verte", file:"Green-Fire-Watch.png", provider:"Local" },
    { id:"night-landscape", title:"Paysage nocturne", file:"Night-Landscape.jpg", provider:"Local" },
    { id:"purple-firewatch", title:"Forêt violette au crépuscule", file:"Purple-Fire-Watch.jpg", provider:"Local" },
    { id:"purple-winter-night", title:"Nuit d’hiver minimaliste", file:"Purple-Minimal-Winter-Night.jpg", provider:"Local" },
    { id:"red-firewatch", title:"Forêt rouge au crépuscule", file:"Red-Fire-Watch.jpg", provider:"Local" },
    { id:"rose-desert", title:"Désert rose", file:"Rose-Desert.jpg", provider:"Local" },
    { id:"rose-firewatch-nature", title:"Nature rose au crépuscule", file:"Rose-Firewatch-Nature.jpg", provider:"Local" },
    { id:"twilight-hues", title:"Nuances du crépuscule", file:"Twilight-Hues.jpg", provider:"Local" },
    { id:"winter-landscape", title:"Paysage minimaliste d’hiver", file:"Winter-Landscape-Minimalist.jpg", provider:"Local" },
    { id:"blue-abstract-shapes", title:"Formes abstraites bleues", file:"blue-abstract-shapes.jpg", provider:"Local" },
    { id:"desert-gradient", title:"Désert aux dégradés colorés", file:"desert-landscape-gradient-background-moon-sun-5k-3840x2160-8383.png", provider:"Local" },
    { id:"full-moon-road", title:"Route sous la pleine lune", file:"full-moon-night-time-roadway-calm-landscape-flat-digital-3840x2160-6722.png", provider:"Local" },
    { id:"glacier-waterfall-night", title:"Glacier et cascade sous la lune", file:"glacier-mountains-waterfall-watch-tower-moon-night-time-3840x2160-6404.png", provider:"Local" },
    { id:"landscape-macbook", title:"Panorama de montagnes", file:"landscape-macbook-3840x2160-10760.jpg", provider:"Local" },
    { id:"landscape-rocks", title:"Montagnes et formations rocheuses", file:"landscape-rocks-3840x2160-11016.jpg", provider:"Local" },
    { id:"mountain-landscape", title:"Panorama montagneux", file:"mountain-landscape-3840x2160-26973.png", provider:"Local" },
    { id:"red-mountains", title:"Montagnes rouges", file:"red-montains.jpg", provider:"Local" },
    { id:"ship-mountains", title:"Voilier face aux montagnes", file:"ship-mountains-3840x2160-9460.jpg", provider:"Local" },
    { id:"vibrant-landscape", title:"Paysage aux couleurs vives", file:"vibrant-landscape-3840x2160-17436.jpg", provider:"Local" },
    { id:"yellow-minimalist-mountains", title:"Montagnes minimalistes au clair de lune", file:"yellow-minimalist-mountains-night.jpg", provider:"Local" },
    {"id":"gosauseen-alpine-lake","title":"Lac alpin du Gosausee","author":"Daniel J. Schwarz","provider":"Unsplash","source":"https://unsplash.com/photos/alpine-lake-surrounded-by-forests-and-mountains-hk_EGGNprdU","image":"https://images.unsplash.com/photo-1783586885146-2389f652147d?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"kaunertal-waterfall-lake","title":"Cascade et lac du Kaunertal","author":"Patrick Mueller","provider":"Unsplash","source":"https://unsplash.com/photos/a-waterfall-flowing-into-a-lake-surrounded-by-trees-Igeq8rUfjsY","image":"https://images.unsplash.com/photo-1623393571710-45492f7f91a6?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"alpine-valley-lake","title":"Lac alpin au creux de la vallée","author":"Jan Jobczyk","provider":"Unsplash","source":"https://unsplash.com/photos/alpine-lake-in-mountain-valley-SB0pcLnpklU","image":"https://images.unsplash.com/photo-1791225454227-b547450dd35c?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"glacier-national-park","title":"Lac du Glacier National Park","author":"Zihao Wang","provider":"Unsplash","source":"https://unsplash.com/photos/a-majestic-mountain-peak-overlooks-a-serene-alpine-lake-Flkv4kpZT6A","image":"https://images.unsplash.com/photo-1767899652668-59e08fca3b94?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"geroldsee-reflection","title":"Reflets alpins du Geroldsee","author":"Daniel Seßler","provider":"Unsplash","source":"https://unsplash.com/photos/lake-below-jagged-mountain-peaks-1rNillZrlZk","image":"https://images.unsplash.com/photo-1792443074929-4471c41c7a86?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"banff-forest-waterfall","title":"Cascade de la forêt de Banff","author":"Ryan Stone","provider":"Unsplash","source":"https://unsplash.com/photos/landscape-photography-of-mountain-and-forest-3-Pf245rtFc","image":"https://images.unsplash.com/photo-1532530547404-5821d26a92a4?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"fornogletscher-alpine-lake","title":"Lac alpin du Fornogletscher","author":"Christopher Politano","provider":"Unsplash","source":"https://unsplash.com/photos/alpine-lake-reflecting-green-mountains-mseV4ldbf_k","image":"https://images.unsplash.com/photo-1789414297236-295409dfeb37?auto=format&fit=max&w=3840&q=86&fm=webp"},
    {"id":"rocky-alpine-reflection","title":"Reflets des sommets alpins","author":"Michael Halladay","provider":"Unsplash","source":"https://unsplash.com/photos/alpine-lake-reflecting-rocky-mountains-and-evergreen-forests-hlTrJWGT1mU","image":"https://images.unsplash.com/photo-1784345480763-8953e69bcf1b?auto=format&fit=max&w=3840&q=86&fm=webp"}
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
