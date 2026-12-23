# 6. Maîtriser le réseau avec cy.intercept
> Observer, attendre, remplacer ou casser une réponse du serveur, pour tester ce qui est difficile à provoquer.

=== titre | Maîtriser le réseau
Observer, attendre, simuler une panne
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Comment tester le message « Produits indisponibles » quand le serveur marche très bien ? Tu ne vas pas débrancher le serveur de toute l'équipe. Dans ce module, on apprend à répondre à sa place.

=== schema | Ce qui se passe quand la page s'ouvre
```mermaid
sequenceDiagram
  participant N as Navigateur
  participant S as Serveur
  N->>S: GET /produits
  S-->>N: page vide, sans produits
  N->>S: GET /api/produits
  Note over S: environ 0,4 seconde
  S-->>N: 200 et la liste
  Note over N: affiche les 4 produits
```
@@ Avant de simuler, regardons un échange normal. Le navigateur demande la page des produits. Le serveur renvoie une page presque vide, avec le mot « Chargement ».
@@ Ensuite, la page fait un deuxième appel, vers l'API. Une API, c'est la porte d'entrée d'un programme pour un autre programme. Elle répond en JSON, un format de texte pour échanger des données.
@@ La réponse porte un code. Deux cents : tout va bien. Quatre cent un : tu n'es pas connecté. Cinq cents : le serveur est en panne. C'est ce deuxième appel que nous allons observer, puis remplacer.

=== definition | cy.intercept
cy.intercept
Commande qui surveille les appels réseau de la page. Elle peut seulement regarder, modifier la réponse, ou répondre à la place du serveur.
Regarder : espion (spy). Répondre à la place : bouchon (stub).
@@ L'outil s'appelle « cy point intercept ». Intercepter veut dire attraper au passage.
@@ Il a deux grands usages. L'espion regarde passer l'appel, sans rien changer. Le bouchon, ou « stub » en anglais, donne une réponse inventée, et le vrai serveur ne reçoit rien. Retiens ces deux mots : ils reviennent dans tous les entretiens sur l'automatisation.

=== code | Usage 1 : observer et attendre
```js
beforeEach(() => {
  cy.intercept('POST', '/api/connexion').as('connexion');
  cy.visit('/');
});

it('réussie avec le compte d\'essai', () => {
  cy.seConnecter('testeur@example.com', 'Secret123');

  cy.wait('@connexion')
    .its('response.statusCode').should('equal', 200);
  cy.location('pathname').should('equal', '/produits');
});
```
@@ Premier usage : l'espion. On veut savoir quand le serveur a répondu, et ce qu'il a répondu.
@@[2] On surveille l'appel de connexion. On donne la méthode, ici POST, qui sert à envoyer des données, puis l'adresse, puis un alias.
@@[3] Important : on pose la surveillance avant d'ouvrir la page.
@@[9-10] « Wait », avec une arobase, attend la réponse de cet appel précis. Ce n'est pas une pause fixe. Si le serveur répond en dix millisecondes, on attend dix millisecondes. Puis on vérifie le code deux cents.
@@[11] Et on vérifie aussi l'écran, car une bonne réponse ne garantit pas une bonne page.

=== code | Contrôler ce que la page envoie
```js
it('le formulaire envoie le bon contenu', () => {
  cy.intercept('POST', '/api/connexion').as('connexion');
  cy.visit('/');
  cy.seConnecter('testeur@example.com', 'Secret123');

  cy.wait('@connexion').its('request.body')
    .should('deep.equal', {
      email: 'testeur@example.com',
      mdp: 'Secret123',
    });
});
```
@@ L'espion voit aussi l'aller, pas seulement le retour. C'est précieux pour contrôler un formulaire.
@@[6] Au lieu de lire la réponse, on lit la demande, « request » en anglais, et son corps.
@@[7-10] On vérifie qu'elle contient exactement l'adresse et le mot de passe saisis. Imagine un formulaire qui échange deux champs, ou qui oublie une case cochée. L'écran paraît normal, mais la donnée envoyée est fausse. Seul ce genre de contrôle le révèle. Ici, le compte est un compte d'essai. Avec un vrai secret, n'affiche jamais le corps complet.

=== code | Usage 2 : répondre à la place du serveur
```js
it('une erreur 500 affiche un message clair', () => {
  cy.intercept('GET', '/api/produits', {
    statusCode: 500,
    body: { erreur: 'panne simulée' },
  }).as('produits');

  cy.visit('/produits');
  cy.wait('@produits');

  cy.get('[role=alert]')
    .should('have.text', 'Produits indisponibles.');
});
```
@@ Deuxième usage : le bouchon. Cette fois, on fabrique une panne.
@@[2-5] Il suffit d'ajouter un troisième argument : la réponse. On choisit le code cinq cents, et un petit corps en JSON. À partir de là, le vrai serveur n'est plus appelé pour cette adresse.
@@[7-8] On ouvre la page, et on attend l'appel.
@@[10-11] Puis on vérifie ce que voit le client : un message clair, et pas un écran blanc. Ce test est rapide, et il donne toujours le même résultat. Aucune vraie panne n'est nécessaire.

=== image | La panne, vue dans le journal
captures/journal-interception.png
Réponse 500 fabriquée par le test, message affiché par la page
@@[1,58,33,5] Voici le résultat réel. Dans le journal, on voit l'appel avec le code cinq cents, et l'alias « produits » en violet.
@@[1,37,33,4] Au-dessus, la rubrique « Routes » compte les surveillances actives. Si ta règle n'attrape rien, c'est là qu'il faut regarder en premier.
@@[42,42,52,7] À droite, la page affiche son message d'erreur. Le code du site réagit comme prévu. Pense à relire ce message avec un regard d'utilisateur : est-il compréhensible ? Dit-il quoi faire ?

=== schema | Qui reçoit quoi ?
```mermaid
sequenceDiagram
  participant N as Navigateur
  participant C as Cypress
  participant S as Serveur
  Note over C: la règle est posée
  N->>C: GET /api/produits
  C-->>N: 500, réponse fabriquée
  Note over S: ne reçoit rien
  Note over N: affiche l'erreur
```
@@ Prenons un peu de recul. La page croit parler au serveur. En réalité, Cypress attrape l'appel et répond lui-même.
@@ Le serveur ne reçoit rien du tout. C'est la force de cette technique, et c'est aussi sa limite. Un test simulé prouve que l'écran réagit bien à une réponse que tu as imaginée. Il ne prouve rien sur le vrai serveur. On y reviendra à la fin du module.

=== code | Usage 3 : une liste inventée
```js
// cypress/fixtures/un-produit.json
// [{ "id": 9, "nom": "Micro", "prix": 35, "stock": 1 }]

it('une liste inventée remplace celle du serveur', () => {
  cy.intercept('GET', '/api/produits', {
    fixture: 'un-produit.json',
  });
  cy.visit('/produits');

  cy.testid('produit').should('have.length', 1)
    .and('contain.text', '35,00 €');
});
```
@@ Le bouchon ne sert pas qu'aux pannes. Il sert aussi à choisir les données.
@@[1-2] On range un faux produit dans un fichier, une « fixture ». Un micro, à trente-cinq euros.
@@[5-7] On demande à Cypress de répondre avec ce fichier.
@@[10-11] La page affiche un seul produit, au bon format : trente-cinq, virgule, zéro zéro. Tu peux ainsi tester une liste vide, une liste de cinq cents lignes, ou un nom très long, sans toucher à la base de données.

=== code | Usage 4 : modifier la vraie réponse
```js
it('le clavier devient épuisé', () => {
  cy.intercept('GET', '/api/produits', (appel) => {
    appel.continue((reponse) => {
      reponse.body[0].stock = 0;
    });
  }).as('produits');

  cy.visit('/produits');
  cy.wait('@produits');
  cy.getByRole('button', { name: 'Ajouter Clavier' })
    .should('be.disabled');
});
```
@@ Quatrième usage, plus fin : garder la vraie réponse, et n'en changer qu'un morceau.
@@[2-3] On passe une fonction. « Continue » laisse l'appel partir vers le vrai serveur, puis nous donne la réponse au retour.
@@[4] On met le stock du premier produit à zéro. Tout le reste est réel : les noms, les prix, le format.
@@[10-11] La page doit alors bloquer le bouton du clavier. C'est un bon compromis : si le serveur change son format, ce test s'en rendra compte, contrairement à un fichier entièrement inventé.

=== terminal | Panne : la règle posée trop tard
```console
  2) interception tardive:
     CypressError: Timed out retrying after 1500ms: `cy.wait()`
     timed out waiting `1500ms` for the 1st request to the
     route: `produits`. No request ever occurred.

https://on.cypress.io/wait
```
@@ Voici l'erreur la plus fréquente avec « intercept ». On ouvre la page d'abord, et on pose la surveillance ensuite.
@@[2-4] Le message dit : aucun appel n'est jamais arrivé. Pourtant, la liste est bien affichée à l'écran ! L'appel a eu lieu, mais avant la surveillance. C'est comme installer une caméra après le passage du voleur.
@@ La correction est simple : la règle d'abord, l'action ensuite. Si le message reste, vérifie la méthode, puis l'adresse, puis ce qui suit le point d'interrogation. Une règle sans étoile n'attrape pas une adresse qui contient des paramètres.

=== points | Ma règle n'attrape rien : que vérifier ?
- L'ordre : la règle est-elle posée avant l'action ?
- La méthode : GET, POST, PUT ou DELETE ?
- L'adresse : y a-t-il des paramètres après « ? » ?
- Le cache : le navigateur a-t-il vraiment demandé ?
- L'auteur : cy.request n'est jamais intercepté
@@ Garde cette liste sous la main. Elle règle presque toutes les interceptions muettes.
@@ L'ordre, on vient de le voir. C'est la première cause.
@@ Ensuite, la méthode. Une page qui enregistre utilise parfois PUT, alors que ta règle attend POST.
@@ Puis l'adresse. Si l'application ajoute une recherche ou un numéro de page, termine ta règle par une étoile.
@@ Le cache est plus discret : le navigateur réutilise une ancienne réponse, et n'appelle personne.
@@ Enfin, « cy point request » parle au serveur sans passer par la page. L'interception ne voit donc jamais ces appels.

=== code | Couper le réseau, ou le ralentir
```js
// Aucune réponse : câble débranché
cy.intercept('GET', '/api/produits', { forceNetworkError: true });

// Réponse lente : 1,5 seconde
cy.intercept('GET', '/api/produits', { delay: 1500, body: [] });

// D'abord une panne, puis la réponse normale
cy.intercept('GET', '/api/produits', { fixture: 'un-produit.json' });
cy.intercept({ method: 'GET', url: '/api/produits', times: 1 },
  { statusCode: 503, body: {} });
```
@@ Trois variantes à connaître.
@@[1-2] La coupure : aucune réponse. Pour le code de la page, ce n'est pas la même chose qu'une erreur cinq cents. L'une est une mauvaise réponse, l'autre est un silence. Teste les deux.
@@[4-5] La lenteur : on ajoute un délai, pour voir l'indicateur de chargement.
@@[7-10] Et la panne passagère. Quand plusieurs règles correspondent, la dernière écrite passe en premier. Celle du bas ne sert qu'une fois : elle donne une erreur cinq cent trois. Au rechargement, c'est la règle du dessus qui répond. C'est parfait pour tester un bouton « Réessayer ».

=== code | Voir le « Chargement… » sans pause
```js
it('« Chargement… » puis la liste', () => {
  let liberer;
  const feuVert = new Promise((ok) => { liberer = ok; });
  cy.intercept('GET', '/api/produits',
    (appel) => feuVert.then(() => appel.continue()));

  cy.visit('/produits');
  cy.getByText('Chargement…').should('be.visible');

  cy.then(() => liberer());
  cy.testid('produit').should('have.length', 4);
  cy.getByText('Chargement…').should('not.exist');
});
```
@@ Un cas plus avancé, qui impressionne toujours en revue de code. Comment vérifier un message qui ne reste qu'une fraction de seconde ?
@@[2-5] On installe un feu rouge. L'appel attend un signal que seul notre test peut donner.
@@[7-8] La page s'ouvre. Le message « Chargement » reste affiché, puisque la réponse est bloquée. On le vérifie tranquillement.
@@[10] Puis on passe au vert. On place cette action dans « cy point then », pour qu'elle prenne son tour dans la file. Tu vois, le module quatre sert déjà.
@@[11-12] Les produits arrivent, et le message disparaît. Aucun délai inventé, donc aucun test instable.

=== code | Le double clic : un défaut trouvé pour de vrai
```js
it('un double clic n\'envoie qu\'une demande', () => {
  cy.intercept('POST', '/api/connexion', {
    statusCode: 401, body: {}, delay: 300,
  }).as('envoi');

  cy.visit('/');
  cy.get('#email').type('a@example.com');
  cy.get('#mdp').type('x');
  cy.getByRole('button', { name: 'Se connecter' }).dblclick();

  cy.get('[role=alert]').should('be.visible');
  cy.get('@envoi.all').should('have.length', 1);
});
// Résultat réel : attendu 1, reçu 2
```
@@ Un utilisateur impatient double-clique. Notre formulaire envoie-t-il une demande, ou deux ? Posons la question au site d'entraînement.
@@[2-4] La réponse est simulée, avec un léger retard, pour laisser une chance au deuxième clic.
@@[11-12] On attend le message, puis on compte les appels. Le mot « all », après l'alias, donne la liste complète.
@@[14] Et le test échoue : deux demandes sont parties. Pour une connexion, c'est sans gravité. Sur un bouton « Payer », le client serait débité deux fois. Voilà un défaut invisible à l'œil, et trouvé en quelques lignes.

=== tableau | Réel ou simulé ?
| Question du test | Choix |
|---|---|
| Le parcours complet est-il relié ? | Vrai serveur |
| L'écran gère-t-il une liste vide ? | Réponse simulée |
| Et si la carte est refusée ? | Réponse simulée |
| L'API respecte-t-elle son contrat ? | Test d'API direct |
@@ Alors, faut-il tout simuler ? Surtout pas. Le choix dépend de ta question.
@@[1] Pour savoir si tout est bien relié, il faut le vrai serveur. Garde quelques parcours complets.
@@[2,3] Pour les cas rares, les erreurs et les services extérieurs, la simulation est idéale.
@@[4] Et pour l'API elle-même, on lui parle directement, sans ouvrir de page. Le piège classique, c'est une équipe avec cent tests verts, tous simulés, et un vrai site en panne depuis le matin.
@@ Une bonne répartition, pour commencer : le parcours normal avec le vrai serveur, et les cas d'erreur en simulation.

=== quiz | Où est l'erreur ?
cy.visit, puis cy.intercept, puis cy.wait : « No request ever occurred ». Pourquoi ?
A. Le serveur est trop lent
B. La règle est posée après l'appel
C. Il faut augmenter le délai
Réponse : B
@@ Question. Un test ouvre la page, puis pose une règle, puis attend l'appel. Le message dit qu'aucun appel n'est arrivé. Pourquoi ? A, le serveur est trop lent. B, la règle est posée après l'appel. C, il faut augmenter le délai.
@@ Rejoue la scène dans l'ordre, dans ta tête.
@@ Réponse B. L'appel est parti dès l'ouverture de la page, avant la surveillance. Attendre plus longtemps ne ferait pas revenir le passé, donc la C est fausse. Et la A aussi : un serveur lent laisserait au contraire plus de temps, et le message parlerait de la réponse, pas de l'appel.

=== exercice | À toi : le réseau est coupé
- Simuler une coupure réseau sur la liste des produits
- Vérifier le message « Produits indisponibles. »
- Penser à l'ordre des deux premières lignes
@@ À toi. Écris un test qui coupe le réseau pour la liste des produits, et vérifie le message affiché. Trois lignes suffisent.
@@ Mets la vidéo en pause, écris ton test, puis reviens.

=== code | Correction et résumé
```js
it('réseau coupé, message affiché', () => {
  cy.intercept('GET', '/api/produits', { forceNetworkError: true });
  cy.visit('/produits');

  cy.get('[role=alert]')
    .should('have.text', 'Produits indisponibles.');
});
```
@@[2-3] La règle d'abord, la visite ensuite. C'est toute la clé.
@@[5-6] Le message est le même que pour l'erreur cinq cents, mais on l'a obtenu par un autre chemin du code. Retiens : un espion observe, un bouchon répond, la règle se pose avant l'action, et on garde toujours quelques tests avec le vrai serveur. Au prochain module, on s'occupe des données : fixtures, préparation, tâches et secrets.
