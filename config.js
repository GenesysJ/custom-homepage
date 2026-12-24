/*
 * ORBIT service catalogue
 * Add, edit or remove application cards in this file.
 * Never put passwords, API keys, access tokens or signed URLs here.
 */
window.ORBIT_CONFIG = {
  serviceCatalogVersion: 1,
  // Hostname or IP only: no scheme, port, path or credentials.
  nasHost: "nas.local",
  seasonalBackgrounds: {
    enabled: true,
    hemisphere: "north"
  },
  services: [
    // Toutes les cartes sont fictives : aucune URL ni intégration externe.
    {
      id: "pixel-harbor",
      name: "Pixel Harbor",
      category: "media",
      icon: "✿",
      accent: "#4fc9bd",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Galerie photo de démonstration — non connectée",
        en: "Photo gallery demo — not connected"
      }
    },
    {
      id: "echo-albums",
      name: "Echo Albums",
      category: "media",
      icon: "▧",
      accent: "#8b7bff",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Albums et souvenirs fictifs",
        en: "Fictional albums and memories"
      }
    },
    {
      id: "nimbus-desk",
      name: "Nimbus Desk",
      category: "productivity",
      icon: "☁",
      accent: "#5b9df5",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Espace de travail de démonstration",
        en: "Demo workspace"
      }
    },
    {
      id: "atlas-notes",
      name: "Atlas Notes",
      category: "productivity",
      icon: "✎",
      accent: "#e5b65d",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Notes fictives et idées à organiser",
        en: "Fictional notes and ideas to organize"
      }
    },
    {
      id: "papertrail-docs",
      name: "Papertrail Docs",
      category: "productivity",
      icon: "▤",
      accent: "#65b9f4",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Aperçu d'un espace documentaire",
        en: "Document workspace preview"
      }
    },
    {
      id: "daylight-calendar",
      name: "Daylight Calendar",
      category: "productivity",
      icon: "▦",
      accent: "#f39b75",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Calendrier fictif sans événements réels",
        en: "Fictional calendar with no real events"
      }
    },
    {
      id: "flowpilot",
      name: "FlowPilot",
      category: "automation",
      icon: "⌁",
      accent: "#c084fc",
      demo: true,
      roles: ["admin"],
      description: {
        fr: "Maquette de flux automatisés",
        en: "Automated workflow mockup"
      }
    },
    {
      id: "task-garden",
      name: "Task Garden",
      category: "automation",
      icon: "✧",
      accent: "#75c69d",
      demo: true,
      roles: ["admin"],
      description: {
        fr: "Exemple fictif de tâches planifiées",
        en: "Fictional scheduled tasks example"
      }
    },
    {
      id: "privacy-center",
      name: "Privacy Center",
      category: "security",
      icon: "◇",
      accent: "#6ca8ff",
      demo: true,
      roles: ["user", "admin"],
      description: {
        fr: "Aperçu des réglages de confidentialité",
        en: "Privacy settings preview"
      }
    },
    {
      id: "sentinel-watch",
      name: "Sentinel Watch",
      category: "security",
      icon: "◉",
      accent: "#7bd3be",
      demo: true,
      roles: ["admin"],
      description: {
        fr: "Écran fictif de suivi de sécurité",
        en: "Fictional security overview"
      }
    },
    {
      id: "pulse-metrics",
      name: "Pulse Metrics",
      category: "infrastructure",
      icon: "◔",
      accent: "#e9a15b",
      demo: true,
      roles: ["admin"],
      description: {
        fr: "Tableau de métriques simulées",
        en: "Simulated metrics dashboard"
      }
    },
    {
      id: "cloud-console",
      name: "Cloud Console",
      category: "infrastructure",
      icon: "⌘",
      accent: "#c5a4ff",
      demo: true,
      roles: ["admin"],
      description: {
        fr: "Console d'infrastructure fictive",
        en: "Fictional infrastructure console"
      }
    }
  ]
};
