# 4. La file de commandes et les réessais
> Comprendre dans quel ordre Cypress exécute ton code, lire une valeur correctement, et savoir ce qui est réessayé.

=== titre | La file de commandes et les réessais
Le module qui débloque tout le reste
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Si tu ne devais suivre qu'un seul module, ce serait celui-ci. La plupart des erreurs de débutant avec Cypress viennent de deux idées mal comprises : la file, et le réessai.

=== code | Une surprise pour commencer
```js
it('le code JavaScript passe avant la file', () => {
  const ordre = [];
  ordre.push('A');
  cy.visit('/').then(() => ordre.push('C'));
  ordre.push('B');

  cy.then(() => {
    expect(ordre).to.deep.equal(['A', 'B', 'C']);
  });
});
```
@@ Regarde ce test. On note des lettres dans une liste, au fur et à mesure. À ton avis, dans quel ordre arrivent-elles ?
@@[3-5] En lisant de haut en bas, on dirait A, puis C, puis B. Le C est écrit avant le B.
@@[7-9] Eh bien non. Le résultat réel est A, B, C. Ce test a été exécuté, et il est vert. Le C arrive en dernier, alors qu'il est écrit au milieu. Pourquoi ? C'est tout l'objet de ce module.

=== definition | La file de commandes
File de commandes
Liste des commandes cy que ton test prépare. Cypress les exécute ensuite une par une, dans l'ordre, quand la fonction du test est terminée.
Image : une commande au restaurant. Tu dictes tout le menu, puis la cuisine prépare.
@@ Voici l'explication. Quand tu écris une commande Cypress, elle ne s'exécute pas tout de suite. Elle s'ajoute à une liste d'attente : la file.
@@ Imagine un restaurant. Tu dictes toute ta commande au serveur : une entrée, un plat, un dessert. À ce moment-là, rien n'est cuit. Le serveur part en cuisine, et les plats arrivent ensuite, un par un, dans l'ordre. Ton test, c'est la commande. Cypress, c'est la cuisine.

=== schema | Deux temps : remplir, puis exécuter
```mermaid
sequenceDiagram
  participant T as Ton test
  participant F as File
  participant P as Page
  T->>F: ajouter visit
  T->>F: ajouter get
  T->>F: ajouter click
  Note over T,F: la fonction est terminée
  F->>P: ouvrir la page
  F->>P: chercher, réessayer
  F->>P: cliquer
```
@@ Le voici en image. Premier temps : ton test ajoute ses commandes dans la file. Ouvrir, chercher, cliquer. Cela prend moins d'une milliseconde, et la page n'est même pas encore ouverte.
@@ Puis la fonction du test se termine. Et c'est là que tout commence. Deuxième temps : Cypress prend la première commande, l'exécute, attend qu'elle soit finie, puis passe à la suivante.
@@ Voilà pourquoi le B passait avant le C. Le B est du JavaScript ordinaire, exécuté tout de suite. Le C était rangé dans la file, derrière l'ouverture de la page.

=== code | L'erreur la plus courante
```js
// FAUX : compteur ne contient pas l'élément
const compteur = cy.testid('compteur');
expect(compteur.text()).to.equal('0');
```
@@ Cette idée explique l'erreur que tout le monde fait la première semaine.
@@[2] On écrit « const compteur égale », en pensant récupérer l'élément. Mais au moment où cette ligne passe, rien n'a encore été cherché. La variable contient juste un bon de commande, qu'on appelle un « chainable ».
@@[3] Alors, quand on demande son texte, ça casse.

=== terminal | Le message réel
```console
  1) const au lieu de then:
     TypeError: compteur.text is not a function
      at Context.eval (cypress/pannes/a.cy.js:5:18)
```
@@[2] Voici le message exact obtenu à l'exécution : « compteur point text is not a function ». Traduction : cette chose n'a pas de fonction « text ». Et c'est logique, un bon de commande n'a pas de texte.
@@[3] La ligne suivante donne le fichier, la ligne et la colonne. Quand tu vois « is not a function » juste après un « const », pense tout de suite à la file.

=== code | Trois écritures justes
```js
// 1. Utiliser la valeur dans then
cy.testid('compteur').invoke('text').then((texte) => {
  const avant = Number(texte);
  cy.getByRole('button', { name: 'Ajouter Souris' }).click();
  cy.testid('compteur').should('have.text', String(avant + 1));
});

// 2. La nommer avec un alias
cy.testid('compteur').invoke('text').as('vivant');
cy.get('@vivant').should('equal', '1');

// 3. Ne pas la récupérer du tout
cy.testid('compteur').should('have.text', '1');
```
@@ Alors, comment fait-on ? Il y a trois écritures correctes, selon le besoin.
@@[1-6] Première écriture : « then ». Quand Cypress arrive à cette étape, il te donne la valeur, et tu l'utilises à l'intérieur. Ici, on lit le compteur, on ajoute une souris, puis on vérifie qu'il a augmenté de un.
@@[8-10] Deuxième écriture : l'alias. On donne un nom à la valeur, puis on la relit avec une arobase devant.
@@[12-13] Troisième écriture, souvent la meilleure : ne rien récupérer. Si tu connais la valeur attendue, vérifie-la directement. Une seule ligne, facile à lire, et réessayée automatiquement.

=== comparaison | Alias vivant ou alias figé ?
## Alias normal
- .as('vivant')
- La recherche est refaite
- Donne la valeur actuelle
- Après un ajout : 1
## Alias figé
- .as('fige', { type: 'static' })
- La valeur est gardée
- Donne la valeur du début
- Après un ajout : 0
@@ L'alias cache une subtilité qui surprend. On crée deux alias sur le même compteur, puis on ajoute une souris.
@@[g] L'alias normal refait la recherche quand on le lit. Il affiche donc un, la valeur actuelle. C'est pratique pour un élément qui peut être redessiné.
@@[d] L'alias figé, avec le type « static », garde la valeur du moment où il a été créé. Il affiche zéro. C'est ce qu'il te faut pour comparer un avant et un après. Si tu oublies cette option, tu compares la valeur avec elle-même, et ton test ne vérifie plus rien.

=== points | Et await, alors ?
- Pas de await devant une commande cy
- Pas de fonction async pour un test Cypress
- async reste permis dans une tâche Node
@@ Si tu connais JavaScript, tu as envie d'écrire « await » devant chaque commande, comme dans Playwright. Résiste.
@@ Une commande Cypress n'est pas une promesse normale. L'essai a été fait, pour voir. Le message parle d'une cible nulle ou indéfinie, et n'explique pas du tout la vraie cause.
@@ Ne déclare donc pas ton test avec le mot « async ». La file s'occupe déjà de l'attente, c'est même tout son intérêt.
@@ La seule exception, c'est le code du côté Node, dans une tâche. Là, « async » et « await » sont parfaitement normaux.

=== definition | Le réessai
Réessai (retry-ability)
Cypress relance une lecture et sa vérification jusqu'à ce qu'elle soit vraie, ou jusqu'à la fin du délai : 4 secondes par défaut.
Exemple : attendre 4 produits, même s'ils arrivent après 400 millisecondes.
@@ Passons à la deuxième grande idée : le réessai. Une page web n'est pas instantanée. La liste des produits de notre boutique arrive après quatre dixièmes de seconde.
@@ Si Cypress regardait une seule fois, il verrait une page vide, et il échouerait. Alors il regarde, encore et encore, jusqu'à ce que la condition soit vraie. Dès que c'est bon, il continue. Il n'attend jamais plus que nécessaire, et il abandonne après quatre secondes.

=== schema | Une lecture et sa vérification
```mermaid
flowchart LR
  A["Lire la page"] --> B["Condition vraie ?"]
  B -->|oui| C["Continuer"]
  B -->|non| D["Reste-t-il<br/>du temps ?"]
  D -->|oui| A
  D -->|non| E["Échec,<br/>avec un message"]
```
@@[A,B,C] La boucle est très simple. Cypress lit la page, puis vérifie la condition. Si elle est vraie, on passe à la suite, immédiatement.
@@[D,A] Sinon, il reste du temps ? On relit la page, depuis le début de la chaîne. Si la liste a été redessinée entre-temps, Cypress trouve la nouvelle version.
@@[E] Et quand le délai est dépassé, le test échoue avec la phrase « timed out retrying ». Tu l'as déjà vue au module précédent. Maintenant, tu sais ce qu'elle raconte.

=== tableau | Réessayé, ou exécuté une seule fois ?
| Famille | Exemples | Réessayé ? |
|---|---|---|
| Requêtes | get, contains, getByRole, its | Oui |
| Assertions | should, and | Oui, avec la requête |
| Actions | click, type, select | Non, une seule fois |
| Autres | visit, request, task | Non |
| Lecture unique | then | Non |
@@ Tout n'est pas réessayé, et c'est heureux.
@@[1,2] Les requêtes lisent la page sans rien changer. On peut donc les répéter mille fois sans danger, avec leurs vérifications.
@@[3] Les actions, elles, sont faites une seule fois. Imagine un bouton « Payer » cliqué dix fois parce que la page est lente. Cypress attend que le bouton soit prêt, mais il ne clique qu'une fois.
@@[4,5] Ouvrir une page, appeler une API ou lancer une tâche : une seule fois aussi. Et surtout, retiens la dernière ligne. « Then » lit une fois, tout de suite, sans attendre.

=== code | should attend, then n'attend pas
```js
// Échoue : la liste n'est pas encore arrivée
cy.get('#liste').then(($liste) => {
  expect($liste.find('article')).to.have.length(4);
});

// Réussit : toute la fonction est réessayée
cy.get('#liste').should(($liste) => {
  expect($liste.find('article')).to.have.length(4);
});
```
@@ Voici deux tests presque identiques. Un seul mot change.
@@[1-4] Avec « then », le code s'exécute dès que la liste existe. Or le cadre de la liste existe tout de suite, mais il est vide. Ce code a été lancé, et le message est clair : zéro élément trouvé, quatre attendus.
@@[6-9] Avec « should », la même fonction est relancée jusqu'à ce que la vérification passe. Le test attend ses quatre produits, puis continue.
@@ La règle tient en une phrase. « Should » pour vérifier. « Then » pour utiliser une valeur, une fois qu'on est sûr qu'elle est là.

=== code | Une action termine la chaîne
```js
// Fragile : la page peut se redessiner après clear
cy.get('#q').clear().type('clavier').blur();

// Solide : chaque action repart d'une recherche fraîche
cy.get('#q').clear();
cy.get('#q').type('clavier');
cy.testid('produit').should('have.length', 1);
```
@@ De la différence entre lire et agir découle une bonne habitude : une action termine la chaîne.
@@[2] Sur cette ligne, on vide le champ, on tape, puis on sort du champ, le tout sans rechercher l'élément. Si le site redessine le champ après la première action, les suivantes travaillent sur un élément qui n'existe plus. Le message parle alors d'une page mise à jour pendant la commande.
@@[5-7] En séparant, chaque ligne retrouve le champ tel qu'il est maintenant. C'est un peu plus long à écrire, mais beaucoup plus stable. Beaucoup de tests dits capricieux guérissent avec ce simple changement.

=== terminal | Pas de commande dans should
```console
     CypressError: `cy.should()` failed because you invoked a
     command inside the callback. `cy.should()` retries the
     inner function, which would result in commands being added
     to the queue multiple times. Use `cy.then()` instead [...]

     The command invoked was:

       > `cy.wrap()`
```
@@ Attention à un piège. Puisque la fonction de « should » peut être relancée des dizaines de fois, tu ne dois rien y faire qui change la page.
@@[1-4] Ici, une commande Cypress a été mise exprès à l'intérieur. L'outil refuse, et il explique pourquoi : la commande serait ajoutée à la file plusieurs fois. Dans « should », on lit et on compare, rien d'autre. Pour agir, sors de la fonction, ou utilise « then ».

=== comparaison | Et si la bannière est là ?
## Décider selon la page
- if la bannière existe, la fermer
- Lit la page une seule fois
- Vert ou rouge selon la vitesse
## Rendre l'état certain
- Poser le cookie avant la visite
- La bannière ne vient jamais
- Un autre test vérifie la bannière
@@ Dernier cas délicat : les conditions. Une bannière de cookies apparaît parfois et gêne le clic. On a envie d'écrire : si elle est là, je la ferme.
@@[g] Le problème, c'est que ce « si » regarde la page à un seul instant. La bannière peut arriver cinquante millisecondes plus tard. Le test passe le lundi, et échoue le mardi.
@@[d] Un bon test ne devine pas, il décide. Pose le cookie de refus avant d'ouvrir la page : la bannière n'apparaît pas. Et écris un autre test, dédié à la bannière elle-même. L'état est connu, donc le résultat aussi.

=== quiz | Réessayé ou non ?
Le statut passe à « Expédiée » après deux secondes. Quelle ligne échoue ?
A. .should('have.text', 'Expédiée')
B. .then(($s) => expect($s.text()).to.equal('Expédiée'))
C. .invoke('text').should('equal', 'Expédiée')
Réponse : B
@@ Question. À l'écran, un statut devient « Expédiée » après deux secondes. Une seule de ces lignes échoue. La A utilise « should ». La B utilise « then », avec une comparaison à l'intérieur. La C lit le texte, puis utilise « should ».
@@ Cherche la ligne qui ne lit la page qu'une seule fois.
@@ C'est la B. « Then » compare tout de suite, alors que le statut n'a pas encore changé. La A réessaie pendant quatre secondes, donc elle passe. La C aussi : lire un texte avec « invoke » est une requête, et toute la chaîne est relancée ensemble.

=== exercice | À toi : prévoir l'ordre
- Dans quel ordre ces quatre lettres s'affichent-elles ?
- console.log('A') ; puis cy.wrap('B') suivi de then qui l'affiche
- console.log('C') ; puis cy.wrap('D') suivi de then qui l'affiche
- Écris ta réponse avant de tester
@@ À toi. Un test affiche A directement, puis B dans un « then », puis C directement, puis D dans un « then ». Dans quel ordre les lettres apparaissent-elles dans la console ?
@@ Mets la vidéo en pause et écris ta réponse sur un papier.

=== schema | Correction, et résumé
```mermaid
flowchart LR
  subgraph J["Tout de suite : JavaScript"]
    A["A"] --> C["C"]
  end
  subgraph F["Ensuite : la file"]
    B["B"] --> D["D"]
  end
  C --> B
```
@@[A,C] La réponse est A, C, B, D. D'abord les deux lignes de JavaScript ordinaire, exécutées pendant que la file se remplit.
@@[B,D] Puis la file se déroule, dans l'ordre : B, et enfin D.
@@ Résumons. Tes commandes remplissent une file, qui s'exécute ensuite. Une valeur se lit dans « then », dans « should », ou par un alias. Pas de « await », et pas de « const » pour garder un résultat. Les lectures sont réessayées, les actions non. Au prochain module, on met cela en pratique avec les actions et les assertions, sur un vrai panier d'achat.
