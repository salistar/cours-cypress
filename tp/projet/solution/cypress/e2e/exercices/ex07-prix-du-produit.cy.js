it('ex 7 : la souris coûte 19,90 €', () => {
  cy.visit('/produits');

  // Garder la carte qui contient « Souris », puis travailler dedans
  cy.contains('[data-testid=produit]', 'Souris').within(() => {
    cy.getByText('19,90 €').should('be.visible');
    cy.get('button').should('be.enabled');
  });
});
