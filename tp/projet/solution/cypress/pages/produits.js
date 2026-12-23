// La page des produits : ses éléments et ses actions
export const produits = {
  ouvrir: () => cy.visit('/produits'),
  cartes: () => cy.testid('produit'),
  chercher: (texte) => cy.get('#q').clear().type(texte),
  ajouter(nom, fois = 1) {
    for (let i = 0; i < fois; i++) cy.getByRole('button', { name: `Ajouter ${nom}` }).click();
  },
};
