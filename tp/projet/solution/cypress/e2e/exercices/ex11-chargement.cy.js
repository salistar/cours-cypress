it('ex 11 : « Chargement… » puis la liste', () => {
  // Retenir l'appel jusqu'à ce que le test le libère
  let liberer;
  const feuVert = new Promise((ok) => { liberer = ok; });
  cy.intercept('GET', '/api/produits', (appel) => feuVert.then(() => appel.continue()));

  cy.visit('/produits');
  cy.getByText('Chargement…').should('be.visible');

  // cy.then place l'action à son tour dans la file des commandes
  cy.then(() => liberer());
  cy.testid('produit').should('have.length', 4);
  cy.getByText('Chargement…').should('not.exist');
});
