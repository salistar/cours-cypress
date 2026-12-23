# 7. Données de test : fixtures, tâches et secrets
> Donner à chaque test des données propres, les ranger au bon endroit, et protéger les mots de passe.

=== titre | Données de test
Fixtures, préparation, tâches Node et secrets
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Beaucoup de tests échouent alors que le code est bon. La cause, ce sont souvent les données : un compte supprimé, un panier déjà rempli, un produit épuisé. Dans ce module, on reprend le contrôle.

=== points | De bonnes données de test
- Connues : tu sais ce qu'elles contiennent
- Propres au test : personne d'autre ne les modifie
- Recréées : le test marche deux fois de suite
- Fictives : jamais de vraies données de clients
@@ Avant les outils, les principes. De bonnes données ont quatre qualités.
@@ Elles sont connues. Si tu écris « il doit y avoir au moins un client », tu ne sais pas vraiment ce que tu testes.
@@ Elles appartiennent à un seul test. Deux tests qui partagent le même compte finissent toujours par se gêner.
@@ Elles sont recréées. Lance ton test deux fois de suite. S'il échoue la deuxième fois, il laisse des traces.
@@ Et elles sont fictives. Une vraie adresse, un vrai nom, c'est une donnée personnelle, protégée par la loi. Elle n'a rien à faire dans une capture d'écran.

=== definition | Une fixture
Fixture (Cypress)
Fichier de données fixes, rangé dans cypress/fixtures et relu par les tests.
Exemple : comptes.json contient un compte valable et quatre comptes refusés.
@@ Premier outil : la fixture. C'est un simple fichier de données, en général en JSON, rangé dans le dossier du même nom.
@@ Attention au vocabulaire. Dans Playwright, le mot fixture désigne autre chose : un objet préparé pour le test. Ici, c'est juste un fichier. En entretien, précise toujours de quel outil tu parles.

=== code | Le fichier et sa lecture
```json
{
  "valide": { "email": "testeur@example.com", "mdp": "Secret123" },
  "refuses": [
    { "cas": "mauvais mot de passe",
      "email": "testeur@example.com", "mdp": "Secret124" },
    { "cas": "e-mail inconnu",
      "email": "inconnu@example.com", "mdp": "Secret123" },
    { "cas": "mot de passe en minuscules",
      "email": "testeur@example.com", "mdp": "secret123" },
    { "cas": "espace en trop à la fin",
      "email": "testeur@example.com", "mdp": "Secret123 " }
  ]
}
```
@@ Voici le fichier de comptes de notre boutique.
@@[2] En haut, un compte valable. Il est public et ne sert qu'à ce site local, donc on peut l'écrire ici.
@@[3-12] En dessous, quatre comptes qui doivent être refusés. Chacun a une description, dans le champ « cas ». Un mauvais mot de passe, une adresse inconnue, des minuscules, et une espace en trop.
@@[10-11] Ce dernier cas est malin. Beaucoup de gens copient leur mot de passe avec une espace à la fin. Que doit faire le site ? C'est une vraie question à poser au responsable du produit.

=== code | Un test par ligne de données
```js
import comptes from '../fixtures/comptes.json';

comptes.refuses.forEach(({ cas, email, mdp }) => {
  it(`connexion refusée : ${cas}`, () => {
    cy.visit('/');
    cy.seConnecter(email, mdp);

    cy.get('[role=alert]').should('be.visible');
    cy.location('pathname').should('equal', '/');
  });
});
```
@@ Maintenant, on transforme ces quatre lignes en quatre tests, avec une seule boucle.
@@[1] On importe le fichier, comme n'importe quel module JavaScript.
@@[3-4] Pour chaque ligne, on déclare un test. La description du cas entre dans le titre.
@@[5-9] Le contenu du test est écrit une seule fois. Demain, tu ajoutes un cinquième cas dans le fichier, et tu as un cinquième test, sans toucher au code. On appelle cela un test piloté par les données.

=== terminal | Quatre résultats distincts
```console
PS> npx cypress run --quiet `
      --spec cypress/e2e/07-donnees-multiples.cy.js

  √ connexion refusée : mauvais mot de passe
  √ connexion refusée : e-mail inconnu
  √ connexion refusée : mot de passe en minuscules
  √ connexion refusée : espace en trop à la fin

  4 passing (2s)
```
@@[4-7] Voici l'exécution réelle. Quatre lignes, quatre titres clairs. Si un jour le troisième échoue, tu sais immédiatement que le site accepte les minuscules.
@@ Compare avec un seul test qui ferait les quatre essais à la suite. Il s'arrêterait au premier échec, et te cacherait les autres. Un cas, un test, un titre : c'est plus long à l'écran, mais beaucoup plus utile.

=== points | Une fixture vieillit, surveille-la
- L'API change, le fichier reste identique
- Le test simulé reste vert, à tort
- Remède : la même vérification sur la vraie API
- Relire les fixtures à chaque changement de format
@@ Un danger discret, maintenant. Une fixture est une photo, et une photo ne change pas.
@@ Un jour, le serveur renomme le champ « prix » en « montant ». Ton fichier, lui, garde l'ancien nom.
@@ Tes tests simulés restent verts, puisque la page lit encore l'ancien format. Et la production tombe en panne.
@@ Le remède, c'est de garder un petit test qui interroge la vraie API et vérifie les mêmes champs. On l'écrira au module dix.
@@ Et quand le format change, on met à jour les fichiers en même temps que le code, dans la même demande de fusion.

=== comparaison | import ou cy.fixture ?
## import
- Lu au chargement du fichier
- Permet de créer des tests en boucle
- Simple, sans then
- Mon choix par défaut
## cy.fixture
- Lu pendant le test, dans la file
- Valeur reçue dans then
- Impossible pour une boucle de it
- Utile pour choisir un fichier en route
@@ Il existe deux façons de lire une fixture, et la différence vient encore de la file de commandes.
@@[g] L'import lit le fichier tout de suite, avant même le premier test. Tu peux donc l'utiliser pour créer des tests en boucle. C'est mon choix par défaut.
@@[d] La commande « cy point fixture » lit le fichier pendant le test, à son tour dans la file. Tu reçois la valeur dans un « then ». Si tu essaies de créer des tests avec elle, c'est trop tard : la liste des tests est déjà fixée.

=== schema | Quatre façons de préparer
```mermaid
flowchart TD
  A{"De quoi le test a-t-il besoin ?"} --> B["Affichage : réponse simulée"]
  A --> C["Donnée réelle : appel d'API"]
  A --> D["Base ou fichier : cy.task"]
  A --> E["État du navigateur : stockage local"]
```
@@ Une fixture ne suffit pas toujours. Selon le besoin, il y a quatre chemins.
@@[B] Tu testes seulement un affichage ? Simule la réponse, comme au module précédent.
@@[C] Il faut une vraie donnée, par exemple un client ou une commande ? Crée-la par l'API. C'est rapide et proche de la réalité.
@@[D] L'API ne sait pas le faire ? Passe par Node, avec une tâche.
@@[E] Et si la donnée vit dans le navigateur, écris-la directement dans le stockage local. Un seul chemin est presque toujours mauvais : préparer en cliquant dans dix écrans. C'est lent, et si l'un des écrans casse, tous tes tests tombent.

=== code | Préparer un panier sans cliquer
```js
it('un panier préparé sans cliquer', () => {
  cy.visit('/panier', {
    // Ce code s'exécute avant les scripts du site
    onBeforeLoad(fenetre) {
      const lignes = [{ id: 3, nom: 'Écran', prix: 189, q: 2 }];
      fenetre.localStorage
        .setItem('panier', JSON.stringify(lignes));
    },
  });

  cy.testid('ligne').should('contain.text', 'Écran × 2');
  cy.testid('total').should('have.text', '378,00 €');
});
```
@@ Exemple concret. Notre boutique garde le panier dans le stockage local. On veut tester la page du panier, pas l'ajout des produits.
@@[4] L'option « on before load » s'exécute juste avant les scripts du site.
@@[5-7] On y dépose un panier tout prêt : deux écrans, à cent quatre-vingt-neuf euros.
@@[11-12] La page s'ouvre, elle lit le panier, et affiche trois cent soixante-dix-huit euros. Le test dure moins de deux dixièmes de seconde. Sa limite : si le site change le format du panier, il faudra l'adapter. Garde donc aussi un test qui passe par les vrais clics.

=== code | Faire travailler Node avec cy.task
```js
// cypress.config.js, dans setupNodeEvents(on, config)
on('task', {
  total(prix) {
    const somme = prix.reduce((s, p) => s + p, 0);
    return Math.round(somme * 100) / 100;
  },
});

// Dans le test
cy.task('total', [49.9, 49.9, 19.9]).should('equal', 119.7);
```
@@ Passons du côté Node, avec les tâches. Tu te souviens des deux côtés du module un ?
@@[2-7] Dans la configuration, on déclare une tâche, ici nommée « total ». C'est une fonction ordinaire. Notre exemple fait une simple addition, mais elle pourrait vider une table, lire un fichier Excel, ou créer un client dans la base.
@@[10] Dans le test, on l'appelle par son nom, avec une donnée. Le résultat revient, et on le vérifie.
@@ Deux règles. On n'envoie que des données simples, jamais une fonction. Et la tâche n'est pas réessayée : si le résultat met du temps, c'est à elle d'attendre.

=== schema | Le trajet d'une tâche
```mermaid
sequenceDiagram
  participant T as Test, navigateur
  participant N as Node
  participant B as Base de test
  T->>N: cy.task creerClient, données
  N->>B: insérer le client
  B-->>N: identifiant 42
  N-->>T: 42
  Note over T: le test continue
```
@@ Suivons le trajet, avec un cas plus réaliste : créer un client dans une base de test.
@@ Le test envoie le nom de la tâche et les données. Node reçoit, ouvre la base, insère le client, et récupère son identifiant.
@@ L'identifiant revient dans le test, qui peut enfin continuer. Pendant tout ce temps, le mot de passe de la base est resté du côté Node. Il n'est jamais entré dans le navigateur. Et une précaution : vérifie toujours que tu es sur une base de test. Une tâche qui vide une table, au mauvais endroit, c'est un incident grave.

=== terminal | Panne : une tâche qui ne répond pas
```console
     CypressError: `cy.task('oubli')` failed with the
     following error:

The task 'oubli' returned undefined. You must return a value,
null, or a promise that resolves to a value or null to indicate
that the task was handled.
```
@@ Et voici l'erreur que tout le monde fait un jour. La tâche ne renvoie rien.
@@[4-6] Cypress refuse. Pour lui, une tâche sans réponse est peut-être une tâche oubliée ou mal écrite. Tu dois renvoyer une valeur, ou au moins « null », qui veut dire : j'ai fini, je n'ai rien à te donner. Ajoute « return null » à la fin de ta fonction, et c'est réglé.

=== tableau | Où ranger une valeur ?
| Valeur | Rangement | Lecture |
|---|---|---|
| Mot de passe, jeton | Variable CYPRESS_… | cy.env(['CLE']) |
| Réglage public | expose, configuration | Cypress.expose('cle') |
| Donnée d'exemple | cypress/fixtures | import |
| Adresse du site | baseUrl | cy.visit('/') |
@@ Parlons des secrets, car c'est là qu'on fait les erreurs les plus graves.
@@[1] Un mot de passe ou un jeton ne s'écrit jamais dans le code. Il vient d'une variable d'environnement, c'est-à-dire une valeur donnée au programme par la machine, en dehors du code. Son nom commence par CYPRESS.
@@[2] Un réglage public, comme un numéro de version, peut être exposé. Mais attention : la page web peut le lire.
@@[3,4] Les données d'exemple vont dans les fixtures, et l'adresse du site dans la configuration.

=== code | Lire un secret sans l'afficher
```js
it('lit un secret sans l\'afficher', () => {
  cy.env(['MDP_TEST']).then(({ MDP_TEST }) => {
    expect(MDP_TEST.length > 0, 'mot de passe présent')
      .to.equal(true);

    cy.visit('/');
    cy.get('#mdp').type(MDP_TEST, { log: false });
  });
});
```
@@[2] La commande « cy point env » demande une valeur précise, au moment où on en a besoin. La variable d'environnement s'appelle CYPRESS, tiret bas, M D P, tiret bas, TEST. Le préfixe disparaît dans le test.
@@[3-4] Pour vérifier qu'elle existe, on compare un résultat vrai ou faux. Si tu comparais la valeur elle-même, elle s'afficherait en clair dans le journal.
@@[7] Et pour la taper, on coupe le journal sur cette ligne avec l'option « log ». Pense aussi aux vidéos : un mot de passe affiché à l'écran y reste.

=== terminal | L'ancien Cypress.env est retiré
```console
     CypressError: `Cypress.env()` was removed in Cypress
     version 16.0.0. Please update to use `Cypress.expose()`
     for non-sensitive values, or `cy.env()` for sensitive
     values.

The key being accessed was: `MDP`
```
@@ Si tu rejoins un projet ancien, tu verras « Cypress point env », avec une majuscule. Voici ce qui arrive en version seize.
@@[1-4] La fonction a été retirée. Elle plaçait toutes les valeurs dans le navigateur, donc à portée du site et de ses scripts. Le message donne la solution : « expose » pour ce qui est public, « cy point env » pour ce qui est secret. En entretien, citer ce changement montre que tu suis vraiment l'outil.

=== quiz | Le bon outil pour la bonne donnée
Il faut un client neuf avant chaque test du panier. Quelle préparation choisir ?
A. Remplir le formulaire d'inscription à chaque fois
B. Créer le client par un appel d'API
C. Utiliser toujours le même client partagé
Réponse : B
@@ Question. Avant chaque test du panier, il te faut un client tout neuf. Tu choisis A, remplir le formulaire d'inscription. B, créer le client par un appel d'API. Ou C, utiliser toujours le même client partagé.
@@ Pense à la vitesse, et à ce qui peut casser.
@@ Réponse B. L'appel d'API est rapide, et le client n'appartient qu'à ce test. La A marche, mais elle est lente, et si l'inscription tombe en panne, tous les tests du panier deviennent rouges sans raison. La C crée des tests qui se gênent, surtout quand ils tournent en parallèle.

=== exercice | À toi : trois paniers, une boucle
- Une souris : 19,90 €
- Deux écrans : calcule le total toi-même
- Un clavier et deux souris : calcule aussi
- Une liste de données, une boucle, trois tests
@@ À toi. Écris trois tests qui vérifient le total de trois paniers différents, avec une seule boucle. Calcule les deux derniers totaux à la main avant de coder. Le clavier coûte quarante-neuf euros quatre-vingt-dix, et l'écran cent quatre-vingt-neuf.
@@ Mets la vidéo en pause. Prends ton temps, c'est l'exercice le plus complet depuis le début.

=== code | Correction et résumé
```js
const paniers = [
  { nom: 'une souris', achats: { Souris: 1 }, total: '19,90 €' },
  { nom: 'deux écrans', achats: { 'Écran': 2 }, total: '378,00 €' },
  { nom: 'un mélange', achats: { Clavier: 1, Souris: 2 },
    total: '89,70 €' },
];

paniers.forEach(({ nom, achats, total }) => {
  it(`total pour ${nom}`, () => {
    produits.ouvrir();
    Object.entries(achats)
      .forEach(([p, fois]) => produits.ajouter(p, fois));
    panier.ouvrir();
    panier.total().should('have.text', total);
  });
});
```
@@[1-6] Voici ma version. Les données d'abord : un nom, des achats, un total attendu. Le mélange donne quatre-vingt-neuf euros soixante-dix.
@@[8-16] Puis la boucle, avec deux objets, « produits » et « panier », que l'on construira au module neuf. Si tu as tout écrit avec des clics directs, c'est juste aussi. Retiens : une donnée connue, propre au test, préparée par le chemin le plus court, et aucun secret dans le code. Prochain module : la connexion, et comment ne plus se reconnecter cent fois.
