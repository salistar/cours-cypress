# 9. Commandes personnalisées et organisation du projet
> Ranger son code pour qu'une équipe puisse le lire, le corriger et le faire grandir sans douleur.

=== titre | Organiser son projet
Commandes, objets de page et règles d'équipe
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Dix tests, tout le monde sait les écrire. Trois cents tests, relus par huit personnes, c'est une autre histoire. Dans ce module, on apprend à ranger le code, pour que la suite reste agréable dans deux ans.

=== comparaison | Avant et après
## Sans organisation
- Le même sélecteur dans 40 fichiers
- La connexion recopiée partout
- Un bouton change : 40 corrections
- Personne n'ose toucher
## Avec organisation
- Un sélecteur écrit une seule fois
- Une commande de connexion
- Un bouton change : 1 correction
- Le test se lit comme une histoire
@@ Pourquoi organiser ? Parce que le code change, tout le temps.
@@[g] Sans organisation, on copie et on colle. C'est rapide la première semaine. Puis un développeur renomme un bouton, et quarante fichiers deviennent rouges. L'équipe passe la journée à corriger des tests, et finit par ne plus y croire.
@@[d] Avec une bonne organisation, le même changement demande une seule ligne. Et surtout, le test raconte ce que fait l'utilisateur, sans se perdre dans les détails techniques.

=== schema | Qui appelle qui ?
```mermaid
flowchart TD
  T["Tests : l'histoire et les vérifications"] --> P["Objets de page : les gestes d'un écran"]
  T --> C["Commandes : ce qui sert partout"]
  T --> D["Fixtures : les données"]
  P --> C
  C --> A["API et session"]
```
@@ Voici l'organisation que je te propose. Chaque étage a un seul travail.
@@[T] En haut, les tests. Ils racontent une histoire et portent les vérifications. On ne devrait presque pas y voir de sélecteurs.
@@[P] Ensuite, les objets de page. Chacun connaît un écran : ses éléments, et les gestes possibles.
@@[C,A] À côté, les commandes personnalisées. Elles contiennent ce qui sert partout, comme la connexion.
@@[D] Et les données restent dans leurs fichiers. Remarque le sens des flèches : elles descendent toujours. Une commande ne doit jamais connaître un test.

=== definition | La commande personnalisée
Commande personnalisée
Commande ajoutée à cy par ton projet, pour un geste répété qui a un sens métier.
Exemple : cy.seConnecter(email, mdp).
@@ Commençons par les commandes. Tu en as déjà utilisé plusieurs sans les écrire : « testid », « se connecter », « connexion rapide ».
@@ Une bonne commande porte un nom de métier. « Se connecter » est un bon nom. « Cliquer sur le bouton bleu puis attendre » n'en est pas un. Si tu n'arrives pas à lui trouver un nom court, c'est sans doute qu'elle fait trop de choses.

=== code | Écrire une commande
```js
// cypress/support/commands.js
Cypress.Commands.add('seConnecter', (email, mdp) => {
  cy.get('#email').type(email);
  cy.get('#mdp').type(mdp);
  cy.getByRole('button', { name: 'Se connecter' }).click();
});

// cypress/support/e2e.js : chargé avant chaque fichier de test
import './commands';
```
@@[2] On crée la commande avec « commands point add ». D'abord son nom, puis une fonction avec ses paramètres.
@@[3-5] À l'intérieur, trois gestes : remplir l'adresse, remplir le mot de passe, cliquer. Note qu'il n'y a pas de vérification du résultat. C'est volontaire : la même commande sert pour une connexion réussie et pour un refus. C'est le test qui décide de ce qui doit arriver.
@@[8-9] Et surtout, n'oublie pas l'import dans le fichier de support. Sans lui, tu liras « cy point se connecter is not a function ». C'est la panne numéro un avec les commandes.

=== code | Aider l'éditeur, donc aider l'équipe
```js
/**
 * Remplit et envoie le formulaire de connexion.
 * Ne vérifie pas le résultat : c'est le rôle du test.
 * @param {string} email
 * @param {string} mdp
 */
Cypress.Commands.add('seConnecter', (email, mdp) => {
  cy.get('#email').type(email);
  cy.get('#mdp').type(mdp);
  cy.getByRole('button', { name: 'Se connecter' }).click();
});
```
@@ Une commande partagée doit être compréhensible sans lire son code.
@@[1-6] Trois lignes de commentaire suffisent. Elles disent ce que fait la commande, et surtout ce qu'elle ne fait pas. C'est souvent la question que se pose un nouveau collègue.
@@[4-5] Les deux dernières lignes donnent le type des paramètres. Avec TypeScript, on va plus loin : on déclare la commande dans les types de Cypress, et l'éditeur la propose pendant la frappe. Une erreur de paramètre est alors soulignée tout de suite, avant même de lancer un test.

=== comparaison | add ou addQuery ?
## Commands.add
- Exécutée une seule fois
- Pour une action ou une suite de gestes
- seConnecter, connexionRapide
## Commands.addQuery
- Réessayée avec ses assertions
- Pour trouver un élément
- testid
- Ne modifie jamais la page
@@ Il existe deux façons d'ajouter une commande, et tu connais déjà la raison. C'est encore la différence entre agir et lire.
@@[g] « Add » crée une commande exécutée une fois. C'est ce qu'il faut pour une connexion.
@@[d] « Add query » crée une requête, que Cypress peut répéter. C'est ce qu'il faut pour trouver un élément. Si tu écrivais « testid » avec « add », ses vérifications perdraient une partie du réessai. Tu aurais des échecs rares et incompréhensibles, le pire genre d'échec.

=== definition | L'objet de page
Objet de page (Page Object)
Objet qui représente un écran : ses éléments et les gestes possibles. Les tests l'utilisent sans connaître les sélecteurs.
Image : la télécommande d'une télévision. Tu appuies, sans connaître les circuits.
@@ Deuxième outil de rangement : l'objet de page, ou « page object » en anglais. On le retrouve avec tous les outils de test, donc cette idée te servira partout.
@@ Pense à une télécommande. Tu appuies sur « volume plus », et tu ne sais pas ce qui se passe à l'intérieur. Si le fabricant change les circuits, ton geste reste le même. L'objet de page joue ce rôle entre ton test et l'écran.

=== code | Deux objets de page
```js
// cypress/pages/produits.js
export const produits = {
  ouvrir: () => cy.visit('/produits'),
  cartes: () => cy.testid('produit'),
  ajouter(nom, fois = 1) {
    for (let i = 0; i < fois; i++) {
      cy.getByRole('button', { name: `Ajouter ${nom}` }).click();
    }
  },
};

// cypress/pages/panier.js
export const panier = {
  ouvrir: () => cy.visit('/panier'),
  lignes: () => cy.testid('ligne'),
  total: () => cy.testid('total'),
};
```
@@ Voici les deux objets de notre boutique. Pas de classe compliquée : de simples objets suffisent.
@@[3-4] La page des produits sait s'ouvrir, et elle donne ses cartes.
@@[5-9] Elle sait aussi ajouter un produit, une ou plusieurs fois. Le nom du produit complète le nom du bouton.
@@[13-17] La page du panier donne ses lignes et son total.
@@[4,15-16] Un détail essentiel : chaque élément est une fonction. À chaque appel, elle fait une recherche toute neuve. Ne range jamais le résultat d'une recherche dans une propriété. Il serait lié à un seul moment, et il vieillirait très mal.

=== code | Le parcours complet devient lisible
```js
it('parcours : se connecter, acheter, vider', () => {
  cy.visit('/');
  cy.seConnecter(comptes.valide.email, comptes.valide.mdp);
  cy.location('pathname').should('equal', '/produits');

  produits.cartes().should('have.length', 4);
  produits.ajouter('Écran');
  produits.ajouter('Souris', 2);

  panier.ouvrir();
  panier.lignes().should('have.length', 2);
  panier.total().should('have.text', '228,80 €');
  panier.vider();
  cy.getByText('Votre panier est vide.').should('be.visible');
});
```
@@ Et voici la récompense. Lis ce test à voix haute.
@@[2-4] Je me connecte, et j'arrive sur la page des produits.
@@[6-8] Je vois quatre cartes. J'ajoute un écran, et deux souris.
@@[10-12] J'ouvre le panier. Il y a deux lignes, pour deux cent vingt-huit euros quatre-vingts.
@@[13-14] Je vide le panier, et il est vide. Même un chef de projet peut relire ce test et dire : oui, c'est bien notre règle. Les vérifications sont restées dans le test, pas dans les objets de page. Ainsi, on voit d'un coup d'œil ce qui est prouvé.

=== terminal | L'exécution réelle
```console
PS> npx cypress run --quiet --spec cypress/e2e/08-page-object.cy.js
Boutique TP : http://localhost:4302

  √ parcours complet : se connecter, acheter, vider

  1 passing (1s)
```
@@[4-6] Le parcours entier prend environ une seconde. C'est un bon candidat pour un contrôle rapide, qu'on appelle un « smoke test ». L'image vient de l'électronique : on branche l'appareil, et on regarde s'il fume. Quelques parcours vitaux, lancés à chaque changement, avant tout le reste.

=== schema | Étude de cas : un bouton est renommé
```mermaid
flowchart LR
  A["« Ajouter » devient « Acheter »"] --> B["Suite rouge"]
  B --> C{"Où est le nom ?"}
  C -->|dans 40 tests| D["40 corrections"]
  C -->|dans l'objet produits| E["1 correction"]
  E --> F["Suite verte"]
```
@@ Prenons un cas d'école. Le service marketing décide que le bouton « Ajouter » s'appellera désormais « Acheter ».
@@[A,B] Le lendemain matin, la suite est rouge. Et c'est normal : le nom faisait partie de ce qu'on vérifiait.
@@[C,D] Si le nom est écrit dans quarante tests, quelqu'un va faire un remplacement automatique, et il touchera aussi des endroits qu'il ne fallait pas toucher.
@@[E,F] Avec notre objet de page, on change un mot, dans un seul fichier. On relance, tout redevient vert. Cinq minutes, au lieu d'une demi-journée. Voilà, très concrètement, ce que rapporte l'organisation.

=== tableau | Commande, objet de page ou fonction ?
| Situation | Forme conseillée |
|---|---|
| Connexion, utilisée partout | Commande cy |
| Trouver par data-testid | Requête, addQuery |
| Gestes de l'écran Réservation | Objet de page |
| Calculer un prix avec taxe | Fonction ordinaire |
| Geste utilisé une seule fois | Rien : l'écrire dans le test |
@@ Comment choisir la bonne forme ? Voici ma règle.
@@[1,2] Ce qui sert partout devient une commande, ou une requête s'il s'agit de trouver un élément.
@@[3] Ce qui appartient à un seul écran va dans son objet de page.
@@[4] Un calcul n'a pas besoin de Cypress. Une fonction ordinaire suffit, et tu peux même la tester à part.
@@[5] Et la dernière ligne est la plus importante. Un geste utilisé une seule fois reste dans le test. Trop ranger, c'est aussi un défaut. Un lecteur ne devrait pas ouvrir cinq fichiers pour comprendre trois lignes.

=== code | Corriger un mauvais objet de page
```js
// Avant : quatre défauts en sept lignes
export class Panier {
  bouton = cy.get('.btn-primary');
  payer() {
    this.bouton.click({ force: true });
    cy.wait(5000);
    cy.get('.ok').should('exist');
  }
}

// Après
export const panier = {
  boutonPayer: () => cy.getByRole('button', { name: 'Payer' }),
  payer: () => panier.boutonPayer().click(),
};
```
@@ Faisons une revue de code ensemble. Voici un objet de page que l'on rencontre souvent, inventé pour l'exemple.
@@[3] Premier défaut : la recherche est rangée dans une propriété. Elle est lancée à la création de l'objet, parfois avant même l'ouverture de la page. Deuxième défaut : une classe de style.
@@[5-6] Troisième : un clic forcé, qui cache peut-être un vrai blocage. Quatrième : une pause fixe de cinq secondes.
@@[7] Et la vérification finale ne dit presque rien.
@@[11-14] La version corrigée tient en deux lignes. Un élément trouvé à la demande, un geste, et c'est tout. L'attente et la vérification seront dans le test, avec le vrai message attendu.

=== points | Découper les fichiers de test
- Un fichier par domaine : connexion, panier, recherche
- Des fichiers courts, quelques minutes au plus
- Un numéro ou un nom clair pour s'y retrouver
@@ Encore un mot sur les fichiers eux-mêmes, car le découpage a un effet sur la vitesse.
@@ Un fichier parle d'un seul sujet. Quand le panier change, tu sais lequel ouvrir.
@@ Garde-les courts. Plus tard, on répartira les fichiers entre plusieurs machines. Un fichier énorme ne se coupe pas en deux tout seul, et il fera attendre tout le monde.
@@ Et donne des noms simples. Un collègue doit trouver le bon fichier en dix secondes, sans te poser la question.

=== points | Les règles d'une équipe qui dure
- Un titre décrit un comportement, pas une technique
- Aucune pause fixe, aucun clic forcé sans explication
- Chaque test marche seul, et dans n'importe quel ordre
- Pas de it.only oublié dans le code partagé
- On a vu chaque test échouer au moins une fois
@@ L'organisation, ce n'est pas seulement des dossiers. Ce sont aussi des règles, écrites et partagées. En voici cinq.
@@ Un titre décrit un comportement. « Un produit épuisé ne peut pas être ajouté » est un bon titre. « Test bouton deux » n'aide personne.
@@ Pas de pause fixe, pas de clic forcé, sauf avec une raison écrite en commentaire.
@@ Chaque test marche seul. Pour le vérifier, lance-le isolé. S'il échoue, il dépend d'un autre.
@@ Le mot « only » lance un seul test. C'est très pratique pendant l'écriture, et dangereux si on l'oublie : toute la suite du fichier est ignorée, et tout paraît vert.
@@ Enfin, casse volontairement ce que ton test protège. S'il reste vert, il ne protège rien.

=== quiz | Où mettre cette vérification ?
Le total attendu est « 228,80 € ». Où écrire cette vérification ?
A. Dans l'objet de page du panier
B. Dans la commande seConnecter
C. Dans le test
Réponse : C
@@ Question. Tu veux vérifier que le total vaut deux cent vingt-huit euros quatre-vingts. Où places-tu cette vérification ? A, dans l'objet de page du panier. B, dans la commande de connexion. C, dans le test lui-même.
@@ Demande-toi qui connaît la bonne valeur.
@@ Réponse C. Cette valeur dépend des produits achetés dans ce test précis. L'objet de page doit seulement donner le total affiché. Si tu mets la valeur dedans, il ne servira plus qu'à un seul test. Quant à la commande de connexion, elle n'a aucune raison de connaître le panier. Chacun son métier.

=== exercice | À toi : améliorer l'objet panier
- Ajouter à l'objet panier un geste vider()
- Il clique sur le bouton « Vider le panier »
- Écrire un test qui ajoute une souris, vide, puis vérifie
- Les vérifications restent dans le test
@@ À toi. Ajoute un geste « vider » dans l'objet du panier, puis écris un test qui l'utilise. Attention à bien séparer le geste et la vérification.
@@ Mets la vidéo en pause, et essaie d'écrire le test sans aucun sélecteur dedans.

=== code | Correction et résumé
```js
// Dans cypress/pages/panier.js
vider: () => cy.getByRole('button', { name: 'Vider le panier' })
  .click(),

// Dans le test
it('vider le panier supprime tout', () => {
  produits.ouvrir();
  produits.ajouter('Souris');
  panier.ouvrir();
  panier.vider();

  cy.getByText('Votre panier est vide.').should('be.visible');
  cy.testid('compteur').should('have.text', '0');
});
```
@@[1-3] Le geste est dans l'objet de page. Une seule ligne, et le nom dit tout.
@@[6-10] Le test raconte l'histoire : j'ouvre, j'ajoute, j'ouvre le panier, je vide.
@@[12-13] Et il vérifie deux choses : le message, et le compteur revenu à zéro. Retiens la règle : une commande pour ce qui sert partout, un objet de page pour un écran, et les vérifications dans le test. Au prochain module, on descend d'un étage : tester une API sans page, et un composant tout seul.
