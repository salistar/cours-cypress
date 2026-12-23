import { defineConfig } from 'cypress';
import rapportHtml from 'cypress-mochawesome-reporter/plugin.js';

// Le site et Cypress lisent la même variable PORT ; 4300 par défaut
const port = process.env.PORT ?? '4300';
const adresse = `http://localhost:${port}`;

export default defineConfig({
  defaultBrowser: 'chrome',          // ou 'edge', 'firefox'
  video: true,                       // filmer chaque fichier de test
  screenshotOnRunFailure: true,      // photographier chaque échec
  viewportWidth: 1000,
  viewportHeight: 700,
  retries: { runMode: process.env.CI ? 2 : 0, openMode: 0 },

  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir: 'resultats/rapport',
    reportPageTitle: 'Boutique TP',
    charts: true,
    embeddedScreenshots: true,       // images rangées dans le fichier HTML
    inlineAssets: true,              // un seul fichier à envoyer
    ignoreVideos: true,
    quiet: true,
  },

  // Valeur fictive pour que le projet marche tout de suite.
  // Une variable CYPRESS_MDP_TEST, si elle existe, la remplace.
  env: { MDP_TEST: 'essai-local' },

  e2e: {
    baseUrl: adresse,
    specPattern: 'cypress/e2e/**/*.cy.js',
    async setupNodeEvents(on, config) {
      // Préparer le rapport HTML, sauf si --reporter en demande un autre
      if (config.reporter === 'cypress-mochawesome-reporter') rapportHtml(on);
      // Fonctions exécutées par Node.js, appelées avec cy.task
      on('task', {
        total(prix) {
          return Math.round(prix.reduce((s, p) => s + p, 0) * 100) / 100;
        },
        oubli() { /* VOLONTAIREMENT FAUX : ne renvoie rien */ },
      });
      // Démarrer le site s'il ne répond pas encore ; il s'arrête avec Cypress
      const dejaLance = await fetch(adresse).then(() => true, () => false);
      if (!dejaLance) await import('./site/server.mjs');
      return config;
    },
  },
});
