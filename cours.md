## 1. Comprendre Cypress

**Auteur : Idriss Kriouile, Tech Lead Automation et QA.** Ce support accompagne les douze vidéos du cours. Il garde l'essentiel : les idées, le code, les tableaux et les exercices avec leurs corrigés. Les exemples visent la « Boutique TP », un petit site fourni avec les travaux pratiques. Sauf mention contraire, le code et les messages viennent d'exécutions réelles, sous Windows 11 avec Cypress 16.7.0.

:::def Cypress
Un outil gratuit qui teste un site dans un vrai navigateur. Il ouvre la page, clique, remplit les champs, puis vérifie ce qui s'affiche. Son application open source se complète d'un service payant facultatif, Cypress Cloud.
:::

Ce qui distingue Cypress, c'est sa place : le code du test s'exécute **dans le navigateur**, à côté de l'application. Il lit donc la page directement et montre chaque étape dans un journal. En échange, il n'a pas accès aux fichiers ni aux bases de données. Pour cela, il passe par Node.js.

```mermaid Où s'exécute ton code
flowchart TD
  N["Processus Node.js : configuration, fichiers, base"] <-->|cy.task| B
  subgraph B["Navigateur"]
    T["Ton test"] --> A["L'application testée"]
  end
  A <-->|appels réseau| S["Serveur"]
  N -.->|cy.intercept| S
```

| Situation | Bon choix ? | Pourquoi |
|---|---|---|
| Parcours d'une application web moderne | Oui | Journal visuel, attente intégrée |
| Composant isolé (React, Vue, Angular) | Oui | Mode composant inclus |
| Erreurs du serveur difficiles à provoquer | Oui | `cy.intercept` les simule |
| Application mobile native | Non | Cypress teste le web |
| Deux navigateurs dans le même test | Non | Un seul navigateur à la fois |
| Test de charge | Non | Utiliser un outil dédié, comme JMeter |

Un test de bout en bout coûte cher en temps. Garde beaucoup de tests unitaires, un bon nombre de tests d'API et de composants, et quelques parcours complets sur ce qui est vital.

```pyramide Répartir l'effort
Bout en bout | quelques parcours vitaux
API et composants | règles, erreurs, états
Unitaires | très nombreux, très rapides
```

:::exo 1.1 | Le bon outil | facile
Pour chaque besoin, dis si Cypress convient : (a) vérifier un paiement refusé sur un site web ; (b) mesurer le site avec 3 000 visiteurs ; (c) tester une application Android native.
:::

## 2. Installer Cypress et réussir un premier test

Cypress, ce sont deux morceaux : un petit **paquet npm** dans ton projet, et un gros **programme** rangé dans un cache partagé. La plupart des pannes d'installation viennent du second.

```powershell
# Installer Cypress comme outil de développement
npm install --save-dev cypress
# Télécharger le programme s'il manque
npx cypress install
# Prouver qu'il démarre
npx cypress verify
```

La preuve attendue est `Verified Cypress!`. Le premier test tient en trois lignes utiles :

```javascript
it('la page de connexion s\'affiche', () => {
  cy.visit('/');
  cy.title().should('equal', 'Connexion | Boutique TP');
  cy.getByRole('heading', { name: 'Connexion' }).should('be.visible');
});
```

| Dossier | Contenu |
|---|---|
| `cypress/e2e` | Les tests, terminés par `.cy.js` |
| `cypress/fixtures` | Les données |
| `cypress/support` | Le code chargé avant chaque fichier |
| `cypress.config.js` | Les réglages, exécutés par Node.js |

Deux modes existent. `npx cypress open` ouvre une fenêtre : c'est le mode pour écrire et comprendre. `npx cypress run` lance tout sans fenêtre : c'est le mode pour contrôler, et celui des serveurs.

:::piege Le navigateur par défaut
Sans réglage, Cypress 16 prend Electron, son navigateur interne, annoncé comme abandonné pour les tests. Choisis un navigateur que tes utilisateurs ont vraiment : `defaultBrowser: 'chrome'` dans la configuration, ou `--browser edge`.
:::

| Message | Cause | Solution |
|---|---|---|
| `node` n'est pas reconnu | Node.js absent | L'installer, rouvrir PowerShell |
| Exécution de scripts désactivée | Règle de Windows | Écrire `npm.cmd` et `npx.cmd` |
| `No version of Cypress is installed` | Programme absent du cache | `npx cypress install` |
| `no spec files were found` | Mauvais chemin | Vérifier le dossier et `.cy.js` |

:::exo 2.1 | Diagnostiquer | facile
Cypress affiche qu'il n'a pas pu vérifier que le serveur répond, et ne lance aucun test. Que vérifies-tu en premier ?
:::

## 3. Trouver les bons éléments

:::def Sélecteur
Une adresse dans la page. Il dit à Cypress sur quel élément agir ou vérifier.
:::

Un bon sélecteur survit aux changements d'apparence et décrit ce que l'utilisateur voit. Suis cet ordre :

```mermaid Choisir un sélecteur
flowchart TD
  A{"L'élément a-t-il un rôle et un nom ?"} -->|oui| B["cy.getByRole"]
  A -->|non| C{"Un texte ou une étiquette stable ?"}
  C -->|oui| D["cy.getByText ou cy.getByLabelText"]
  C -->|non| E{"Un attribut data-testid ?"}
  E -->|oui| F["cy.testid"]
  E -->|non| G["En demander un aux développeurs"]
```

```javascript
// Le rôle et le nom : ce que lit aussi un lecteur d'écran
cy.getByRole('button', { name: 'Ajouter Clavier' }).click();

// Chercher à l'intérieur d'une carte précise
cy.contains('[data-testid=produit]', 'Souris').within(() => {
  cy.contains('19,90 €').should('be.visible');
});
```

`getByRole` existe depuis la version 16.2, `getByText` et `getByLabelText` depuis la 16.7. Notre commande `cy.testid('total')` est un raccourci écrit pour le projet (chapitre 9).

Deux messages reviennent sans cesse. **Introuvable** : `Expected to find…`, suivi de la liste des rôles et des noms présents. Lis cette liste, elle contient souvent le bon nom. **Trop large** : `can only be called on a single element`. Précise le sélecteur au lieu d'ajouter `.first()`.

:::piege Classes de style
`.btn-primary` change dès que le design change, alors que l'application marche. Le test devient rouge sans défaut : c'est un faux positif, et l'équipe perd confiance.
:::

:::exo 3.1 | Réparer un sélecteur | moyen
Remplace `cy.get('div.liste > div:nth-child(2) button').click()`, qui ajoute une souris au panier. Explique ton choix.
:::

## 4. La file de commandes et les réessais

C'est le chapitre le plus important. Une commande `cy` ne s'exécute pas tout de suite : elle s'ajoute à une **file**. Cypress déroule la file quand la fonction du test est terminée.

```mermaid Remplir la file, puis l'exécuter
sequenceDiagram
  participant T as Ton test
  participant F as File
  participant P as Page
  T->>F: visit, get, click
  Note over T,F: la fonction est terminée
  F->>P: ouvrir la page
  F->>P: chercher, réessayer
  F->>P: cliquer
```

Conséquence directe : on ne range pas un résultat dans un `const`.

```javascript
// FAUX : TypeError: compteur.text is not a function
const compteur = cy.testid('compteur');
expect(compteur.text()).to.equal('0');

// JUSTE : utiliser la valeur quand elle existe
cy.testid('compteur').invoke('text').then((texte) => {
  const avant = Number(texte);
  cy.getByRole('button', { name: 'Ajouter Souris' }).click();
  cy.testid('compteur').should('have.text', String(avant + 1));
});
```

:::def Réessai
Cypress relance une lecture et sa vérification jusqu'à ce qu'elle soit vraie, ou jusqu'à la fin du délai, de 4 secondes par défaut.
:::

| Famille | Exemples | Réessayé ? |
|---|---|---|
| Requêtes | `get`, `contains`, `getByRole` | Oui |
| Assertions | `should`, `and` | Oui, avec la requête |
| Actions | `click`, `type` | Non, une seule fois |
| Lecture unique | `then` | Non |

`should` attend, `then` regarde une seule fois. Cette phrase explique une grande partie des tests instables. Autre règle : une action termine la chaîne. Après `clear()`, repars d'une recherche fraîche avec un nouveau `cy.get`, car la page a pu se redessiner.

:::piege Ni await, ni cy dans should
`await cy.get(…)` ne marche pas : une commande n'est pas une promesse. Et une commande `cy` dans la fonction de `should` est refusée, car la fonction est rejouée plusieurs fois.
:::

:::exo 4.1 | Prévoir l'ordre | moyen
Dans quel ordre A, B et C sont-ils ajoutés ? `ordre.push('A'); cy.visit('/').then(() => ordre.push('C')); ordre.push('B');`
:::

## 5. Agir et vérifier

Tout test suit trois temps : **préparer**, **agir**, **vérifier**. Avant un clic, Cypress contrôle que l'élément est visible, actif, immobile et non recouvert. S'il refuse de cliquer, il protège souvent ton utilisateur.

```mermaid Avant chaque clic
flowchart TD
  A["Faire défiler jusqu'à l'élément"] --> B{"Visible et actif ?"}
  B -->|non| R["Attendre et réessayer"]
  B -->|oui| C{"Immobile et non recouvert ?"}
  C -->|non| R
  C -->|oui| D["Cliquer une fois"]
  R -->|délai dépassé| E["Échec, avec la cause"]
```

| Vérification | Écriture |
|---|---|
| Visible, absent | `should('be.visible')`, `should('not.exist')` |
| Texte exact, partiel | `should('have.text', 'x')`, `should('contain.text', 'x')` |
| Nombre | `should('have.length', 4)` |
| État d'un bouton | `should('be.disabled')` |
| Valeur d'un champ | `should('have.value', 'x')` |
| Adresse | `cy.location('pathname').should('equal', '/produits')` |

```javascript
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

La valeur attendue vient d'un calcul fait à la main, jamais d'une copie de l'écran. Pour une absence, vérifie d'abord un signe positif : la page est chargée, puis l'élément n'est pas là. Sinon, une page blanche ferait passer ton test.

:::piege force: true
`click({ force: true })` saute les contrôles. Si un voile couvre le bouton, ton test est vert et ton client est bloqué. Attends la disparition du voile, ou déclare un défaut.
:::

:::exo 5.1 | Une vérification qui ne prouve rien | moyen
Après une connexion refusée, un test écrit seulement `cy.get('#email').should('exist')`. Que manque-t-il ?
:::

## 6. Maîtriser le réseau

:::def Interception
Une règle qui surveille, modifie ou remplace les appels entre la page et le serveur. La commande est `cy.intercept`.
:::

```mermaid Trois usages de cy.intercept
flowchart TD
  P["La page appelle le serveur"] --> I{"cy.intercept"}
  I -->|observer| S["Vrai serveur : on attend la réponse"]
  I -->|remplacer| B["Réponse inventée : fixture ou objet"]
  I -->|modifier| M["Vraie réponse, retouchée"]
```

```javascript
// Observer : attendre l'appel, pas une durée
cy.intercept('POST', '/api/connexion').as('connexion');
cy.visit('/');
cy.seConnecter('testeur@example.com', 'Secret123');
cy.wait('@connexion').its('response.statusCode').should('equal', 200);

// Remplacer : simuler une panne
cy.intercept('GET', '/api/produits', {
  statusCode: 500, body: { erreur: 'panne simulée' },
});
cy.visit('/produits');
cy.get('[role=alert]').should('have.text', 'Produits indisponibles.');
```

La règle se pose **avant** l'action qui déclenche l'appel. Sinon : `No request ever occurred`. Quand plusieurs règles correspondent, la dernière posée passe en premier.

Un exemple réel : un test qui double-clique sur « Se connecter » puis compte les appels avec `cy.get('@envoi.all').should('have.length', 1)`. Sur la Boutique TP, il échoue : deux demandes partent. Sans gravité pour une connexion, ce défaut serait sérieux sur un bouton « Payer ».

| Question | Réel ou simulé ? |
|---|---|
| Le parcours normal fonctionne-t-il ? | Vrai serveur |
| L'écran gère-t-il une erreur 500 ? | Simulé |
| L'écran gère-t-il une liste vide ou très lente ? | Simulé |
| L'API respecte-t-elle son contrat ? | `cy.request`, sans page |

:::exo 6.1 | Un appel jamais vu | facile
Le test ouvre `/produits`, pose l'interception, puis attend `@liste`. Il échoue après 5 secondes. Pourquoi ?
:::

## 7. Données de test

Un test fiable choisit ses données et ne partage rien. Range chaque donnée au bon endroit :

| Donnée | Où |
|---|---|
| Valeur utile à un seul test | Dans le test |
| Jeu partagé ou réponse simulée | `cypress/fixtures` |
| Fichier, base, calcul côté Node | `cy.task` |
| Mot de passe | Variable d'environnement, lue par `cy.env` |

```mermaid Le trajet d'une tâche
sequenceDiagram
  participant T as Test, navigateur
  participant N as Node.js
  participant B as Base de test
  T->>N: cy.task, avec des données
  N->>B: insérer le client
  B-->>N: identifiant
  N-->>T: identifiant
```

```javascript
// Dans la configuration, côté Node.js
on('task', {
  total(prix) {
    return Math.round(prix.reduce((s, p) => s + p, 0) * 100) / 100;
  },
});

// Dans le test
cy.task('total', [49.9, 49.9, 19.9]).should('equal', 119.7);
```

Une tâche doit toujours renvoyer une valeur, au moins `null`. Sinon, Cypress échoue en disant qu'elle a renvoyé `undefined`.

Pour les secrets, depuis Cypress 16, `Cypress.env()` a disparu. On lit la variable au moment utile, et on coupe le journal :

```javascript
// La variable CYPRESS_MDP_TEST existe sur le PC ou le serveur
cy.env(['MDP_TEST']).then(({ MDP_TEST }) => {
  cy.get('#mdp').type(MDP_TEST, { log: false });
});
```

:::piege Une fixture vieillit
Le serveur change un nom de champ, le fichier garde l'ancien. Les tests simulés restent verts et la production casse. Garde un test de contrat sur la vraie API (chapitre 10).
:::

:::exo 7.1 | Deux tests, un client | moyen
Deux tests modifient le même client. En parallèle, l'un échoue parfois. Propose une correction.
:::

## 8. Se connecter une seule fois

Avant chaque test, Cypress vide la page, les cookies et les stockages. Chaque test part donc déconnecté. C'est l'**isolation**, et il faut la garder. Pour ne pas perdre du temps, `cy.session` enregistre une connexion, puis la restaure.

```javascript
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

```mermaid Créer ou restaurer
flowchart TD
  A["cy.session, identifiant"] --> B{"Déjà en mémoire ?"}
  B -->|non| C["Se connecter"]
  B -->|oui| D["Restaurer les cookies"]
  D --> F{"validate réussit ?"}
  F -->|non| C
  F -->|oui| G["Page blanche, puis cy.visit"]
  C --> G
```

Trois règles : l'identifiant contient tout ce qui change la session (rôle, compte), `validate` interroge vraiment le serveur, et un `cy.visit` suit toujours, car la page est blanche.

:::piege L'identifiant incomplet
Lors de la préparation du cours, `connexionRapide(email, 'faux')` est passé au vert : l'identifiant ne contenait que l'adresse, donc une session précédente a été restaurée. Lancé seul, le même test échoue avec une erreur 401. Ne teste jamais la connexion elle-même à travers une session gardée.
:::

**Changer d'origine.** Une origine, c'est le protocole, le nom et le port. Si la connexion passe par un autre site, entoure les commandes avec `cy.origin`. Les variables se passent dans `args` :

```javascript
cy.origin('http://127.0.0.1:4302', { args: { saisie } }, ({ saisie }) => {
  cy.visit('/produits');
  cy.get('#q').type(saisie);
});
```

:::exo 8.1 | Une session étrange | moyen
Un test « admin » affiche parfois l'écran d'un client. Le code commence par `cy.session('connexion', …)`. Explique le mot « parfois ».
:::

## 9. Organiser le projet

Le code change tout le temps. L'organisation sert à ce qu'un changement ne coûte qu'une correction.

```mermaid Qui appelle qui
flowchart TD
  T["Tests : l'histoire et les vérifications"] --> P["Objets de page : les gestes d'un écran"]
  T --> C["Commandes : ce qui sert partout"]
  T --> D["Fixtures : les données"]
  P --> C
```

```javascript
// cypress/pages/panier.js
export const panier = {
  ouvrir: () => cy.visit('/panier'),
  lignes: () => cy.testid('ligne'),
  total: () => cy.testid('total'),
  vider: () => cy.getByRole('button', { name: 'Vider le panier' }).click(),
};
```

Chaque élément est une **fonction** : la recherche est refaite à chaque appel. Une recherche rangée dans une propriété partirait trop tôt.

| Situation | Forme conseillée |
|---|---|
| Geste utilisé partout, comme la connexion | `Cypress.Commands.add` |
| Trouver un élément | `Cypress.Commands.addQuery`, réessayée |
| Gestes d'un écran | Objet de page |
| Calcul | Fonction ordinaire |
| Geste utilisé une seule fois | L'écrire dans le test |

Les vérifications restent dans le test : lui seul connaît la bonne valeur. Quelques règles d'équipe complètent le tout : un titre décrit un comportement, aucun `it.only` dans le code partagé, aucune pause fixe, et chaque test a été vu rouge au moins une fois.

:::exo 9.1 | Revue de code | moyen
Trouve quatre défauts : `bouton = cy.get('.btn-primary')` dans une classe, puis `payer() { this.bouton.click({ force: true }); cy.wait(5000); }`.
:::

## 10. API et composants

`cy.request` parle au serveur sans ouvrir de page. Il partage les cookies du navigateur, et `cy.intercept` ne le voit pas.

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

Vérifie le code, les champs utiles, le message d'erreur, puis l'effet réel en relisant la donnée. Un test de contrat contrôle la forme de chaque élément :

```javascript
cy.request('/api/produits').its('body').then((produits) => {
  produits.forEach((p) => {
    expect(p, p.nom).to.have.all.keys('id', 'nom', 'prix', 'stock');
    expect(p.prix, `prix de ${p.nom}`).to.be.greaterThan(0);
  });
});
```

Le mélange le plus efficace : préparer par l'API, vérifier à l'écran.

:::def Test de composant
Un test qui affiche un seul composant dans un vrai navigateur, avec des données choisies, sans démarrer l'application. `cy.mount` remplace `cy.visit`.
:::

Le modèle suivant est à adapter à ton projet. Il **n'a pas été exécuté** pour ce cours, car la Boutique TP n'utilise pas React.

```jsx
it('prévient le parent quand on ajoute un article', () => {
  cy.mount(
    <Quantite valeur={1} max={10} onChange={cy.spy().as('onChange')} />
  );
  cy.getByRole('button', { name: 'Augmenter' }).click();
  cy.get('@onChange').should('have.been.calledOnceWith', 2);
});
```

:::exo 10.1 | Le bon niveau | facile
Dix formats de prix doivent être vérifiés. Où écris-tu ces tests, et pourquoi ?
:::

## 11. Déboguer et stabiliser

Un test rouge est une information. Suis toujours le même chemin.

```mermaid Du rouge à la décision
flowchart TD
  A["Lire le message en entier"] --> B["Regarder la capture"]
  B --> C["Remonter le journal"]
  C --> D{"Qui a tort ?"}
  D -->|le test| E["Corriger le test"]
  D -->|l'application| F["Déclarer le défaut"]
```

```text
Timed out retrying after 4000ms
+ expected - actual

-'99,80 €'
+'49,90 €'
```

Le signe `-` montre la valeur **reçue**, le signe `+` la valeur **attendue**. Ici, deux claviers à 49,90 € font bien 99,80 € : le test a tort.

:::def Test instable
Un test qui passe parfois et échoue parfois, sans changement du code. En anglais : *flaky*.
:::

L'expérience du cours : dix répétitions d'un test qui parie sur une pause de 405 millisecondes, pour un serveur qui répond en 400 environ.

```barres Réussites sur 10 essais, lors de la préparation du cours
Pause fixe, sans relance | 1 | 1 sur 10, 6 s
Pause fixe, 3 relances | 4 | 4 sur 10, 23 s
Avec should | 10 | 10 sur 10, 5 s
```

Les relances coûtent du temps et cachent le problème. Ces nombres dépendent du PC : une autre exécution avec relances a donné 5 réussites sur 10. La correction, elle, supprime le pari : `cy.testid('produit').should('have.length', 4)`.

| Cause | Signe | Remède |
|---|---|---|
| Pause fixe | `cy.wait(500)` | `should`, ou `cy.wait('@appel')` |
| Lecture unique | `then` et `expect` | `should` avec une fonction |
| Données partagées | Échec selon l'ordre | Donnée propre à chaque test |
| Date | Échec en fin de mois | `cy.clock` |
| Service extérieur | Échec certains jours | `cy.intercept` |

:::exo 11.1 | Combien de fois vert ? | difficile
Un test échoue une fois sur deux, au hasard. Avec 2 relances, quelle est la probabilité qu'il paraisse vert ? Qu'en conclus-tu ?
:::

## 12. Intégration continue et rapports

:::def Intégration continue
Un serveur récupère le code à chaque envoi, l'installe, lance les tests et dit si le changement est acceptable. En abrégé : CI.
:::

```mermaid La chaîne complète
flowchart TD
  A["Envoi du code"] --> B["npm ci, puis cypress verify"]
  B --> D["cypress run"]
  D --> E["Publier rapport et captures, même en échec"]
  D --> F{"Code de sortie 0 ?"}
  F -->|oui| G["Fusion possible"]
  F -->|non| H["Fusion bloquée"]
```

Extrait pour GitHub Actions. Le fichier complet est dans `tp/projet/solution`. Il n'a pas été lancé en ligne ; ses commandes ont été exécutées sous Windows.

```yaml
      - run: npm ci
      - run: npx cypress install
      - run: npx cypress verify
      - run: npx cypress run
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with:
          name: resultats-cypress
          path: |
            resultats/
            cypress/screenshots/
```

La condition `if` est essentielle : sans elle, rien n'est publié quand un test échoue. Avec GitLab CI, la ligne équivalente est `when: always`.

| Rapport | Pour qui | Comment |
|---|---|---|
| Terminal | Toi | par défaut |
| HTML | L'équipe | `cypress-mochawesome-reporter` |
| JUnit | Le serveur de CI | `--reporter junit`, avec `[hash]` dans le nom |

Par défaut, le code de sortie est le nombre de tests en échec. Avec `--posix-exit-codes`, il vaut 1 dès qu'un test échoue. Zéro veut toujours dire vert.

Quand la suite devient longue, `--workers 2` lance plusieurs fichiers en même temps sur une machine, et `--shard 1/4` donne à chaque machine sa part. Le partage se fait par fichier entier : garde des fichiers courts et des tests indépendants.

:::retenir Le cours en cinq idées
- Le test vit dans le navigateur ; les fichiers et les secrets passent par Node.js.
- La file s'exécute ensuite ; `should` réessaie, `then` non.
- Le réseau et les données sont sous ton contrôle.
- Un code rangé se corrige à un seul endroit.
- Un test instable se guérit, il ne se relance pas.
:::

:::exo 12.1 | Que lancer, et quand ? | moyen
Ta suite dure 25 minutes. Propose ce qui tourne à chaque demande de fusion, la nuit, et avant une livraison.
:::

## 13. Corrigés

:::sol 1.1
(a) Oui, c'est un parcours web, et le refus peut être simulé. (b) Non, c'est un test de charge. (c) Non, Cypress teste le web. Un site web affiché dans une taille de téléphone, lui, conviendrait.
:::

:::sol 2.1
Ouvre l'adresse de `baseUrl` dans ton navigateur. Si elle ne répond pas, le site est arrêté ou le port est faux. Le test n'est pas en cause, puisqu'il n'a pas commencé.
:::

:::sol 3.1
`cy.getByRole('button', { name: 'Ajouter Souris' }).click()`. L'ancien sélecteur dépend de la position : un nouveau produit dans la liste ferait ajouter autre chose, sans erreur. Le nom dit exactement ce que voit l'utilisateur.
:::

:::sol 4.1
A, B, C. Le code JavaScript s'exécute d'abord en entier, donc A puis B. La fonction de `then` attend que la file se déroule, donc C arrive en dernier.
:::

:::sol 5.1
Le champ existe même si la connexion a réussi trop lentement, ou si la page affiche une erreur technique. Il faut vérifier le message exact, `E-mail ou mot de passe incorrect.`, puis l'adresse, restée sur la page de connexion.
:::

:::sol 6.1
L'appel est parti dès l'ouverture de la page, avant la surveillance. Place `cy.intercept` avant `cy.visit`. Augmenter le délai ne changerait rien, car l'appel ne se reproduira pas.
:::

:::sol 7.1
Chaque test crée son propre client, avec une adresse unique, par l'API ou par `cy.task`, avant de commencer. On évite de compter sur l'ordre des tests, ou de les lancer un par un : cela cache le problème et ralentit la suite.
:::

:::sol 8.1
Toutes les sessions portent le même nom. Si un test « client » passe avant, sa session est restaurée pour l'administrateur. Si le test « admin » passe en premier, tout va bien : d'où le mot « parfois ». Correction : `cy.session(['connexion', role], …)`.
:::

:::sol 9.1
La recherche est rangée dans une propriété et part trop tôt. Le sélecteur est une classe de style. Le clic est forcé, donc il ignore un vrai blocage. La pause est fixe. Version correcte : `payer: () => cy.getByRole('button', { name: 'Payer' }).click()`, et l'attente du résultat dans le test.
:::

:::sol 10.1
Dans un test unitaire si le format est une fonction, ou dans un test de composant s'il est dans un affichage. Dix parcours complets seraient lents, et un échec serait difficile à expliquer. Un seul parcours suffit pour vérifier que le prix s'affiche au bon endroit.
:::

:::sol 11.1
Il paraît rouge seulement si les trois essais échouent : 0,5 × 0,5 × 0,5 = 12,5 %. Il paraît donc vert 87,5 % du temps, si les essais sont indépendants. Un test complètement cassé semble presque sain : il faut compter les relances et chercher la cause.
:::

:::sol 12.1
À chaque demande de fusion : les parcours vitaux, l'API et les composants, en moins de 10 minutes, avec blocage. La nuit : la suite complète dans d'autres navigateurs, avec une personne qui lit le résultat. Avant une livraison : la suite complète sur la version exacte à livrer. Des parts avec `--shard` réduisent encore l'attente.
:::
