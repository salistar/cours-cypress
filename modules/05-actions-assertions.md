# 5. Agir et vérifier : actions et assertions
> Simuler les gestes d'un utilisateur, écrire des vérifications qui prouvent vraiment quelque chose, et comprendre un clic refusé.

=== titre | Agir et vérifier
Des gestes d'utilisateur, et des preuves
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Tu sais trouver un élément, et tu sais dans quel ordre Cypress travaille. Maintenant, on agit et on vérifie. Notre terrain de jeu : le panier de la Boutique TP.

=== schema | Préparer, agir, vérifier
```mermaid
flowchart LR
  A["Préparer : ouvrir la page"] --> B["Agir : cliquer, taper"]
  B --> C["Vérifier : ce que voit l'utilisateur"]
```
@@ Tout bon test a trois temps, toujours dans le même ordre.
@@[A] Préparer : on met l'application dans un état connu. Ici, on ouvre la page des produits, avec un panier vide.
@@[B] Agir : on fait un geste d'utilisateur, un seul si possible. Si ton test contient quinze actions, il en cache sans doute plusieurs.
@@[C] Vérifier : on contrôle le résultat visible. Sans cette étape, tu n'as pas un test, tu as une visite guidée. Le navigateur se promène, et personne ne regarde.

=== tableau | Les actions du quotidien
| Geste | Commande |
|---|---|
| Taper du texte | .type('Rabat') |
| Appuyer sur Entrée | .type('clavier{enter}') |
| Vider un champ | .clear() |
| Choisir dans une liste | .select('Maroc') |
| Cocher une case | .check() |
| Changer de champ au clavier | cy.press(Cypress.Keyboard.Keys.TAB) |
@@ Voici les gestes dont tu auras besoin presque chaque jour.
@@[1,2] « Type » tape du texte, lettre par lettre. Le mot « enter », entre accolades, appuie sur la touche Entrée. C'est utile pour vérifier qu'un formulaire marche sans souris.
@@[3,4,5] « Clear » vide un champ, « select » choisit dans une liste déroulante, et « check » coche une case.
@@[6] « Press » envoie une vraie touche du clavier, comme la tabulation. Les autres actions simulent des événements en JavaScript. Et note bien qu'il n'existe pas de commande « hover », pour le survol de la souris. C'est une limite connue.

=== schema | Avant chaque clic, des contrôles
```mermaid
flowchart LR
  A["Faire défiler jusqu'à l'élément"] --> B{"Visible et actif ?"}
  B -->|non| R["Réessayer"]
  B -->|oui| C{"A-t-il fini de bouger ?"}
  C -->|non| R
  C -->|oui| D{"Est-il couvert ?"}
  D -->|oui| R
  D -->|non| E["Cliquer"]
```
@@ Quand tu demandes un clic, Cypress ne clique pas bêtement. Il se demande : un vrai utilisateur pourrait-il le faire ?
@@[A,B] Il fait défiler la page, puis vérifie que l'élément est visible et actif.
@@[C,D] Ensuite, il attend la fin d'une animation, et vérifie que rien ne le recouvre. Un voile gris pendant un chargement, par exemple.
@@[R] Si un contrôle échoue, il réessaie, pendant quatre secondes au plus.
@@[E] Et seulement après, il clique. Une seule fois.

=== image | Un clic refusé, en vrai
captures/journal-bouton-couvert.png
Un voile couvre la page : le clic échoue (échec provoqué)
@@ Pour cet essai, on a posé exprès un voile transparent sur toute la page, comme un écran de chargement qui ne disparaît jamais.
@@[38,43,56,43] À droite, les quatre produits sont bien là. À l'œil, on pourrait croire que tout fonctionne.
@@[1,87,34,6] À gauche, la dernière ligne du journal est rouge : le clic a échoué. Et c'est une excellente nouvelle. Un vrai utilisateur serait bloqué lui aussi. Ton test vient de trouver un défaut.

=== terminal | Lire le message
```console
CypressError: Timed out retrying after 1500ms:
`cy.click()` failed because this element:

`<button aria-label="Ajouter Clavier" data-id="1">Ajouter</button>`

is being covered by another element:

`<div class="voile" style="position: fixed; [...]"></div>`

Fix this problem, or use {force: true} to disable
error checking.
```
@@[1-4] Le message nomme le bouton visé. Ici, le délai était réduit à une seconde et demie pour aller plus vite.
@@[6-8] Puis il nomme le coupable : un bloc, avec la classe « voile ». Tu peux copier cette ligne dans un ticket. Le développeur saura tout de suite où chercher.
@@[10-11] Et il propose l'option « force ». Méfie-toi. Elle saute tous les contrôles. Ton test devient vert, mais l'utilisateur, lui, reste bloqué. Dans une équipe, demande une explication écrite pour chaque clic forcé.

=== tableau | Les assertions à connaître
| Besoin | Assertion |
|---|---|
| Visible, absent | 'be.visible', 'not.exist' |
| Texte entier, morceau | 'have.text', 'contain.text' |
| Nombre d'éléments | 'have.length', 4 |
| Bouton bloqué, actif | 'be.disabled', 'be.enabled' |
| Valeur d'un champ | 'have.value', 'Rabat' |
| Adresse de la page | cy.location('pathname').should('equal', …) |
@@ Une assertion est une vérification qui fait échouer le test si elle est fausse. Tu n'as pas besoin de les connaître toutes. Ces six lignes couvrent l'essentiel.
@@[1,2] Un élément est visible ou absent. Son texte est exact, ou contient un morceau.
@@[3,4] On compte des éléments. On vérifie qu'un bouton est bloqué ou actif.
@@[5,6] On lit la valeur d'un champ, et on contrôle l'adresse de la page. Celle-ci est très utile après une connexion : elle prouve qu'on est vraiment arrivé au bon endroit.

=== comparaison | should ou expect ?
## should
- S'accroche à une commande cy
- Réessaie pendant 4 secondes
- Pour tout ce qui est à l'écran
## expect
- Compare deux valeurs tout de suite
- Ne réessaie pas tout seul
- Dans then, ou dans une fonction de should
@@ Tu verras deux écritures dans les projets : « should » et « expect ». Elles ne se remplacent pas.
@@[g] « Should » s'accroche à une commande. Elle profite du réessai. C'est ton choix par défaut pour l'écran.
@@[d] « Expect » compare deux valeurs, immédiatement. Tu l'utilises quand tu as déjà la valeur en main, par exemple la réponse d'une API. Et si tu places « expect » dans la fonction d'un « should », toute la fonction est réessayée. Tu as alors le meilleur des deux.

=== code | Le panier, premier test
```js
describe('Panier', () => {
  beforeEach(() => {
    cy.visit('/produits');
  });

  it('ajouter un produit met le compteur à 1', () => {
    cy.getByRole('button', { name: 'Ajouter Clavier' }).click();

    cy.get('[role=status]')
      .should('have.text', 'Clavier ajouté au panier.');
    cy.testid('compteur').should('have.text', '1');
  });
});
```
@@ Écrivons maintenant une vraie suite pour le panier.
@@[1] Le mot « describe » regroupe des tests qui parlent du même sujet.
@@[2-4] « Before each » s'exécute avant chaque test du groupe. Ici, il ouvre la page des produits. Cypress a aussi vidé la page, les cookies et le stockage local : le panier est donc vide, à chaque fois.
@@[6-7] On ajoute un clavier.
@@[9-11] Et on vérifie deux choses : le message que lit l'utilisateur, et le compteur du menu. Pourquoi les deux ? Parce que le message pourrait s'afficher alors que le panier n'a pas changé.

=== code | Un calcul, et un produit épuisé
```js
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

  cy.testid('ligne').should('have.length', 2);
  cy.testid('total').should('have.text', '119,70 €');
});
```
@@ Deux autres cas, plus intéressants.
@@[1-5] Pour le casque épuisé, on ne clique pas. Un clic attendrait que le bouton devienne actif, puis échouerait. On vérifie donc l'état : désactivé, avec le texte « Épuisé ». Le mot « and » ajoute simplement une vérification.
@@[7-12] Pour le total, on ajoute deux claviers et une souris, puis on ouvre le panier.
@@[8] Regarde le commentaire. Deux fois quarante-neuf euros quatre-vingt-dix, plus dix-neuf euros quatre-vingt-dix, font cent dix-neuf euros soixante-dix. Ce calcul se fait à la main, avant de lancer le test.
@@[14-15] Ne recopie jamais le résultat affiché à l'écran. Si le site se trompe, tu recopierais son erreur, et ton test la protégerait pour toujours.

=== image | La preuve en image
captures/cy-panier-rempli.png
Le panier rempli, photographié par cy.screenshot
@@[7,24,86,23] Voici ce que Cypress voyait à ce moment-là. Deux lignes : deux claviers, et une souris.
@@[6,50,14,6] Et le total, cent dix-neuf euros soixante-dix. Cette image vient de la commande « screenshot ». Elle est utile pour un rapport ou pour une discussion, mais elle ne remplace jamais une assertion. Une photo ne fait pas échouer un test.

=== code | Vérifier une liste entière
```js
it('chercher « s » donne la souris et le casque', () => {
  cy.visit('/produits');
  cy.testid('produit').should('have.length', 4);
  cy.get('#q').type('s');

  cy.get('#liste').should(($liste) => {
    const noms = [...$liste.find('h2')].map((h2) => h2.textContent);
    expect(noms).to.deep.equal(['Souris', 'Casque']);
  });
});
```
@@ Parfois, compter ne suffit pas. On cherche la lettre S dans notre boutique. Deux produits doivent rester, mais lesquels ?
@@[3] D'abord, on attend les quatre produits. Sans cette ligne, on pourrait taper avant leur arrivée.
@@[6-7] Ensuite, on lit tous les titres affichés, et on les range dans une liste.
@@[8] Puis on compare la liste entière : souris, puis casque, dans cet ordre. « Deep equal » veut dire que le contenu doit être identique, élément par élément. Un produit en trop, un nom manquant, un mauvais ordre : le test le verra. Et comme c'est un « should », tout est réessayé jusqu'à ce que la page soit prête.

=== comparaison | Preuve faible, preuve forte
## Trop faible
- L'adresse contient « / »
- Le panier existe
- L'erreur n'existe pas
- Aucune vérification après le clic
## Solide
- L'adresse est /panier
- Le panier a 2 lignes
- Un signe de réussite, puis pas d'erreur
- Le résultat métier : 119,70 €
@@ Un test peut être vert et ne rien prouver. Comparons.
@@[g] À gauche, des vérifications qui ne peuvent presque jamais échouer. Toute adresse contient une barre oblique. Et vérifier qu'une erreur n'existe pas, tout de suite après un clic, réussit aussi quand l'erreur n'est pas encore arrivée.
@@[d] À droite, chaque vérification a une valeur précise. Et pour une absence, on attend d'abord un signe positif, comme un message de réussite. Ensuite seulement, on vérifie que l'erreur n'est pas là.

=== code | Prouver un refus
```js
it('refusée avec un mauvais mot de passe', () => {
  cy.visit('/');
  cy.seConnecter('testeur@example.com', 'mauvais');

  cy.get('[role=alert]')
    .should('have.text', 'E-mail ou mot de passe incorrect.');

  // Toujours sur la page de connexion : on n'est pas entré
  cy.location('pathname').should('equal', '/');
});
```
@@ Même raisonnement avec une connexion refusée. La commande « se connecter » est une commande à nous, qu'on écrira au module neuf.
@@[5-6] On vérifie d'abord le message d'erreur, celui que lit l'utilisateur.
@@[8-9] Puis on vérifie qu'on est resté sur la page de connexion. Sans cette ligne, un site qui affiche l'erreur mais laisse quand même entrer passerait le test. Or c'est exactement le défaut le plus grave qu'on puisse imaginer ici.

=== code | Quand le navigateur bloque lui-même
```js
it('bloquée quand les champs sont vides', () => {
  cy.intercept('POST', '/api/connexion').as('connexion');
  cy.visit('/');
  cy.getByRole('button', { name: 'Se connecter' }).click();

  cy.get('#email:invalid')
    .should('have.prop', 'validity')
    .its('valueMissing').should('be.true');

  cy.get('@connexion.all').should('have.length', 0);
});
```
@@ Autre situation fréquente : on clique sur « Se connecter » sans rien remplir. Une petite bulle apparaît, « veuillez renseigner ce champ ».
@@[6-8] Cette bulle appartient au navigateur, pas à la page. Si tu cherches son texte, tu ne trouveras rien. On interroge donc le champ : il est invalide, parce que sa valeur manque.
@@[2,10] Et on vérifie qu'aucun appel n'est parti vers le serveur. La commande « intercept » surveille le réseau, et on compte zéro appel. C'est une double preuve : l'utilisateur est prévenu, et le serveur n'est pas dérangé. Le réseau, c'est justement le sujet du prochain module.

=== points | Bien utiliser le temps
- Délai par défaut : 4 secondes par commande
- Allonger à un seul endroit : { timeout: 20000 }
- Jamais de cy.wait(3000) pour « être sûr »
- Attendre un signe : texte, adresse, réponse réseau
@@ Un mot sur le temps, car c'est là que naissent les tests lents.
@@ Cypress attend déjà quatre secondes, si besoin. Dans la plupart des cas, tu n'as rien à ajouter.
@@ Un rapport long à produire ? Allonge le délai sur cette seule ligne. Pas dans toute la configuration, sinon chaque vrai échec deviendra très lent.
@@ Et la pause fixe, « wait trois mille » ? Trop longue quand tout va bien, trop courte quand le serveur est fatigué. Elle a tous les défauts.
@@ Attends plutôt ce que tu attends vraiment : un texte, une adresse, ou une réponse du serveur.

=== quiz | Que vaut ce test ?
Après un clic sur « Vider le panier », quelle vérification est la plus solide ?
A. cy.testid('panier').should('exist')
B. cy.get('.erreur').should('not.exist')
C. Le texte « Votre panier est vide. » et le compteur à 0
Réponse : C
@@ Question. L'utilisateur clique sur « Vider le panier ». Quelle vérification choisis-tu ? A, le panier existe. B, aucune erreur n'existe. C, le message « Votre panier est vide » est visible, et le compteur affiche zéro.
@@ Demande-toi laquelle échouerait si le bouton ne faisait rien du tout.
@@ C'est la C. Elle contrôle le résultat à deux endroits. La A resterait verte même si le bouton était cassé. La B aussi : pas d'erreur ne veut pas dire que ça marche. Garde cette astuce : pour juger un test, imagine la fonction en panne, et demande-toi s'il deviendrait rouge.

=== exercice | À toi : le panier survit-il ?
- Ajouter un écran au panier
- Recharger la page avec cy.reload()
- Vérifier que le compteur vaut toujours 1
- Question bonus : pourquoi faut-il vérifier avant le rechargement ?
@@ À toi. Ajoute un écran, recharge la page, et vérifie que le compteur vaut toujours un. Et réfléchis à la question bonus.
@@ Mets la vidéo en pause, écris ton test, puis reviens pour la correction.

=== code | Correction et résumé
```js
it('le panier survit au rechargement', () => {
  cy.visit('/produits');
  cy.getByRole('button', { name: 'Ajouter Écran' }).click();
  cy.testid('compteur').should('have.text', '1');

  cy.reload();

  cy.testid('compteur').should('have.text', '1');
});
```
@@[4] Voici la correction. La première vérification prouve que l'ajout a bien eu lieu avant de recharger. Sinon, en cas d'échec, tu ne saurais pas si c'est l'ajout ou la sauvegarde qui est cassé.
@@[6-8] Puis on recharge, et on vérifie encore. Retiens de ce module : une action imite un geste, une assertion prouve un résultat, et un clic refusé est souvent un vrai défaut. Au prochain module, on prend le contrôle du réseau, pour fabriquer des pannes à la demande.
