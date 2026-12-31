---
algolia:
  tags:
  - static analysis
  - datadog static analysis
  - code quality
  - SAST
  - custom rule
description: Écrivez des règles personnalisées d'analyse statique pour vérifier la
  sécurité et la qualité de votre code.
is_beta: false
title: Règles personnalisées de Static Code Analysis (SAST)
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
    Code Security n'est pas disponible pour le {{< region-param key="dd_site_name" >}} site.
</div>
{{% /site-region %}}




[Datadog Static Code Analysis][1] vous permet de définir des règles d'analyse statique en tant que règles personnalisées. Vous pouvez partager ces règles personnalisées au sein de votre organisation.

## Organisation des règles {#rule-organization}

Les règles SAST sont organisées au sein d'ensembles de règles. Un ensemble de règles est une collection de règles. Il n'y a aucune contrainte
sur la façon dont les règles sont organisées au sein d'un ensemble de règles. Par exemple, certains utilisateurs peuvent souhaiter avoir des ensembles de règles pour un langage spécifique et d'autres pour une catégorie.

Un ensemble de règles doit avoir un nom unique composé uniquement de lettres, de chiffres et de traits d'union (`-`). Exemples de noms valides
d'ensembles de règles : `python-security`, `cobra-team-checks` ou `my-company-security-checks`.

## Écrire des règles avec l'extension VS Code {#write-rules-with-the-vs-code-extension}

La [Datadog VS Code Extension][6] comprend DDSA Rule Editor, qui permet d'écrire et de tester des règles personnalisées de manière interactive.

{{< img src="security/code_security/static_analysis/rule-editor-vscode.mp4" alt="DDSA Rule Editor dans VS Code" video=true style="width:100%;" >}}

### Prérequis {#prerequisites}

Installez la [Datadog VS Code Extension][6] depuis la marketplace VS Code et maintenez-la à jour.

### Ouvrir l'éditeur {#open-the-editor}

**Pour créer une nouvelle règle**, ouvrez la palette de commandes ({{< ui >}}Cmd+Shift+P{{< /ui >}} / {{< ui >}}Ctrl+Shift+P{{< /ui >}}) et exécutez :

```
Datadog: New DDSA Rule
```

**Pour modifier une règle existante**, faites un clic droit sur n'importe quel fichier de règle `.yaml` dans l'explorateur et sélectionnez {{< ui >}}Datadog Code Security{{< /ui >}} > {{< ui >}}Open in DDSA Rule Editor{{< /ui >}}.

Le [dépôt de modèles](#manage-rules-with-the-template-repository) inclut un fichier `.ddsainclude` qui ouvre automatiquement les fichiers YAML de règles correspondants dans l'éditeur.

### Panneaux de l'éditeur {#editor-panels}

L'éditeur comporte quatre panneaux :

| Panneau | Description |
|-------|-------------|
| En haut à gauche | Requête Tree-sitter |
| En haut à droite | Exemple de code et résultats d'analyse |
| En bas à gauche | Logique de règle JavaScript |
| En bas à droite | Visualiseur AST et sortie de console |

### Tester votre règle {#test-your-rule}

Pendant que vous écrivez, les violations apparaissent en temps réel sous forme de soulignements ondulés dans le panneau d'exemple de code. Pour exécuter votre règle sur un répertoire entier, passez à l'onglet {{< ui >}}Scan results{{< /ui >}} dans le panneau en haut à droite.

### Métadonnées de la règle {#rule-metadata}

La barre latérale rétractable vous permet de définir les métadonnées de la règle telles que le nom, la description, la catégorie, la gravité et la langue avant l'exportation.

### Enregistrer votre règle {#save-your-rule}

- **Cmd/Ctrl+S** : Enregistrer dans le fichier actuel
- **Shift+Cmd/Ctrl+S** : Enregistrer sous un nouveau fichier
- **Bouton Export** : valide les champs obligatoires et enregistre sous forme de fichier YAML

## Gérer les règles avec le dépôt de modèles {#manage-rules-with-the-template-repository}

Comme alternative à la gestion des règles personnalisées dans Datadog, le dépôt GitHub [datadog-custom-rules-template][5] fournit un workflow basé sur Git pour gérer les règles personnalisées en tant que code. Il fonctionne parallèlement à l'[extension VS Code](#write-rules-with-the-vs-code-extension) : rédigez et testez vos règles dans l'extension, puis effectuez un push vers `main` pour les synchroniser automatiquement avec Datadog.

### Démarrez {#get-started}

1. Cliquez sur **Use this template** sur le dépôt [datadog-custom-rules-template][5] pour créer votre propre copie.
2. Ajoutez vos identifiants Datadog en tant que secrets GitHub. Consultez [Authentification](#authentication).
3. Renommez `rulesets/my-custom-rules/` ou ajoutez de nouveaux répertoires d'ensembles de règles sous `rulesets/`.
4. Effectuez un push vers `main`. L'action GitHub téléverse automatiquement vos règles.

### Authentification {#authentication}

1. Dans votre dépôt GitHub, accédez à {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Secrets and variables{{< /ui >}} > {{< ui >}}Actions{{< /ui >}}.
2. Ajoutez trois secrets :
   - `DD_API_KEY` — votre clé d'API Datadog
   - `DD_APP_KEY` — votre clé d'application Datadog
   - `DD_SITE` — le nom de host de votre [site Datadog][7] (par exemple, `datadoghq.com`, `datadoghq.eu` ou `us3.datadoghq.com`)

### Fonctionnement de la synchronisation {#how-sync-works}

À chaque push vers `main`, l'action GitHub exécute `upload.py`, qui :
- **Crée** les nouveaux ensembles de règles et les nouvelles règles du dépôt
- **Met à jour** les ensembles de règles et les règles dont le contenu a changé
- **Supprime** les ensembles de règles et les règles qui ont été retirés du dépôt

Seules les règles modifiées déclenchent des appels d'API ; les règles inchangées sont ignorées.

Pour exécuter une synchronisation manuellement, dans votre dépôt GitHub, accédez à l'onglet {{< ui >}}Actions{{< /ui >}}, sélectionnez {{< ui >}}Upload Custom Rules{{< /ui >}}, puis cliquez sur {{< ui >}}Run workflow{{< /ui >}}.

### Format de fichier de règle {#rule-file-format}

Chaque répertoire d'ensemble de règles contient un `ruleset.yaml` et un fichier `.yaml` distinct pour chaque règle.

**`ruleset.yaml`**

```yaml
name: my-org-custom-rules
short_description: One-line summary
description: Longer description of what this ruleset covers.
```

**Fichier de règle**

```yaml
name: your-rule-name
short_description: One-line summary
description: Detailed description.
category: BEST_PRACTICES     # SECURITY | BEST_PRACTICES | CODE_STYLE | ERROR_PRONE | PERFORMANCE
severity: ERROR              # ERROR | WARNING | NOTICE | INFO
language: JAVASCRIPT
tree_sitter_query: <TREE_SITTER_QUERY>    # See Anatomy of a custom rule
code: |-                                  # See Anatomy of a custom rule
  function visit(node, filename, code) { <RULE_LOGIC> }
tests: []
is_published: false          # Set to true when the rule is ready for scans
```

## Anatomie d'une règle personnalisée {#anatomy-of-a-custom-rule}

Une règle personnalisée est composée de trois composants principaux :
 - Une **requête tree-sitter** qui capture les éléments AST à vérifier.
 - **Code JavaScript** qui traite les éléments AST et signale les violations.
 - **Code de test** pour tester la règle.

### Requête Tree-sitter {#tree-sitter-query}

Les règles personnalisées utilisent des [requêtes tree-sitter][3] pour interroger l'arbre de syntaxe abstraite (AST) du code et récupérer les éléments à analyser. Les éléments de l'AST sont capturés par la requête à l'aide de l'opérateur `@`.

Tous les nœuds capturés par la requête tree-sitter sont injectés dans le code JavaScript et traités ultérieurement pour
produire des violations.

### Code JavaScript {#javascript-code}

Le code JavaScript est défini dans une fonction `visit`. Cette fonction est déclenchée à chaque correspondance de la requête tree-sitter.
Si une requête tree-sitter capture un appel de fonction et que le code analysé contient 10 appels de fonction, la fonction `visit` est appelée 10 fois et chaque invocation contient la capture de l'occurrence correspondante.

La fonction `visit` a la signature `visit(node, path, code)` :
 - `node` est le contexte tree-sitter pour lequel une correspondance est recherchée.
 - `path` est le chemin en cours d'analyse (pratique pour filtrer les violations selon le chemin ou le nom de fichier).
 - `code` est le code en cours d'analyse.

Pour obtenir un nœud capturé, utilisez l'attribut `captures` du premier argument de la fonction `visit`. Par exemple, le code ci-dessous récupère le `functionName` à partir d'une requête tree-sitter. Chaque élément contient les attributs suivants :

 - `cstType` : le type tree-sitter du nœud.
 - `start` : position de début du nœud. La position contient les attributs `line` et `col`.
 - `end` : position de fin du nœud. La position contient les attributs `line` et `col`.
 - `text` : le contenu du nœud.

<div class="alert alert-danger"><code>line</code> et <code>col</code> les attributs commencent à 1. Tout résultat avec <code>line</code> ou <code>col</code> défini sur 0 est ignoré.</div>

```javascript
function visit(node, filename, code) {
  const functionNameNode = node.captures["functionName"];
  console.log("cst type");
  console.log(functionNameNode.cstType);
  console.log("start line");
  console.log(functionNameNode.start.line);
}
```

L'analyseur inclut quelques fonctions d'assistance pour vous aider à écrire des règles :
 - `buildError(startLine, startCol, endLine, endCol, message)` génère une erreur.
 - `addError(error)` signale une erreur.
 - `ddsa.getParent(node)` renvoie le parent du nœud donné, ou `undefined` si le nœud est le nœud racine.
 - `ddsa.getChildren(node)` renvoie un tableau des enfants du nœud donné, ou un tableau vide si le nœud est un nœud feuille.

### Exemples de règles {#rule-examples}

Toutes les règles par défaut de Datadog sont disponibles dans [Code Security][4]. Vous pouvez facilement les analyser et les copier pour créer vos propres règles personnalisées.


[1]: https://app.datadoghq.com/ci/code-analysis
[2]: https://tree-sitter.github.io/
[3]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[4]: https://app.datadoghq.com/ci/code-analysis/static-analysis/default-rulesets
[5]: https://github.com/DataDog/datadog-custom-rules-template
[6]: https://marketplace.visualstudio.com/items?itemName=Datadog.datadog-vscode
[7]: /fr/getting_started/site/