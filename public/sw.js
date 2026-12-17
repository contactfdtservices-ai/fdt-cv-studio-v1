// Service worker minimal : nécessaire pour l'installation (PWA).
// Volontairement SANS cache : les dossiers clients sont des données vivantes
// et sensibles, elles ne doivent jamais être servies depuis un cache local.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {
  // Pas d'interception : le navigateur passe directement par le réseau.
});
