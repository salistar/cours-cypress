// cy.request parle directement au serveur : aucune page n'est ouverte.
describe('API', () => {
  it('GET /api/produits renvoie 4 produits', () => {
    cy.request('/api/produits').then((reponse) => {
      expect(reponse.status).to.equal(200);
      expect(reponse.body).to.have.length(4);
      // Vérifier une partie seulement de l'objet
      expect(reponse.body[0]).to.include({ nom: 'Clavier', prix: 49.9 });
    });
  });

  it('POST /api/connexion refuse un mauvais mot de passe', () => {
    cy.request({
      method: 'POST',
      url: '/api/connexion',
      body: { email: 'testeur@example.com', mdp: 'mauvais' },
      failOnStatusCode: false,   // un 401 est attendu : ne pas arrêter le test
    }).then((reponse) => {
      expect(reponse.status).to.equal(401);
      expect(reponse.body).to.deep.equal({ erreur: 'Identifiants incorrects' });
    });
  });
});
