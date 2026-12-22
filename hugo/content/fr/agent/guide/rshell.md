---
description: Découvrez comment l'Agent Restricted Shell (rshell) exécute des commandes
  sécurisées en lecture seule sur les hosts via le Datadog MCP Server.
further_reading:
- link: mcp_server/tools/#remote-actions
  tag: Documentation
  text: Ensemble d'outils Remote Actions
- link: mcp_server/setup
  tag: Documentation
  text: Configuration du Datadog MCP Server
- link: actions/private_actions
  tag: Documentation
  text: Private Action Runner
- link: https://www.datadoghq.com/blog/investigate-hosts-without-ssh-datadog-agent-mcp/
  tag: Blog
  text: Examiner les hosts sans SSH à l'aide de Datadog Agent MCP
title: Shell restreint de l'Agent (rshell)
---
## Présentation {#overview}

L'Agent Restricted Shell (rshell) est la couche d'exécution des commandes qui sous-tend l'ensemble d'outils [`remote-actions`][1] dans le Datadog MCP Server. Lorsqu'un système d'IA ou une CLI développeur appelle [`datadog_remote_action_restricted_shell_run_command`][1], c'est rshell qui s'exécute sur le host.

rshell est un interpréteur de shell open source compatible POSIX, écrit en Go et intégré au processus Private Action Runner (PAR). Ce n'est pas un véritable shell du host. Aucun processus `bash`, `sh` ou `zsh` n'est lancé. Chaque commande est une implémentation Go conçue à cet effet avec des contraintes de sécurité explicites. Vous pouvez consulter le code source sur [GitHub][2].

## Fonctionnement {#how-it-works}

Lorsqu'une commande est invoquée :

1. Le backend Datadog reçoit la requête du client MCP.
2. La requête est transmise au PAR s'exécutant sur le host cible.
3. rshell, intégré au processus PAR, exécute la commande en tant que fonction intégrée Go.
4. La sortie est renvoyée au backend et présentée au client MCP.

Le PAR est un processus installé par le client. Il gère le canal sécurisé entre le backend Datadog et le host. rshell s'exécute au sein du PAR et n'ouvre jamais de processus shell distinct sur le host.

## Pourquoi rshell est sécurisé {#why-it-is-safe}

rshell impose les contraintes suivantes par conception :

- **Aucun accès en écriture.** rshell ne possède aucune commande permettant d'écrire dans le système de fichiers. La seule redirection de sortie autorisée est `>/dev/null`. Les fichiers ne peuvent pas être créés, modifiés ou supprimés.
- **Aucune exécution de binaire externe.** rshell ne peut pas appeler de binaires sur le host. Chaque commande est une fonction intégrée Go au sein du processus PAR. Les commandes externes sont bloquées à moins qu'un ExecHandler explicite ne soit configuré.
- **Aucune sortie réseau.** Les commandes de diagnostic réseau (`ping`, `ss`, `ip`) sont en lecture seule. `ping` bloque le mode flood ainsi que les adresses de diffusion et de multidiffusion. L'exécution en arrière-plan (`cmd &`) n'est pas prise en charge.
- **Mise sur liste d'autorisation des chemins.** Tout accès aux fichiers est limité aux répertoires configurés dans `AllowedPaths`. Vous pouvez restreindre davantage cela dans votre configuration d'Agent.
- **Liste d'autorisation de commandes contrôlée par le backend.** L'ensemble des commandes autorisées est contrôlé par version d'Agent depuis le backend Datadog, en utilisant un préfixe d'espace de noms `rshell:` (par exemple, `rshell:cat`). Chaque commande dispose d'un coupe-circuit qui permet de la désactiver immédiatement si un problème de sécurité est découvert.
- **Environnement vide par défaut.** Aucune variable d'environnement parente n'est héritée. rshell démarre avec un environnement vide, sauf si des variables sont explicitement transmises par l'appelant.

## Commandes prises en charge {#supported-commands}

Les commandes et fonctionnalités de shell suivantes sont disponibles à partir de l'Agent 7.86.

### Inspection de fichiers {#file-inspection}

| Commande | Description |
|---------|-------------|
| `cat` | Affiche le contenu d'un fichier ; prend en charge la numérotation des lignes et l'affichage des caractères non imprimables |
| `ls` | Liste le contenu d'un répertoire ; prend en charge la pagination à l'aide de `--offset` et `--limit` |
| `head` | Affiche les N premières lignes ou octets d'un fichier (par défaut : 10 lignes) |
| `tail` | Affiche les N dernières lignes ou octets d'un fichier (par défaut : 10 lignes) ; prend en charge le mode de décalage `+N` ; `-f` (suivi) est bloqué |
| `find` | Recherche des fichiers par nom, type, taille, autorisations et date de modification ; `-exec` et `-execdir` n'exécutent que les commandes rshell autorisées ; `-delete` et `-regex` sont bloqués |
| `strings` | Affiche les séquences de caractères imprimables dans les fichiers (longueur minimale par défaut : 4) |
| `stat -f` | Indique l'état du système de fichiers (type, tailles des blocs, blocs libres et disponibles, inodes) pour un chemin donné |
| `du` | Estime l'espace occupé par les fichiers ; `--exclude`, `--exclude-from` et `--files0-from` sont bloqués |
| `sha256sum` | Calcule les empreintes SHA-256 de fichiers ou vérifie les fichiers de somme de contrôle avec `-c` |

### Traitement de texte {#text-processing}

| Commande | Description |
|---------|-------------|
| `grep` | Recherche des motifs ; utilise le moteur d'expressions régulières RE2 (temps linéaire, sans retour en arrière) |
| `awk` | Traite le texte avec des programmes awk orientés POSIX ; `system()`, `getline`, les tubes de commande et la sortie vers un fichier sont bloqués |
| `jq` | Filtre et transforme les données JSON avec un sous-ensemble de jq 1.8 (champs, index, itération, tubes, `select`, `map` et plus encore) |
| `sed` | Filtre et transforme du texte ; utilise le moteur d'expressions régulières RE2 ; `-i` (modification sur place) et `-f` (fichier de script) sont bloqués |
| `cut` | Extrait des champs ou des plages d'octets des lignes |
| `tr` | Convertit, réduit les répétitions ou supprime des caractères |
| `sort` | Trie les lignes ; prend en charge le tri numérique, le tri par taille lisible et le tri inversé ; `-o` (sortie vers un fichier) est bloqué |
| `uniq` | Filtre ou signale les lignes en double |
| `wc` | Compte les lignes, les mots, les octets, les caractères ou la longueur maximale des lignes |
| `printf` | Formate et affiche les données sur la sortie standard |

### Inspection des processus et du système {#process-and-system-inspection}

| Commande | Description |
|---------|-------------|
| `ps` | Indique l'état des processus ; `-e`/`-A` affiche tous les processus ; `-f` ajoute l'UID, le PPID et l'heure de démarrage ; `-p` sélectionne par PID ; `-o` et `--sort` sélectionnent et trient les champs de sortie ; les arguments et l'environnement des processus ne sont jamais lus |
| `uname` | Affiche les informations système (Linux uniquement) |
| `uptime` | Affiche la durée de fonctionnement du système et les moyennes de charge |
| `free` | Indique l'utilisation de la mémoire et de l'espace d'échange (Linux uniquement) |
| `vmstat` | Indique les statistiques de mémoire virtuelle, d'espace d'échange, d'entrées-sorties et de processeur (Linux et macOS) |
| `df` | Indique l'utilisation de l'espace disque des systèmes de fichiers (Linux et macOS) |
| `lsof` | Liste les fichiers ouverts, y compris ceux qui restent ouverts après leur suppression (Linux uniquement) ; les chemins situés hors des emplacements autorisés apparaissent sous la forme `(restricted)` |
| `pmap` | Indique les mappages mémoire d'un processus |

### Diagnostics réseau (lecture seule) {#network-diagnostics-read-only}

| Commande | Description |
|---------|-------------|
| `ss` | Affiche les statistiques des sockets réseau ; `-p` (divulgation des processus) et `-K` (fermeture forcée) sont bloqués |
| `ip addr` / `ip link` | Affiche les adresses des interfaces réseau et les informations de la couche liaison |
| `ip route` | Affiche la table de routage IPv4 ou détermine la route vers une adresse donnée (Linux uniquement) |

### Utilitaires shell {#shell-utilities}

| Commande | Description |
|---------|-------------|
| `echo` | Écrit les arguments sur stdout |
| `cd` / `pwd` | Changer ou afficher le répertoire de travail ; les cibles doivent se trouver dans les chemins autorisés |
| `read` | Lire une ligne sur stdin et la stocker dans des variables shell |
| `xargs` | Construire et exécuter des commandes à partir de stdin ; seules les commandes rshell autorisées sont exécutées |
| `test` / `[ ]` | Évaluer des expressions conditionnelles (tests de fichiers, comparaison de chaînes et d'entiers, opérateurs logiques) |
| `help` | Afficher les fonctionnalités prises en charge et les commandes disponibles |
| `true` / `false` | Renvoyer le code de sortie 0 ou 1 |
| `exit` | Quitter le shell avec un code d'état donné |

## Fonctionnalités shell prises en charge {#supported-shell-features}

### Flux de contrôle {#control-flow}

- `for VAR in WORDS; do CMDS; done`
- `if` / `elif` / `else`
- `break` et `continue` pour le contrôle de boucle
- `&&` et `||` listes de commandes à évaluation court-circuitée
- `!` négation
- `{ CMDS; }` groupes de commandes entre accolades
- `( CMDS )` sous-shells (les changements de variables ne se propagent pas au parent)

### Tubes et redirections {#pipes-and-redirections}

- `|` transmettre stdout d'une commande à l'autre par un tube
- `<` redirection d'entrée (lecture seule, dans `AllowedPaths`)
- `>/dev/null`, `2>/dev/null`, `&>/dev/null` ignorer la sortie
- `2>&1`, `>&2` duplication des descripteurs de fichier entre stdout et stderr
- `<<DELIM` et `<<-DELIM` heredocs

Les redirections d'écriture vers toute cible autre que `/dev/null` sont bloquées.

### Variables et expansion {#variables-and-expansion}

- Affectation de variable : `VAR=value`
- Expansion de variable : `$VAR`, `${VAR}`
- `$?` dernier code de sortie
- Affectation en ligne : `VAR=value command` (limitée à cette commande)
- Substitution de commande : `$(cmd)` et `` `cmd` `` ; sortie limitée à 1 MiB
- Guillemets simples et doubles
- Globbing : `*`, `?`, `[abc]`, `[a-z]`, `[!a]`
- Continuation de ligne : `\` en fin de ligne
- Commentaires : `# text`

L'expansion arithmétique `$(( ))`, l'affectation de tableau, l'affectation par ajout (`+=`) et les opérations d'expansion de paramètres telles que `${var:-default}` ne sont pas prises en charge.

## Restreindre l'accès aux fichiers {#restrict-file-access}

Par défaut, les commandes de lecture de fichiers sont contrôlées par une liste d'autorisation de chemins gérée depuis le backend de Datadog. Vous pouvez restreindre davantage les chemins et les commandes auxquels rshell peut accéder dans la configuration de votre Agent.

```yaml
# datadog.yaml
private_action_runner:
  restricted_shell:
    allowed_paths:
      - /etc/datadog-agent/
      - /var/log/datadog/
    allowed_commands:
      - rshell:cat
      - rshell:grep
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/mcp_server/tools/#remote-actions
[2]: https://github.com/DataDog/datadog-agent/tree/main/pkg/rshell