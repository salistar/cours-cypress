# TP 3. Session, commandes et objets de page

*Idriss Kriouile, Tech Lead Automation et QA.* À faire après les modules 8 à 10. Durée : environ 1 h 15.

**But :** se connecter une seule fois, comprendre le piège de l'identifiant, ranger les gestes dans des objets de page, puis tester l'API.

## 1. Une connexion rapide avec cy.session

Ajoute à la fin de `cypress/support/commands.js` :

```javascript
// Se connecter par l'API et garder la session entre les tests
Cypress.Commands.add('connexionRapide', (email, mdp) => {
  cy.session(['client', email], () => {
    cy.request('POST', '/api/connexion', { email, mdp });
  }, {
    validate() {
      cy.request('/api/moi').its('body.email').should('equal', email);
    },
  });
});
```

Puis crée `cypress/e2e/09-session.cy.js` :

```javascript
import comptes from '../fixtures/comptes.json';

describe('Mon compte', () => {
  beforeEach(() => {
    cy.connexionRapide(comptes.valide.email, comptes.valide.mdp);
    cy.visit('/compte');   // après cy.session, la page est vide
  });

  it('affiche l\'adresse du client', () => {
    cy.getByText('Connecté : testeur@example.com').should('be.visible');
  });

  it('se déconnecter ramène à la connexion', () => {
    cy.getByRole('button', { name: 'Se déconnecter' }).click();
    cy.getByRole('heading', { name: 'Connexion' }).should('be.visible');
  });

  it('retrouve une session valable au test suivant', () => {
    cy.getByRole('heading', { name: 'Mon compte' }).should('be.visible');
  });
});

it('sans session, /compte renvoie à la connexion', () => {
  cy.visit('/compte');
  cy.location('pathname').should('equal', '/');
});
```

```powershell
# Lancer les tests de session
npx cypress run --quiet --spec cypress/e2e/09-session.cy.js
```

**Comment lire le résultat.**

```text
  √ sans session, /compte renvoie à la connexion
  Mon compte
    √ affiche l'adresse du client
    √ se déconnecter ramène à la connexion
    √ retrouve une session valable au test suivant

  4 passing (937ms)
```

Le troisième test est le plus intéressant : le deuxième a détruit la session sur le serveur. La vérification `validate` échoue, et Cypress se reconnecte tout seul.

```powershell
# Ouvrir le mode interactif pour voir les étiquettes de session
npx cypress open --e2e
```

**Comment lire le résultat.** Lance `09-session.cy.js`. Dans le journal, la ligne `session` porte l'étiquette `created` au premier test, puis `restored`. Les captures `journal-session-1.png` et `journal-session-2.png` du dossier `captures` montrent les deux.

## 2. Le piège de l'identifiant

Ajoute provisoirement ce test à la fin du `describe` :

```javascript
it('mauvais mot de passe', () => {
  cy.connexionRapide(comptes.valide.email, 'faux');
});
```

```powershell
# Relancer le fichier avec le test au mauvais mot de passe
npx cypress run --quiet --spec cypress/e2e/09-session.cy.js
```

**Comment lire le résultat.** Il est vert, alors que le mot de passe est faux ! L'identifiant `['client', email]` ne contient pas le mot de passe : Cypress a restauré la bonne session. Lancé seul dans un fichier, le même test échoue avec `401: Unauthorized`. Conclusion : ne teste jamais la connexion elle-même à travers une session gardée. Retire ce test.

## 3. Des objets de page

Crée `cypress/pages/produits.js` :

```javascript
export const produits = {
  ouvrir: () => cy.visit('/produits'),
  cartes: () => cy.testid('produit'),
  ajouter(nom, fois = 1) {
    for (let i = 0; i < fois; i++) {
      cy.getByRole('button', { name: `Ajouter ${nom}` }).click();
    }
  },
};
```

Et `cypress/pages/panier.js` :

```javascript
export const panier = {
  ouvrir: () => cy.visit('/panier'),
  lignes: () => cy.testid('ligne'),
  total: () => cy.testid('total'),
  vider: () => cy.getByRole('button', { name: 'Vider le panier' }).click(),
};
```

Enfin `cypress/e2e/08-page-object.cy.js` :

```javascript
import comptes from '../fixtures/comptes.json';
import { produits } from '../pages/produits';
import { panier } from '../pages/panier';

it('parcours complet : se connecter, acheter, vider', () => {
  cy.visit('/');
  cy.seConnecter(comptes.valide.email, comptes.valide.mdp);
  cy.location('pathname').should('equal', '/produits');

  produits.ajouter('Écran');
  produits.ajouter('Souris', 2);

  panier.ouvrir();
  panier.lignes().should('have.length', 2);
  panier.total().should('have.text', '228,80 €');
  panier.vider();
  cy.getByText('Votre panier est vide.').should('be.visible');
});
```

```powershell
# Lancer le parcours complet
npx cypress run --quiet --spec cypress/e2e/08-page-object.cy.js
```

**Comment lire le résultat.** `1 passing`, en une seconde environ. Les vérifications sont restées dans le test. Si le texte du bouton change, tu ne corriges que `produits.js`.

## 4. Tester l'API

Crée `cypress/e2e/05-api.cy.js` :

```javascript
describe('API', () => {
  it('GET /api/produits renvoie 4 produits', () => {
    cy.request('/api/produits').then((reponse) => {
      expect(reponse.status).to.equal(200);
      expect(reponse.body).to.have.length(4);
      expect(reponse.body[0]).to.include({ nom: 'Clavier', prix: 49.9 });
    });
  });
});
```

```powershell
# Lancer le test d'API : aucune page ne s'ouvre
npx cypress run --quiet --spec cypress/e2e/05-api.cy.js
```

**Comment lire le résultat.** `1 passing`, en moins d'une seconde. S'il échoue alors que tes tests simulés sont verts, le problème est du côté du serveur.

## 5. Exercices

1. Écris le test d'API du refus : mauvais mot de passe, code 401 et message `Identifiants incorrects`.
2. Sans connexion, `/api/moi` doit répondre 401.
3. Corrige cet objet de page : `bouton = cy.get('.btn')` dans une classe, avec une méthode qui fait `this.bouton.click({ force: true }); cy.wait(5000);`.

## 6. Solutions

**Exercice 1**

```javascript
it('refuse un mauvais mot de passe', () => {
  cy.request({
    method: 'POST',
    url: '/api/connexion',
    body: { email: 'testeur@example.com', mdp: 'mauvais' },
    failOnStatusCode: false,   // un 401 est attendu
  }).then((reponse) => {
    expect(reponse.status).to.equal(401);
    expect(reponse.body).to.deep.equal({ erreur: 'Identifiants incorrects' });
  });
});
```

Sans `failOnStatusCode: false`, `cy.request` échoue avant tes vérifications.

**Exercice 2**

```javascript
it('un inconnu reçoit 401', () => {
  cy.request({ url: '/api/moi', failOnStatusCode: false })
    .its('status').should('equal', 401);
});
```

**Exercice 3.** Une recherche rangée dans une propriété part trop tôt et ne se renouvelle pas. Écris une fonction, avec un nom visible : `payer: () => cy.getByRole('button', { name: 'Payer' }).click()`. Supprime `force` et la pause, puis vérifie le résultat dans le test.

```powershell
# Relancer tout le projet après tes ajouts
npx cypress run --quiet
```

**Comment lire le résultat.** Uniquement des `passing`. Sinon, reprends le premier fichier rouge et lis son message en entier.
