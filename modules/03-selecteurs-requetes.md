# 3. Trouver les bons éléments : sélecteurs et requêtes
> Choisir un sélecteur qui résiste aux changements, et lire les messages quand Cypress ne trouve rien ou trouve trop.

=== titre | Trouver les bons éléments
Rôle, texte, attribut de test : choisir ce qui résiste
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Un test fragile commence presque toujours par un mauvais sélecteur. Dans ce module, tu vas apprendre à désigner un élément de façon claire, et surtout durable.

=== definition | Un sélecteur, c'est quoi ?
Sélecteur
Expression qui désigne un ou plusieurs éléments de la page.
Exemple : #email désigne l'élément dont l'identifiant est « email ».
@@ Un sélecteur, c'est une adresse dans la page. Quand tu dis « le bouton bleu en bas à droite », ton collègue comprend. Mais si demain le bouton devient vert et monte en haut, ta phrase devient fausse. Un bon sélecteur ne dépend ni de la couleur, ni de la position. Il dépend de ce que l'élément est, ou d'une marque posée exprès pour le test.

=== code | Le code HTML d'une carte produit
```html
<article class="carte" data-testid="produit">
  <h2>Clavier</h2>
  <span>49,90 €</span>
  <button aria-label="Ajouter Clavier" data-id="1">
    Ajouter
  </button>
</article>
```
@@ Pour choisir, il faut regarder le code de la page. Voici celui d'un produit de notre boutique, en HTML, le langage qui décrit le contenu d'une page web.
@@[1] La carte entière est un article. Elle porte une classe, utilisée pour le style, et un attribut « data testid », posé uniquement pour les tests.
@@[2-3] À l'intérieur, un titre et un prix, sans aucune marque particulière.
@@[4-6] Et un bouton. Il affiche « Ajouter », mais son nom accessible est « Ajouter Clavier ». C'est ce nom qu'un lecteur d'écran annonce à une personne aveugle. Pour le voir, fais un clic droit sur l'élément, puis « Inspecter ».

=== tableau | Cinq façons de chercher
| Commande | Cherche par | Exemple |
|---|---|---|
| cy.getByRole | rôle et nom | 'button', { name: 'Ajouter Clavier' } |
| cy.getByLabelText | étiquette d'un champ | 'E-mail' |
| cy.getByText | texte entier | 'Votre panier est vide.' |
| cy.contains | sélecteur et bout de texte | 'h2', 'Clavier' |
| cy.get | sélecteur CSS | '[data-testid=produit]' |
@@ Cypress propose cinq façons principales de chercher. Elles ne servent pas dans les mêmes cas.
@@[1] La première cherche par rôle et par nom. Le rôle dit ce qu'est l'élément : un bouton, un lien, un titre. Cette commande existe depuis la version seize point deux.
@@[2,3] Les deux suivantes cherchent une étiquette de champ, ou un texte affiché. Elles sont arrivées en seize point sept. Attention, elles demandent le texte entier.
@@[4] La commande « contains » accepte une partie du texte. Elle est pratique, et elle existe depuis très longtemps.
@@[5] Enfin, « get » utilise un sélecteur CSS, la même syntaxe que les feuilles de style. Dans un projet plus ancien, tu verras surtout « get » et « contains ».

=== comparaison | Fragile ou solide ?
## Fragile
- cy.get('.btn-primary')
- cy.get('button')
- cy.get('div > ul > li:nth-child(3)')
- Un identifiant généré
## Solide
- getByRole avec un nom
- getByLabelText pour un champ
- Attribut data-testid ou data-cy
- Une expression courte et lisible
@@ Voyons ce qui casse, et ce qui tient.
@@[g] À gauche, les mauvaises idées. Une classe de style change dès que le graphiste change la couleur. Le mot « button » tout seul en trouve plusieurs. Et un long chemin dans la page casse au moindre déplacement. Ces tests deviennent rouges alors que l'application marche. On appelle cela un faux positif.
@@[d] À droite, les bonnes idées. Le rôle et le nom décrivent ce que voit l'utilisateur. L'étiquette prouve en plus que le champ est bien relié à son texte. L'attribut de test, lui, ne bouge que si quelqu'un le décide. La documentation officielle conseille ce type d'attribut comme choix sûr.

=== schema | Comment choisir ?
```mermaid
flowchart LR
  A["Le texte compte-t-il<br/>pour ce test ?"] -->|oui| B["L'élément<br/>a-t-il un rôle ?"]
  A -->|non| C["Peut-on<br/>ajouter un attribut ?"]
  B -->|oui| D["getByRole et name"]
  B -->|non| E["getByText ou contains"]
  C -->|oui| F["data-testid"]
  C -->|non| G["Attribut stable : name, type"]
```
@@ Comment décider en dix secondes ? Pose-toi une seule question : si le texte change, est-ce que mon test doit échouer ?
@@[A,B,D,E] Si oui, le texte fait partie du contrat. Par exemple, un bouton de commande dont le libellé est imposé. Prends le rôle et le nom, ou le texte s'il n'y a pas de rôle.
@@[C,F] Si non, le texte est un détail. Une équipe qui traduit son site en cinq langues ne veut pas cinq versions du même test. Demande alors un attribut de test au développeur. C'est une ligne de code, et une conversation de deux minutes.
@@[G] Et si tu ne peux rien ajouter, cherche un attribut qui ne bouge pas, comme le nom ou le type d'un champ.

=== code | Chercher à l'intérieur d'un élément
```js
it('la souris coûte 19,90 €', () => {
  cy.visit('/produits');

  // Garder la carte qui contient « Souris », puis travailler dedans
  cy.contains('[data-testid=produit]', 'Souris').within(() => {
    cy.getByText('19,90 €').should('be.visible');
    cy.get('button').should('be.enabled');
  });
});
```
@@ Un cas très fréquent : la page contient quatre cartes identiques, et tu veux vérifier la bonne.
@@[5] D'abord, on trouve la carte qui contient le mot « Souris ». Puis « within » limite toutes les recherches suivantes à cette carte. Within veut dire « à l'intérieur ».
@@[6-7] Maintenant, chercher « button » n'est plus dangereux. Il n'y en a qu'un seul dans la carte. On vérifie le prix, et on vérifie que le bouton est actif.
@@ L'erreur classique serait de prendre le deuxième élément de la liste. Ça marche aujourd'hui, puis quelqu'un trie les produits par prix, et ton test contrôle le casque sans le savoir.

=== code | Un champ se trouve par son étiquette
```html
<!-- Bien relié : l'étiquette désigne le champ -->
<label for="email">E-mail</label>
<input id="email" type="email">

<!-- Mal relié : un simple texte posé à côté -->
<span>Ville</span>
<input name="ville">
```
@@ Prenons un exemple avec les champs, car il cache un bénéfice inattendu.
@@[2-3] En haut, l'étiquette et le champ sont reliés : la valeur « for » reprend l'identifiant du champ. La recherche par étiquette, avec le texte « E-mail », fonctionne.
@@[6-7] En bas, le mot « Ville » est juste posé à côté. À l'œil, c'est pareil. Mais Cypress ne trouvera rien, et un lecteur d'écran non plus. Ton test vient de découvrir un défaut d'accessibilité.
@@ Que faire ? Ne contourne pas en silence. Signale-le au développeur : la correction tient en un mot dans le code. En attendant, utilise l'attribut « name », avec un commentaire qui explique pourquoi. Bien choisir ses sélecteurs, c'est aussi une façon de contrôler la qualité de la page.

=== code | Créer sa propre requête
```js
// cypress/support/commands.js
// Trouver un élément par data-testid : cy.testid('total')
Cypress.Commands.addQuery('testid', (nom) => {
  const chercher = cy.now('get', `[data-testid="${nom}"]`);
  return (sujet) => chercher(sujet);
});

// Dans un test
cy.testid('total').should('have.text', '119,70 €');
```
@@ Écrire à chaque fois l'attribut complet, c'est long. On crée donc une petite requête à nous, qu'on appelle « testid ».
@@[3] On utilise « add query ». Le mot « query » veut dire requête : une lecture de la page que Cypress peut répéter sans danger. C'est important, et on verra pourquoi au module suivant.
@@[4-5] La première ligne prépare la recherche. La fonction renvoyée est appelée à chaque essai.
@@[9] Dans les tests, on écrit simplement le nom. C'est plus court, et si l'équipe change d'attribut un jour, une seule ligne sera à modifier.

=== image | Le journal compte pour toi
captures/journal-recherche.png
Le nombre d'éléments trouvés est affiché à droite de chaque ligne
@@ Revenons au journal, avec un regard neuf.
@@[1,37,33,5] À la ligne deux, notre requête « testid ». À droite, dans un petit carré, le chiffre quatre. C'est le nombre d'éléments trouvés. Prends l'habitude de le regarder.
@@[1,62,33,10] Plus bas, la même recherche, après avoir tapé dans le champ. Il n'y a plus de chiffre, car un seul élément correspond. Si tu attends un bouton et que tu lis douze, ton sélecteur est trop large, même si le test est encore vert.

=== terminal | Panne : l'élément est introuvable
```console
  1) ajouter un clavier:
     AssertionError: Timed out retrying after 4000ms:
     Expected to find an accessible native element with the
     role "button" and name "Ajouter le clavier", but never did.

Here are the accessible roles that were found, with the
accessible name of each element:

  - link: "Connexion", "Produits", "Panier (0)"
  - heading: "Produits", "Clavier", "Souris", "Écran", "Casque"
  - searchbox: "Rechercher"
  - button: "Ajouter Clavier", "Ajouter Souris",
            "Ajouter Écran", "Ajouter Casque"
```
@@ Provoquons un échec. Le test demande le bouton « Ajouter le clavier ». Voici la réponse réelle, coupée pour tenir à l'écran.
@@[2-4] Cypress a réessayé pendant quatre secondes, puis il a abandonné. Il rappelle exactement ce qu'il cherchait : un bouton, avec ce nom.
@@[9-13] Et voici le plus utile. Il liste les rôles et les noms présents dans la page. À la ligne « button », on lit « Ajouter Clavier », sans l'article. Voilà le bon nom.
@@ Beaucoup de débutants augmentent le délai d'attente à dix ou vingt secondes. Ça ne servirait à rien. Le bouton est là depuis le début, sous un autre nom.

=== terminal | Panne : trop d'éléments
```console
PS> npx cypress run --quiet `
      --config-file cypress.debogage.config.js `
      --spec cypress/debogage/04-selecteur-ambigu.cy.js

  1) ajouter le premier produit venu:
     CypressError: `cy.click()` can only be called on a single
     element. Your subject contained 4 elements. Pass
     `{ multiple: true }` if you want to [...]
```
@@ Deuxième panne, à l'opposé : on trouve trop. Le test demandait de cliquer sur « button », sans autre précision.
@@[6-7] Cypress refuse. Un clic s'adresse à un seul élément, et il en a trouvé quatre. C'est une protection : sinon, quel produit aurait été ajouté ?
@@[8] Le message propose l'option « multiple ». Ne la prends pas par réflexe. Elle cliquerait sur les quatre boutons. De même, prendre le premier élément cache le problème. La bonne réponse, c'est un sélecteur plus précis, avec le nom du produit.

=== points | Pièges du texte exact
- Le lien du panier s'appelle « Panier (0) », pas « Panier »
- Une expression comme /Panier/ accepte une partie du nom
- have.text compare tout, espaces compris
- contain.text accepte un morceau
@@ Quelques pièges avec les textes, parce qu'ils font perdre beaucoup de temps.
@@ Dans notre menu, le lien s'appelle « Panier », suivi du nombre d'articles. Si tu demandes exactement « Panier », Cypress ne trouve rien.
@@ La solution est une expression régulière. C'est un motif écrit entre deux barres obliques. Ici, il accepte tout nom qui contient le mot « Panier ».
@@ Même idée pour les vérifications. « Have text » compare le texte entier. Une espace en trop, et c'est un échec.
@@ Si seule une partie t'intéresse, utilise « contain text ». Mais reste précis : chercher le chiffre un dans une page, c'est presque toujours le trouver.

=== quiz | Quel sélecteur choisir ?
L'équipe va traduire le site en anglais. Comment désigner le total du panier ?
A. cy.getByText('Total')
B. cy.get('.montant-gras')
C. cy.testid('total')
Réponse : C
@@ Question. Ton équipe va bientôt traduire le site en anglais. Tu veux vérifier le montant total du panier. Quel sélecteur choisis-tu ? A, le texte « Total ». B, la classe « montant gras ». C, l'attribut de test nommé « total ».
@@ Pose-toi la question magique : si le texte change, le test doit-il échouer ?
@@ Réponse C. Le montant est l'objet du test, pas le mot « Total ». L'attribut survit à la traduction. La réponse A casserait dès la version anglaise. La réponse B dépend du style : le jour où le montant n'est plus en gras, la classe disparaît, et ton test tombe pour une question de décoration.

=== exercice | À toi : naviguer avec le menu
- Cliquer sur « Produits », puis « Panier », puis « Connexion »
- Vérifier à chaque fois le titre de l'onglet
- N'utiliser que cy.getByRole pour les liens
- Attention au nom complet du lien du panier
@@ À toi. Écris un test qui clique sur les trois liens du menu et vérifie, à chaque fois, le titre de l'onglet. Le rôle d'un lien s'écrit « link ». Et n'oublie pas le piège du panier.
@@ Mets la vidéo en pause, écris ton test et lance-le. La correction arrive juste après.

=== code | Correction
```js
it('le menu mène aux trois pages', () => {
  cy.visit('/');

  cy.getByRole('link', { name: 'Produits' }).click();
  cy.title().should('equal', 'Produits | Boutique TP');

  // Le nom complet est « Panier (0) »
  cy.getByRole('link', { name: /Panier/ }).click();
  cy.title().should('equal', 'Panier | Boutique TP');

  cy.getByRole('link', { name: 'Connexion' }).click();
  cy.title().should('equal', 'Connexion | Boutique TP');
});
```
@@[4-5] Voici la correction. Premier lien, on clique, puis on vérifie le titre de l'onglet. Vérifier après chaque clic est important : c'est la preuve que la page a vraiment changé.
@@[7-9] Pour le panier, on utilise l'expression entre barres obliques. Avec le nom exact « Panier », ce test échouerait.
@@[11-12] Et on revient à la connexion. Ce corrigé a été exécuté : il passe en moins d'une demi-seconde.

=== schema | Le bon ordre de recherche
```mermaid
flowchart LR
  A["Rôle et nom"] --> B["Étiquette ou texte"]
  B --> C["Attribut de test"]
  C --> D["Attribut stable"]
  D --> E["Classe de style : à éviter"]
```
@@[A,B,C] Pour finir, voici l'ordre à garder en tête. Rôle et nom d'abord, puis étiquette ou texte, puis attribut de test. Ces trois-là couvrent presque tous tes besoins.
@@[D,E] La classe de style reste le dernier recours. Et souviens-toi : regarde toujours combien d'éléments ton sélecteur trouve. Au prochain module, on entre dans le cœur de Cypress : la file de commandes et les réessais. C'est là que tout devient clair.
