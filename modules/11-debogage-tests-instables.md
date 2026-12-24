# 11. Déboguer et stabiliser les tests
> Lire un échec avec méthode, décider qui a tort, et guérir un test instable au lieu de le relancer.

=== titre | Déboguer et stabiliser
Lire un échec, trouver la cause, guérir un test instable
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Un test rouge n'est pas un problème. C'est une information. Dans ce module, on apprend à lire cette information calmement, avec de vrais échecs, puis on s'attaque au cauchemar de toutes les équipes : le test qui passe un jour sur deux.

=== schema | Du rouge à la décision
```mermaid
flowchart LR
  A["Lire le message"] --> B["Regarder la capture"]
  B --> C["Remonter le journal"]
  C --> D{"Qui a tort ?"}
  D -->|le test| E["Corriger le test"]
  D -->|l'application| F["Déclarer le défaut"]
```
@@ Quand un test échoue, suis toujours le même chemin. Il évite de modifier du code au hasard.
@@[A] Un, lis le message en entier. Que voulait le test ? Qu'a-t-il reçu ?
@@[B,C] Deux, regarde la capture. Trois, remonte le journal : quelle est la dernière étape réussie ?
@@[D,E,F] Et quatre, la question décisive : qui a tort ? Le test, ou l'application ? Si c'est le test, tu le corriges. Si c'est l'application, tu ouvres un ticket, et tu laisses le test rouge. Il fait son travail.

=== code | Un échec provoqué
```js
// VOLONTAIREMENT FAUX : la valeur attendue est erronée.
it('total de deux claviers', () => {
  cy.visit('/produits');
  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
  cy.visit('/panier');

  cy.testid('total').should('have.text', '49,90 €');
});
```
@@ Commençons par un échec simple, fabriqué pour l'exercice. Il est dans le dossier « débogage » des travaux pratiques, séparé des vrais tests.
@@[3-6] On ajoute deux claviers, puis on ouvre le panier.
@@[8] Et on attend quarante-neuf euros quatre-vingt-dix. Tu vois déjà le souci ? C'est le prix d'un seul clavier. Faisons comme si on ne l'avait pas remarqué, et lisons la réponse de Cypress.

=== terminal | Le message, ligne par ligne
```console
  1) total de deux claviers

  0 passing (5s)
  1 failing

  1) total de deux claviers:

      Timed out retrying after 4000ms
      + expected - actual

      -'99,80 €'
      +'49,90 €'

      at Context.eval (cypress/debogage/01-total-faux.cy.js:8:21)
```
@@[1-4] La coche a disparu. À la place, un numéro, puis le bilan : zéro réussite, un échec.
@@[8] Cypress a réessayé pendant quatre secondes. Ce n'est donc pas une question de lenteur : la valeur n'est jamais devenue la bonne.
@@[9-12] Voici le cœur du message. Le signe moins montre la valeur reçue, celle de la page. Le signe plus montre la valeur attendue, celle du test. Beaucoup de gens les inversent, alors prends le temps.
@@[14] Enfin, l'endroit exact : le fichier, la ligne huit, la colonne vingt et un.

=== image | La capture de l'échec
captures/cy-echec.png
La capture prise automatiquement au moment de l'échec
@@[1,70,34,9] Cypress a photographié ce moment. À gauche, la ligne rouge répète l'écart. Au-dessus, toutes les étapes ont réussi.
@@[42,31,52,14] À droite, la page. Deux claviers, quatre-vingt-dix-neuf euros quatre-vingts. Fais le calcul : deux fois quarante-neuf quatre-vingt-dix, cela fait bien quatre-vingt-dix-neuf quatre-vingts.
@@ La page a raison, et le test a tort. On corrige donc la valeur attendue. Mais on la corrige parce qu'on a fait le calcul, pas parce qu'on a copié ce qui était affiché. La nuance est énorme. Copier la valeur reçue, c'est transformer un détecteur de défauts en décoration.

=== tableau | Traduire les messages
| Message | Sens | Premier geste |
|---|---|---|
| expected … actual | La valeur est différente | Relire la règle |
| Expected to find | L'élément n'existe pas | Vérifier le nom |
| single element | Il y en a plusieurs | Préciser le sélecteur |
| being covered | Quelque chose cache le bouton | Attendre, ou défaut |
| No request ever occurred | Aucun appel vu | Règle avant l'action |
| is not a function | Commande ou valeur absente | Import, ou file |
@@ Six messages reviennent sans arrêt. Apprends à les traduire, et tu gagneras des heures.
@@[1,2,3] Une valeur différente : relis la règle du produit. Un élément introuvable : vérifie son nom dans la liste donnée par Cypress. Plusieurs éléments : précise ton sélecteur.
@@[4,5] Un bouton couvert : attends la fin du chargement, ou déclare un défaut. Aucun appel vu : ta règle arrive trop tard.
@@[6] Et « is not a function » : soit tu as oublié d'importer une commande, soit tu as rangé un résultat dans un « const ».

=== points | Les outils pour enquêter
- Survoler le journal : la page revient dans le temps
- cy.pause() : arrêter, puis avancer pas à pas
- cy.log('Étape 2') : laisser un repère
- it.only : isoler un seul test, provisoirement
- La vidéo : voir ce qui se passe avant l'échec
@@ Quand le message ne suffit pas, tu as cinq outils.
@@ Le premier est dans le mode ouvert. Survole une ligne du journal, et la page revient à cet instant. Clique dessus pour figer l'image.
@@ « Cy point pause » arrête le test où tu veux. Tu avances ensuite une commande à la fois.
@@ « Cy point log » écrit une phrase dans le journal. C'est très utile pour découper un long parcours.
@@ « It point only » lance un seul test. Pense à l'enlever avant de partager.
@@ Et la vidéo, si tu l'as activée. Un échec sur un serveur, la nuit, sans personne devant l'écran : la vidéo est ton seul témoin.

=== definition | Le test instable
Test instable (flaky)
Test qui passe parfois et échoue parfois, sans aucun changement du code.
Danger : l'équipe s'habitue au rouge, et ne voit plus les vrais défauts.
@@ Voici maintenant l'ennemi : le test instable, qu'on appelle « flaky » en anglais. Il passe, il échoue, il repasse, et personne n'a touché au code.
@@ Un seul test instable paraît anodin. Mais il abîme la confiance. On relance, on hausse les épaules, on dit « c'est encore lui ». Et le jour où il signale un vrai défaut, plus personne ne regarde. C'est l'histoire du garçon qui criait au loup.

=== code | Fabriquons un test instable
```js
// VOLONTAIREMENT INSTABLE : on parie sur 405 millisecondes.
Cypress._.times(10, (i) => {
  it(`compter les produits, essai ${i + 1}`, () => {
    cy.visit('/produits');
    cy.wait(405);
    cy.get('#liste').then(($liste) => {
      expect($liste.find('article').length).to.equal(4);
    });
  });
});
```
@@ Pour bien comprendre, on va en fabriquer un. Le serveur répond après environ quatre cents millisecondes.
@@[5] Le test attend quatre cent cinq millisecondes. C'est un pari, avec cinq millisecondes de marge.
@@[6-8] Puis il compte les produits dans un « then ». Et « then » ne réessaie pas. Il regarde une fois, au mauvais moment.
@@[2] La boucle, en haut, répète le test dix fois. C'est une excellente technique pour mesurer la stabilité d'un test suspect. Retire-la une fois l'enquête terminée.

=== terminal | Le verdict : 1 sur 10
```console
  √ compter les produits, essai 1
  1) compter les produits, essai 2
  2) compter les produits, essai 3
  3) compter les produits, essai 4
  [...]
  9) compter les produits, essai 10

  1 passing (6s)
  9 failing

  1) compter les produits, essai 2:
     AssertionError: expected 0 to equal 4
```
@@[1-6] Voici le résultat réel. Le même code, dix fois de suite, sur la même machine. Un succès, neuf échecs.
@@[11-12] Et le message donne la cause : zéro trouvé, quatre attendus. Les produits n'étaient pas encore là.
@@ Chez toi, les nombres seront différents. Ils dépendent de la vitesse de ton ordinateur à cet instant. C'est la vraie signature d'un test instable : le résultat dépend de la météo, pas du code.

=== terminal | Les relances cachent le problème
```console
PS> npx cypress run --reporter spec --config retries=3 [...]

  (Attempt 1 of 4) compter les produits, essai 1
  (Attempt 2 of 4) compter les produits, essai 1
  (Attempt 3 of 4) compter les produits, essai 1
  1) compter les produits, essai 1
  [...]
  (Attempt 1 of 4) compter les produits, essai 10
  √ compter les produits, essai 10 (554ms)

  4 passing (23s)
  6 failing
```
@@ La tentation, c'est de demander à Cypress de réessayer le test entier. Essayons, avec trois relances.
@@[3-6] Le premier essai échoue quatre fois : rien à faire.
@@[8-9] Le dernier échoue une fois, puis passe. Dans le bilan, il est vert. Qui verra qu'il a échoué juste avant ?
@@[11-12] Au total, quatre réussites au lieu d'une, et vingt-trois secondes au lieu de six. On a payé plus cher pour cacher une partie du problème. Une relance peut éviter de bloquer une équipe un vendredi soir. Elle ne répare jamais rien.

=== tableau | Combien de fois paraît-il vert ?
| Échec réel du test | Sans relance | Avec 2 relances |
|---|---|---|
| 1 fois sur 10 | 90 % | 99,9 % |
| 1 fois sur 5 | 80 % | 99,2 % |
| 1 fois sur 2 | 50 % | 87,5 % |
@@ Un petit calcul montre bien le danger. On suppose que chaque essai est indépendant des autres.
@@[1,2] Un test qui échoue une fois sur dix est déjà gênant. Avec deux relances, il paraît vert presque tout le temps. Le problème devient invisible.
@@[3] Et regarde la dernière ligne. Un test qui échoue une fois sur deux est complètement cassé. Avec deux relances, il paraît vert près de neuf fois sur dix. Si ton équipe utilise des relances, compte-les chaque semaine. Quand le nombre monte, on répare avant d'ajouter de nouveaux tests.

=== code | La vraie guérison
```js
// Corrigé : l'assertion réessaie jusqu'à voir 4 produits.
Cypress._.times(10, (i) => {
  it(`compter les produits, essai ${i + 1}`, () => {
    cy.visit('/produits');
    cy.testid('produit').should('have.length', 4);
  });
});
```
@@[5] Et voici le remède. Une seule ligne remplace la pause et la lecture unique. On demande quatre produits, et Cypress regarde jusqu'à les voir.
@@ Résultat réel : dix réussites sur dix, en cinq secondes. C'est plus rapide, et c'est stable. Dix succès ne sont pas une preuve absolue. Mais la cause a disparu : il n'y a plus de pari sur la durée. C'est cela, guérir un test. On ne le relance pas, on supprime le hasard.

=== tableau | Les causes habituelles
| Cause | Signe | Remède |
|---|---|---|
| Pause fixe | cy.wait(500) | should, ou cy.wait('@appel') |
| Lecture unique | then et expect | should avec une fonction |
| Données partagées | Échec selon l'ordre | Donnée propre à chaque test |
| Date ou heure | Échec en fin de mois | cy.clock |
| Service extérieur | Échec certains jours | cy.intercept |
| Vrai défaut | Les clients le voient aussi | Un ticket |
@@ Dans la vraie vie, les causes sont presque toujours les mêmes. Lisons la table.
@@[1,2] La pause fixe et la lecture unique, on vient de les voir.
@@[3] Les données partagées : deux tests modifient le même panier. L'échec dépend de l'ordre, ou n'arrive qu'en parallèle.
@@[4,5] La date : un test écrit en janvier casse en février. Fige l'horloge. Un service extérieur en panne : simule-le.
@@[6] Et ne l'oublie jamais : parfois, l'instabilité est dans l'application. Un défaut qui touche un client sur dix ressemble trait pour trait à un test instable.

=== code | Figer la date avec cy.clock
```js
it('la page croit être le 15 janvier 2026', () => {
  // Avant la visite ; on ne remplace que la date
  cy.clock(new Date(2026, 0, 15, 10, 0), ['Date']);
  cy.visit('/produits');

  cy.window().then((fenetre) => {
    const jour = new fenetre.Date();
    expect(jour.getFullYear()).to.equal(2026);
    expect(jour.getDate()).to.equal(15);
  });
});
```
@@ Un exemple pour la date, car ce cas surprend toujours. Une promotion se termine le trente et un du mois, et ton test tombe chaque premier du mois.
@@[2-3] « Cy point clock » remplace l'horloge de la page, avant l'ouverture. Ici, on fige seulement la date, au quinze janvier. Les minuteurs continuent de tourner, donc la page fonctionne normalement.
@@[6-10] La page croit vraiment être ce jour-là, et ton test donnera le même résultat dans dix ans. Attention, seul le navigateur est trompé. Le serveur, lui, garde la vraie date.

=== schema | Mener l'enquête
```mermaid
flowchart LR
  A["Lancé seul 20 fois,<br/>échoue-t-il ?"] -->|oui| B["Le réseau<br/>varie-t-il ?"]
  A -->|non| C["Échoue-t-il<br/>avec les autres ?"]
  B -->|oui| D["Attendre l'appel, ou simuler"]
  B -->|non| E["Chercher then, pause, horloge"]
  C -->|oui| F["Isoler les données"]
  C -->|non| G["Comparer serveur et poste"]
```
@@ Pour trouver la cause, pose les bonnes questions dans le bon ordre.
@@[A] D'abord, lance le test tout seul, vingt fois. Échoue-t-il encore ?
@@[B,D,E] Si oui, la cause est dans le test lui-même. Regarde le réseau, puis les pauses, les lectures uniques et l'horloge.
@@[C,F] S'il passe toujours seul, mais échoue avec les autres, cherche une donnée partagée.
@@[G] Et s'il n'échoue que sur le serveur, compare les deux machines : navigateur, taille d'écran, vitesse, langue, fuseau horaire.

=== quiz | La première réaction
Un test échoue une fois sur dix, seulement en CI. Que fais-tu d'abord ?
A. Je passe les relances à 5
B. Je télécharge la capture et la vidéo de l'échec
C. Je supprime le test
Réponse : B
@@ Question. Un test échoue une fois sur dix, et seulement sur le serveur. Quelle est ta première action ? A, passer les relances à cinq. B, télécharger la capture et la vidéo. C, supprimer le test.
@@ Pense à un enquêteur qui arrive sur les lieux.
@@ Réponse B. On commence par les indices. Ensuite, on répète le test en boucle pour mesurer, puis on cherche la cause. Avec cinq relances, le test paraîtrait vert, et tu ne saurais plus rien. Et le supprimer, c'est débrancher l'alarme parce qu'elle sonne. Si vraiment il bloque l'équipe, mets-le de côté, avec un responsable et une date limite.

=== exercice | À toi : trouve les trois défauts
- cy.visit('/produits') ; cy.wait(1000)
- cy.get('.btn').first().click({ force: true })
- cy.testid('compteur').then(($c) => expect($c.text()).to.equal('1'))
- Trouve trois faiblesses, et réécris le test
@@ À toi de mener l'enquête. Ce test passe souvent, mais pas toujours. Il ouvre les produits, attend une seconde, clique sur le premier bouton en forçant, puis lit le compteur.
@@ Mets la vidéo en pause. Trouve trois faiblesses, et propose ta version.

=== code | Correction et résumé
```js
it('ajouter un clavier met le compteur à 1', () => {
  cy.visit('/produits');

  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();

  cy.testid('compteur').should('have.text', '1');
});
```
@@[2-4] Première faiblesse, la pause d'une seconde : on la supprime, car la recherche du bouton attend toute seule. Deuxième, le premier bouton venu, avec un clic forcé : on nomme le produit, et on laisse les contrôles.
@@[6] Troisième, la lecture unique dans « then » : on la remplace par « should ».
@@ Retiens de ce module : on lit le message en entier, on demande qui a tort, et on supprime le hasard au lieu de relancer. Dernier module, dernière étape : faire tourner tout cela automatiquement, avec des rapports que ton équipe lira vraiment.
