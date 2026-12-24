# Cypress : du premier test à l'intégration continue

**Auteur : Idriss Kriouile, Tech Lead Automation et QA.**

Un cours complet en français simple, pour apprendre Cypress par la pratique. Il convient à une personne qui débute en automatisation, et va jusqu'aux sujets d'un projet professionnel : réseau simulé, sessions, organisation, tests instables et CI.


[![Couverture du cours](support/couverture.jpg)](https://salistar.com/formation/cypress)

- **Suivre le cours en ligne** : https://salistar.com/formation/cypress
- **Support écrit** : [PDF, 21 pages](support/cours-cypress.pdf)
- **Travaux pratiques et corrigés** : [archive ZIP](support/tp-cypress.zip) ou dossier [tp](tp)
- **Vidéos** : 12 modules, 1 h 57 au total, dans la [publication « videos »](../../releases/tag/videos), sous-titres dans [sous-titres](sous-titres)

## Ce que tu sauras faire

- Installer Cypress et réparer les pannes d'installation courantes
- Choisir un sélecteur qui résiste aux changements de la page
- Expliquer la file de commandes et savoir ce qui est réessayé
- Écrire des vérifications qui prouvent vraiment quelque chose
- Attendre, modifier ou simuler un appel réseau
- Garder une connexion entre les tests sans les rendre dépendants
- Lire un échec, décider qui a tort et guérir un test instable
- Lancer la suite dans une CI et publier un rapport utile

## Prérequis

- Savoir ouvrir un terminal et créer un dossier
- Lire un peu de JavaScript, ou accepter de l'apprendre en route
- Un ordinateur avec Node.js 22, 24 ou 26, Chrome ou Edge, et environ 2 Go libres

## Programme

| Module | Titre | Objectif |
|---|---|---|
| 1 | [Comprendre Cypress](modules/01-comprendre-cypress.md) | Savoir ce que fait Cypress, où s'exécute ton test, et quand choisir cet outil. |
| 2 | [Installer Cypress et réussir un premier test](modules/02-installer-premier-test.md) | Installer Cypress sous Windows, lancer un premier test vert, et résoudre les pannes de départ. |
| 3 | [Trouver les bons éléments : sélecteurs et requêtes](modules/03-selecteurs-requetes.md) | Choisir un sélecteur qui résiste aux changements, et lire les messages quand Cypress ne trouve rien ou trouve trop. |
| 4 | [La file de commandes et les réessais](modules/04-file-et-reessais.md) | Comprendre dans quel ordre Cypress exécute ton code, lire une valeur correctement, et savoir ce qui est réessayé. |
| 5 | [Agir et vérifier : actions et assertions](modules/05-actions-assertions.md) | Simuler les gestes d'un utilisateur, écrire des vérifications qui prouvent vraiment quelque chose, et comprendre un clic refusé. |
| 6 | [Maîtriser le réseau avec cy.intercept](modules/06-reseau-intercept.md) | Observer, attendre, remplacer ou casser une réponse du serveur, pour tester ce qui est difficile à provoquer. |
| 7 | [Données de test : fixtures, tâches et secrets](modules/07-donnees-fixtures-taches.md) | Donner à chaque test des données propres, les ranger au bon endroit, et protéger les mots de passe. |
| 8 | [Se connecter une seule fois avec cy.session](modules/08-connexion-session.md) | Garder une connexion entre les tests sans les rendre dépendants, et changer d'origine proprement. |
| 9 | [Commandes personnalisées et organisation du projet](modules/09-organiser-le-projet.md) | Ranger son code pour qu'une équipe puisse le lire, le corriger et le faire grandir sans douleur. |
| 10 | [Tester une API et un composant](modules/10-api-composants.md) | Descendre sous l'écran avec cy.request, et isoler un bouton ou un champ avec un test de composant. |
| 11 | [Déboguer et stabiliser les tests](modules/11-debogage-tests-instables.md) | Lire un échec avec méthode, décider qui a tort, et guérir un test instable au lieu de le relancer. |
| 12 | [Intégration continue et rapports](modules/12-ci-rapports.md) | Lancer les tests à chaque changement, publier un rapport que l'équipe lit, et répartir le travail quand la suite grandit. |

## Comment suivre le cours

1. Suis les modules dans l'ordre. Chacun se termine par un exercice et son corrigé.
2. Fais le TP indiqué ci-dessous avant de passer à la suite.
3. Garde `cours.md` comme support écrit : idées, tableaux, exercices et corrigés.

| Après | TP | Durée indicative |
|---|---|---|
| Modules 1 et 2 | [TP 1. Installer et réussir un premier test](tp/tp-1-installer.md) | 1 h |
| Modules 3 à 7 | [TP 2. Connexion, panier et réseau](tp/tp-2-ecrire.md) | 1 h 30 |
| Modules 8 à 10 | [TP 3. Session, commandes et objets de page](tp/tp-3-session.md) | 1 h 15 |
| Modules 11 et 12 | [TP 4. Déboguer, stabiliser et automatiser](tp/tp-4-deboguer-ci.md) | 1 h 15 |

## Lancer la solution

```powershell
# Entrer dans le projet terminé
cd tp/projet/solution
# Installer les versions exactes
npm ci
# Lancer les 55 tests ; le site d'entraînement démarre tout seul
npm test
```

Le résultat attendu est `All specs passed!`. Le détail de chaque commande est dans le TP 4.

## Structure du dossier

| Chemin | Contenu |
|---|---|
| `modules/` | Les 12 modules : diapositives et narration |
| `captures/` | Les captures réelles utilisées dans les modules |
| `tp/` | Les 4 TP pas à pas, avec solutions |
| `tp/projet/depart` | Le projet de départ, sans test |
| `tp/projet/solution` | Le projet terminé : 26 fichiers, 55 tests, et des échecs volontaires pour s'exercer |
| `cours.md` | Le support écrit |
| `lexique.txt` | La prononciation des mots anglais, pour la voix |
| `infos.json` | La fiche du cours |

## Versions et limites

Le code des TP a été exécuté sous Windows 11 avec Node.js 24.19.0, Cypress 16.7.0 et Chrome 159. Trois parties sont des modèles non exécutés, signalés comme tels dans le cours : les tests de composants React, le fichier GitHub Actions (non lancé en ligne) et l'exemple GitLab CI.

Le site testé, la Boutique TP, est fictif et tourne seulement sur ton PC. Le compte `testeur@example.com` est un compte d'essai public.

## Crédits

Cours conçu par Idriss Kriouile, Ingénieur QA Senior, Test Automation et Qualité en CI/CD, aujourd'hui Tech Lead Automation & QA chez ALTEN. Textes préparés avec l'aide d'outils d'IA. Narration en voix de synthèse Kokoro, entraînée sur la voix française SIWIS (CC BY 4.0). Sous-titres synchronisés avec Whisper.
