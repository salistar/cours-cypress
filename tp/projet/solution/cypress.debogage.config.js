import { defineConfig } from 'cypress';
import base from './cypress.config.js';

// Mêmes réglages que le projet, mais pour les tests cassés exprès.
export default defineConfig({
  ...base,                                                        // recopier la configuration
  e2e: { ...base.e2e, specPattern: 'cypress/debogage/*.cy.js' },  // changer de dossier
});
