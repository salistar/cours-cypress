it('ex 8 : un panier préparé sans cliquer', () => {
  cy.visit('/panier', {
    // Ce code s'exécute avant les scripts du site
    onBeforeLoad(fenetre) {
      const lignes = [{ id: 3, nom: 'Écran', prix: 189, q: 2 }];
      fenetre.localStorage.setItem('panier', JSON.stringify(lignes));
    },
  });

  cy.testid('ligne').should('contain.text', 'Écran × 2');
  cy.testid('total').should('have.text', '378,00 €');
});
