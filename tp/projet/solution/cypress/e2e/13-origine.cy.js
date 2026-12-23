// La même boutique, vue sous deux adresses : ce sont deux origines différentes.
it('agit sur une autre origine avec cy.origin', () => {
  const port = new URL(Cypress.config('baseUrl')).port;
  const autre = `http://127.0.0.1:${port}`;
  const saisie = 'clav';

  cy.visit('/');
  cy.origin(autre, { args: { saisie } }, ({ saisie }) => {
    cy.visit('/produits');
    cy.get('#q').type(saisie);
    cy.get('[data-testid=produit]').should('have.length', 1);
  });
});
