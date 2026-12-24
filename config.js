/*
 * ORBIT — catalogue des applications auto-hébergées.
 * Remplace nasHost et les ports par ceux réellement utilisés chez toi.
 * Ne place jamais de mot de passe, jeton ou clé API dans ce fichier.
 */
window.ORBIT_CONFIG = {
  serviceCatalogVersion: 3,
  // Tailscale Serve's MagicDNS hostname is reused for every service link.
  // Override this value only when a service is hosted on another tailnet device.
  nasHost: (window.location && window.location.hostname) || "nas.local",
  seasonalBackgrounds: {
    enabled: true,
    hemisphere: "north"
  },
  services: [
    {
      id: "jellyfin",
      name: "Jellyfin",
      category: "media",
      icon: "▶",
      accent: "#8b7bff",
      url: "http://{NAS_HOST}:8096",
      description: {
        fr: "Films, séries et télévision personnelle",
        en: "Personal movies, series and television"
      }
    },
    {
      id: "navidrome",
      name: "Navidrome",
      category: "media",
      icon: "♫",
      accent: "#65c7d7",
      url: "http://{NAS_HOST}:4533",
      description: {
        fr: "Bibliothèque musicale et streaming audio",
        en: "Music library and audio streaming"
      }
    },
    {
      id: "immich",
      name: "Immich",
      category: "photos",
      icon: "✿",
      accent: "#d68be8",
      url: "http://{NAS_HOST}:2283",
      description: {
        fr: "Photos, vidéos et sauvegarde mobile",
        en: "Photos, videos and mobile backup"
      }
    },
    {
      id: "nextcloud",
      name: "Nextcloud",
      category: "productivity",
      icon: "☁",
      accent: "#579cf0",
      url: "http://{NAS_HOST}:8080",
      description: {
        fr: "Fichiers, partage, calendrier et contacts",
        en: "Files, sharing, calendar and contacts"
      }
    },
    {
      id: "paperless-ngx",
      name: "Paperless-ngx",
      category: "productivity",
      icon: "▤",
      accent: "#d5a65f",
      url: "http://{NAS_HOST}:8000",
      description: {
        fr: "Archivage et recherche de documents",
        en: "Document archiving and search"
      }
    },
    {
      id: "vikunja",
      name: "Vikunja",
      category: "productivity",
      icon: "✓",
      accent: "#7bc69d",
      url: "http://{NAS_HOST}:3456",
      description: {
        fr: "Tâches, projets et organisation personnelle",
        en: "Tasks, projects and personal organization"
      }
    },
    {
      id: "mealie",
      name: "Mealie",
      category: "productivity",
      icon: "⌂",
      accent: "#efa276",
      url: "http://{NAS_HOST}:9000",
      description: {
        fr: "Recettes, menus et listes de courses",
        en: "Recipes, meal plans and shopping lists"
      }
    },
    {
      id: "home-assistant",
      name: "Home Assistant",
      category: "home",
      icon: "⌂",
      accent: "#62b9ee",
      url: "http://{NAS_HOST}:8123",
      description: {
        fr: "Domotique et automatisation de la maison",
        en: "Smart home control and automation"
      }
    },
    {
      id: "vaultwarden",
      name: "Vaultwarden",
      category: "security",
      icon: "◇",
      accent: "#72c5a7",
      url: "http://{NAS_HOST}:8081",
      description: {
        fr: "Coffre-fort de mots de passe personnel",
        en: "Personal password vault"
      }
    },
    {
      id: "portainer",
      name: "Portainer",
      category: "infrastructure",
      icon: "▦",
      accent: "#65a9f4",
      url: "https://{NAS_HOST}:9443",
      description: {
        fr: "Gestion des conteneurs et stacks Docker",
        en: "Docker containers and stacks management"
      }
    },
    {
      id: "grafana",
      name: "Grafana",
      category: "infrastructure",
      icon: "◔",
      accent: "#e7a364",
      url: "http://{NAS_HOST}:3000",
      description: {
        fr: "Tableaux de bord et visualisation des métriques",
        en: "Dashboards and metrics visualization"
      }
    },
    {
      id: "uptime-kuma",
      name: "Uptime Kuma",
      category: "infrastructure",
      icon: "◉",
      accent: "#6ac9ad",
      url: "http://{NAS_HOST}:3001",
      description: {
        fr: "Supervision de disponibilité des services",
        en: "Service uptime monitoring"
      }
    },
    {
      id: "syncthing",
      name: "Syncthing",
      category: "infrastructure",
      icon: "⇄",
      accent: "#72c8d7",
      url: "http://{NAS_HOST}:8384",
      description: {
        fr: "Synchronisation continue de fichiers",
        en: "Continuous file synchronization"
      }
    }
  ]
};
