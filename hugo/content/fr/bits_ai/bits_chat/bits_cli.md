---
description: Utilisez Bits CLI pour discuter avec Bits dans votre terminal, avec accès
  à vos données Datadog et aux fichiers de votre projet local.
further_reading:
- link: /bits_ai/bits_chat/
  tag: Documentation
  text: Bits Chat
- link: https://github.com/datadog-labs/bits-cli
  tag: GitHub
  text: Dépôt de Bits CLI
- link: /account_management/billing/ai_credits/
  tag: Documentation
  text: Crédits IA
title: Bits CLI
---
{{< callout url="#" btn_hidden="true" header="faux">}}
  Bits CLI est en Preview.
{{< /callout >}}

## Présentation {#overview}

Bits CLI vous permet d'utiliser Bits dans votre terminal. Posez une question à Bits en langage naturel, et Bits répond en utilisant vos données Datadog et les fichiers de votre projet actuel. Bits peut également modifier des fichiers et exécuter des commandes sur votre machine.

{{< img src="bits_ai/bits_chat/bits_cli.png" alt="L'écran de démarrage de Bits CLI dans un terminal, affichant la version, le site et le répertoire du projet, une liste des conversations récentes à reprendre et l'invite Ask Bits." style="width:80%;" >}}

Pour essayer Bits CLI sur macOS ou Linux, exécutez :

```shell
brew install datadog-labs/pack/bits && bits
```

Pour Windows et d'autres options d'installation, consultez [Install](#install).

Le code source, les versions et le suivi des problèmes de Bits CLI se trouvent dans le [dépôt GitHub bits-cli][1].

Utilisez Bits CLI pour :

- Enquêter sur une alerte ou un incident tout en examinant le code qui l'a généré.
- Interroger les logs, les métriques et les traces sans quitter le terminal.
- Demander à Bits de proposer et d'appliquer un correctif, en approuvant chaque modification avant que Bits ne l'effectue.
- Poursuivre une conversation Bits Chat depuis Datadog dans votre terminal, ou ouvrir une conversation de terminal dans Datadog.

### Quand utiliser Bits CLI {#when-to-use-bits-cli}

Bits CLI est l'agent de Datadog. Les outils Datadog sont intégrés, et Bits CLI fonctionne avec vos fichiers et commandes locaux. Les autres options de ligne de commande Datadog fonctionnent différemment :

- **[Datadog MCP Server][3]** : donne à l'agent d'un autre fournisseur, tel que Claude Code ou Codex, accès aux outils Datadog. Utilisez MCP Server lorsque vous souhaitez continuer à travailler dans un agent que vous utilisez déjà.
- **[Pup][4]** : un client en ligne de commande pour les API Datadog. Pup n'inclut pas Bits.

Utilisez Bits CLI lorsque vous souhaitez des fonctionnalités spécifiques à Bits, telles que :

- Ajouter un contexte spécifique à Datadog à vos invites, comme mentionner un service, un moniteur, un incident ou un dashboard avec `@` pour l'ajouter à votre question
- Interagir avec Bits Chat depuis votre terminal et Datadog, avec la possibilité d'alterner entre les deux dans la même conversation
- Vous connecter avec votre compte Datadog, sans avoir besoin de créer des clés d'API ou de configurer une connexion pour un autre agent

## Prérequis {#requirements}

- macOS (Intel ou Apple silicon), Linux (x86_64 ou arm64) ou Windows (x86_64).
- Un utilisateur Datadog dont le rôle dispose de l'autorisation **Bits Chat Access**. Consultez [Autorisations de Bits Chat][5].

Bits CLI utilise votre rôle Datadog pour récupérer des données, de la même manière que Bits Chat. Elle ne peut lire ou modifier que les ressources Datadog que votre rôle autorise.

L'utilisation de Bits CLI consomme des [crédits IA][6].

## Installation{#install}

Sur macOS ou Linux, installez Bits CLI avec Homebrew :

```shell
brew tap datadog-labs/pack
brew install datadog-labs/pack/bits
```

Pour Windows, les binaires autonomes et les instructions de mise à jour, consultez [Installation][7] dans le dépôt bits-cli.

## Se connecter {#sign-in}

La première fois que vous exécutez `bits`, choisissez votre [site Datadog][8] et connectez-vous via votre navigateur. Bits CLI utilise OAuth, vous n'avez donc pas besoin de créer ou de gérer des clés d'API. Bits CLI stocke vos informations de connexion dans le gestionnaire d'identifiants de votre système d'exploitation.

Une fois connecté, Bits CLI dispose des mêmes outils Datadog que Bits Chat.

## Utiliser Bits CLI {#use-bits-cli}

Démarrez Bits CLI depuis le projet sur lequel vous souhaitez travailler :

```shell
cd <PROJECT_DIRECTORY>
bits
```

Saisissez une invite et appuyez sur <kbd>Entrée</kbd>. Pour ajouter un contexte Datadog, saisissez `@` et recherchez un service, un moniteur, un incident ou un dashboard. Pour joindre une image, déposez-la dans l'invite.

## Commandes Bits CLI {#bits-cli-commands}

Utilisez les commandes suivantes dans une session Bits CLI :

| Commande | Description |
| --- | --- |
| `/new` | Démarrez une nouvelle conversation. |
| `/resume` | Choisissez une conversation récente pour continuer. |
| `/fork` ou `/branch` | Copiez la conversation actuelle et continuez dans la copie. La conversation originale ne change pas. |
| `/rename` | Renommez la conversation actuelle. |
| `/web` | Ouvrez la conversation actuelle dans Datadog. |
| `exit`, `quit`, ou <kbd>Ctrl</kbd>+<kbd>D</kbd> | Quittez Bits CLI. |

Pour toutes les commandes et options, exécutez `bits --help`.

## Continuer une conversation entre Datadog et votre terminal {#continue-a-conversation-between-datadog-and-your-terminal}

Les conversations Bits CLI sont des conversations Bits Chat ; vous pouvez donc déplacer une conversation entre Bits Chat dans Datadog et votre terminal à tout moment. Par exemple, commencez à examiner une alerte dans Bits Chat. Ensuite, ouvrez la même conversation depuis le dépôt du service et demandez à Bits de trouver et de corriger le code à l'origine de l'alerte.

- **De Datadog à votre terminal** : exécutez `/resume` et choisissez la conversation, ou démarrez Bits CLI avec l'ID de la conversation. Bits conserve l'historique complet de la conversation.

  ```shell
  bits --conversation <CONVERSATION_ID>
  ```

- **De votre terminal à Datadog** : exécutez `/web` pour ouvrir la conversation actuelle dans Datadog.

Pour essayer une approche différente sans modifier la conversation originale, exécutez `/fork` pour continuer dans une copie.

Les conversations restent dans votre [historique Bits Chat][9], sont privées par défaut et suivent les mêmes règles de partage que les autres conversations Bits Chat.

## Approuver les actions {#approve-actions}

Bits demande votre approbation avant de lire un fichier dans votre projet, de modifier un fichier ou d'exécuter une commande. Chaque demande affiche le fichier ou la commande complète, ainsi que son emplacement d'exécution.

| Action | Lorsque Bits demande | Notes |
| --- | --- | --- |
| Lire un fichier | Avant de lire un fichier dans votre projet | Bits reçoit le contenu des fichiers approuvés dans le cadre de la conversation. |
| Modifier un fichier | Avant de créer ou de modifier un fichier dans votre projet | Bits affiche les différences apportées par la modification. |
| Exécuter une commande | Avant d'exécuter une commande shell | La commande s'exécute sur votre machine avec les autorisations de votre utilisateur. |

Lorsque Bits demande une approbation, vous pouvez approuver l'action unique ou approuver ce type d'action pour le reste de la session. Pour approuver toutes les actions pour le reste de la session sans demande de confirmation, sélectionnez {{< ui >}}Switch to full access{{< /ui >}}.

<div class="alert alert-warning">Les outils de fichiers sont limités au répertoire de votre projet, mais pas les commandes shell. Une commande shell peut lire ou modifier tout ce à quoi votre compte utilisateur peut accéder. Lisez chaque commande avant de l'approuver.</div>

## Instructions et compétences du projet {#project-instructions-and-skills}

Pour donner des instructions à Bits pour un projet, comme la façon de le compiler et de le tester, ajoutez un fichier `AGENTS.md` ou `CLAUDE.md` à la racine du projet. Bits CLI charge automatiquement le fichier au début de chaque session, sans demande d'approbation.

Les compétences que vous ajoutez apparaissent sous forme de commandes slash. Pour voir les compétences disponibles dans la session actuelle, tapez `/`.

## Retours {#feedback}

Signalez les bogues et demandez des fonctionnalités sur [GitHub Issues][10]. Consultez les notes de publication de chaque version sur [GitHub Releases][11].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/bits-cli
[2]: /fr/integrations/guide/source-code-integration/
[3]: /fr/mcp_server/
[4]: /fr/cli/
[5]: /fr/bits_ai/bits_chat/#permissions
[6]: /fr/account_management/billing/ai_credits/
[7]: https://github.com/datadog-labs/bits-cli#installation
[8]: /fr/getting_started/site/
[9]: /fr/bits_ai/bits_chat/#chat-history
[10]: https://github.com/datadog-labs/bits-cli/issues
[11]: https://github.com/datadog-labs/bits-cli/releases