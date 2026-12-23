describe('Panier', () => {
  beforeEach(() => {
    cy.visit('/produits');
  });

  it('ajouter un produit met le compteur à 1', () => {
    cy.getByRole('button', { name: 'Ajouter Clavier' }).click();

    cy.get('[role=status]').should('have.text', 'Clavier ajouté au panier.');
    cy.testid('compteur').should('have.text', '1');
  });

  it('un produit épuisé ne peut pas être ajouté', () => {
    cy.getByRole('button', { name: 'Ajouter Casque' })
      .should('be.disabled')
      .and('have.text', 'Épuisé');
  });

  it('le total additionne prix et quantités', () => {
    // 2 claviers à 49,90 € et 1 souris à 19,90 € = 119,70 €
    cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
    cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
    cy.getByRole('button', { name: 'Ajouter Souris' }).click();
    cy.visit('/panier');

    cy.testid('ligne').should('have.length', 2).first().should('contain.text', 'Clavier × 2');
    cy.testid('total').should('have.text', '119,70 €');
    cy.screenshot('panier-rempli');
  });

  it('vider le panier supprime tout', () => {
    cy.getByRole('button', { name: 'Ajouter Souris' }).click();
    cy.visit('/panier');
    cy.getByRole('button', { name: 'Vider le panier' }).click();

    cy.getByText('Votre panier est vide.').should('be.visible');
    cy.testid('compteur').should('have.text', '0');
  });
});
