---
description: Apprenez à définir une règle personnalisée dans Datadog.
title: Tutoriel de création d'une règle personnalisée pour l'analyse statique du code
---
Ce tutoriel montre comment écrire une règle personnalisée pour vérifier le code. Le tutoriel utilise une règle très simple qui vérifie si le code contient un appel à la fonction Python `foo` avec un argument nommé `bar`.

Voici l'exemple de code que nous voulons détecter :

```python
foo(bar)
```


## Étape 1 : créer un ensemble de règles {#step-1-create-a-ruleset}

Accédez à [ensembles de règles personnalisés][1] et créez un nouvel ensemble de règles nommé `tutorial`.

{{< img src="/security/code_security/custom_rule_tutorial_ruleset.png" alt="Ensemble de règles créé" style="width:100%;" >}}

## Étape 2 : créer une règle {#step-2-create-a-rule}

Créez une règle nommée `tutorial-rule`. Assurez-vous de sélectionner le langage `Python`.

### Étape 2.1 : tester la règle avec un exemple {#step-21-test-the-rule-with-an-example}

Ajoutez un exemple de code pour tester la règle. À chaque modification ou mise à jour de la règle (capture tree-sitter
ou code de test), Datadog exécutera la règle sur le code et fournira un retour.

Saisissez le nom de fichier `test.py` et ajoutez le code ci-dessous.

```python
foo(bar)
foo(baz)
```

### Étape 2.2 : écrire une requête tree-sitter {#step-22-write-a-tree-sitter-query}

Écrivez une [requête tree-sitter][2] qui définit les nœuds à capturer dans le code. Dans cet exemple,
l'objectif est de capturer un appel de fonction dont le nom est `foo` et dont l'un des arguments est `bar`.

La requête tree-sitter est présentée ci-dessous. Elle comporte trois captures :
 - `funcName` capture le nom de la fonction et exécute un prédicat pour vérifier son nom.
 - `arg` capture le nom des arguments.
 - `func` capture l'appel de fonction avec tous les arguments. Cette capture sert à signaler la violation dans le code.

```
(call
    function: (identifier) @funcName
    arguments: (argument_list
        (identifier) @arg
    )
    (#eq? @funcName "foo")
    (#eq? @arg "bar")
)@func
```

### Étape 2.3 : écrire le code de la règle en JavaScript {#step-23-write-javascript-rule-code}

Écrivez le code JavaScript pour signaler la violation. Le code récupère d'abord les captures (`func` et `funcName`), puis vérifie si le nom de la fonction est différent de `foo` et, si c'est le cas, s'arrête. Enfin, il signale une violation.

La violation utilise la gravité et la catégorie définies dans la règle, donc `buildError` ne les prend pas comme arguments.

```javascript
function visit(query, filename, code) {
  // Get the func captures so that we can know the line/col where to put a violation
  const func = query.captures["func"];

  // Get the funcname to later get the name of the function
  const funcNameNode = query.captures["funcName"];

  // Check if the name of the function is not foo. This is already done in the tree-sitter query
  // and here only to show how to use getCodeForNode
  const funcNameFromCode = getCodeForNode(funcNameNode, code);
  if (funcNameFromCode !== "foo") {
    return;
  }

  // Report a violation
  addError(
    buildError(
      func.start.line, func.start.col,
      func.end.line, func.end.col,
      "do not use bar as argument"
    )
  )
}
```


{{< img src="/security/code_security/custom_rule_tutorial_rule_created.png" alt="Règle créée" style="width:100%;" >}}


## Étape 3 : utiliser la règle {#step-3-use-the-rule}

Pour utiliser la règle, effectuez l'une des actions suivantes :
 - Créez un fichier `code-security.datadog.yaml` à la racine de votre dépôt contenant l'ensemble de règles.
 - Ajoutez la règle dans [vos paramètres][3], pour la configuration à l'échelle de l'organisation ou du dépôt.


Une configuration valide pour utiliser cet ensemble de règles (et aucun autre) ressemble à ce qui suit. Cette configuration désactive intentionnellement tous les ensembles de règles par défaut, y compris les ensembles de règles SAST natifs de l'IA :

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - tutorial
```

{{< img src="/security/code_security/custom_rule_tutorial_configuration2.png" alt="Configuration avec une règle personnalisée" style="width:100%;" >}}

[1]: https://app.datadoghq.com/ci/code-analysis/static-analysis/custom-rulesets
[2]: https://tree-sitter.github.io/tree-sitter/using-parsers/queries/index.html
[3]: https://app.datadoghq.com/security/configuration/code-security/settings