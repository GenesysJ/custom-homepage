/* Customize local service URLs here. Never store passwords or API tokens in this file. */
window.ORBIT_CONFIG = {
  nasHost: "nas.local",
  seasonalBackgrounds: { enabled: true, hemisphere: "north" },
  services: [
    {id:"jellyfin",name:"Jellyfin",category:"media",icon:"▶",accent:"#8b7bff",url:"http://{NAS_HOST}:8096",roles:["user","admin"],description:{fr:"Films, séries et musique",en:"Movies, series and music"}},
    {id:"immich",name:"Immich",category:"media",icon:"✿",accent:"#4fc9bd",url:"http://{NAS_HOST}:2283",roles:["user","admin"],description:{fr:"Photos et vidéos personnelles",en:"Personal photos and videos"}},
    {id:"jellyseerr",name:"Jellyseerr",category:"media",icon:"◉",accent:"#a78bfa",url:"http://{NAS_HOST}:5055",roles:["user","admin"],description:{fr:"Demandes de films et séries",en:"Movie and TV requests"}},
    {id:"radarr",name:"Radarr",category:"downloads",icon:"R",accent:"#f5c451",url:"http://{NAS_HOST}:7878",roles:["admin"],description:{fr:"Gestion automatisée des films",en:"Automated movie management"}},
    {id:"sonarr",name:"Sonarr",category:"downloads",icon:"S",accent:"#65b9f4",url:"http://{NAS_HOST}:8989",roles:["admin"],description:{fr:"Gestion automatisée des séries",en:"Automated series management"}},
    {id:"prowlarr",name:"Prowlarr",category:"downloads",icon:"P",accent:"#f39b55",url:"http://{NAS_HOST}:9696",roles:["admin"],description:{fr:"Indexeurs et recherche",en:"Indexer and search management"}},
    {id:"qbittorrent",name:"qBittorrent",category:"downloads",icon:"⇩",accent:"#4db2df",url:"http://{NAS_HOST}:8080",roles:["admin"],description:{fr:"Client de téléchargement",en:"Download client"}},
    {id:"bazarr",name:"Bazarr",category:"media",icon:"B",accent:"#7bd3be",url:"http://{NAS_HOST}:6767",roles:["admin"],description:{fr:"Sous-titres de vos médias",en:"Media subtitles"}},
    {id:"tdarr",name:"Tdarr",category:"automation",icon:"T",accent:"#c084fc",url:"http://{NAS_HOST}:8265",roles:["admin"],description:{fr:"Optimisation des médias",en:"Media optimization"}},
    {id:"maintainerr",name:"Maintainerr",category:"automation",icon:"⌁",accent:"#9aa9f7",url:"http://{NAS_HOST}:6246",roles:["admin"],description:{fr:"Entretien de la bibliothèque",en:"Library maintenance"}},
    {id:"vaultwarden",name:"Vaultwarden",category:"security",icon:"◇",accent:"#6ca8ff",url:"https://vault.example.local",roles:["user","admin"],description:{fr:"Gestionnaire de mots de passe",en:"Password manager"}},
    {id:"syncthing",name:"Syncthing",category:"infrastructure",icon:"⇄",accent:"#71c8d1",url:"http://{NAS_HOST}:8384",roles:["admin"],description:{fr:"Synchronisation de fichiers",en:"File synchronization"}},
    {id:"portainer",name:"Portainer",category:"infrastructure",icon:"▦",accent:"#5a9df0",url:"https://portainer.example.local",roles:["admin"],description:{fr:"Gestion des conteneurs",en:"Container management"}},
    {id:"grafana",name:"Grafana",category:"infrastructure",icon:"◔",accent:"#e9a15b",url:"http://{NAS_HOST}:3000",roles:["admin"],description:{fr:"Tableaux de bord et métriques",en:"Dashboards and metrics"}},
    {id:"nas-admin",name:"Administration NAS",category:"infrastructure",icon:"⌘",accent:"#c5a4ff",url:"https://nas.example.local",roles:["admin"],description:{fr:"Console d'administration NAS",en:"NAS administration console"}}
  ]
};