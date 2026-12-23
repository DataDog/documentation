---
description: Ajouter un nouvel attribut avec le résultat d'un modèle fourni
further_reading:
- link: /logs/log_configuration/pipelines
  tag: Documentation
  text: Découvrir Datadog Pipelines
processor_type: string-builder-processor
title: Processeur de générateur de chaînes
---
## Présentation {#overview}

Utilisez le processeur de générateur de chaînes pour ajouter un nouvel attribut (sans espaces ni caractères spéciaux) à un log avec le résultat du modèle fourni. Cela permet l'agrégation de différents attributs ou chaînes brutes en un seul attribut.

Le modèle est défini à la fois par du texte brut et des blocs avec la syntaxe `%{attribute_path}`.

**Remarques** :

* Ce processeur n'accepte que les attributs avec des valeurs ou un tableau de valeurs dans le bloc (voir les exemples dans la section UI ci-dessous.
* Si un attribut ne peut pas être utilisé (objet ou tableau d'objets), il est remplacé par une chaîne vide ou l'opération entière est ignorée selon votre sélection.
* Si un attribut cible existe déjà, il est écrasé par le résultat du modèle.
* Les résultats d'un modèle ne peuvent pas dépasser 1 024 caractères.

## Cas d'utilisation {#use-cases}
- Affichez un message qui inclut l'utilisateur et l'action, comme les logs GSuite où le générateur de chaînes construit un attribut contenant `Actor %{usr.email} performed an event %{evt.name}`.
- Reconstruire une URL, facilitant ainsi la navigation vers une application externe.


## Configuration {#setup}

Définissez le processeur de générateur de chaînes sur la [page {{< ui >}}Pipelines{{< /ui >}}][1] :

{{< img src="logs/log_configuration/processor/stringbuilder_processor.png" alt="Processeur de générateur de chaînes" style="width:80%;">}}

Avec le log suivant, utilisez le modèle `Request %{http.method} %{http.url} was answered with response %{http.status_code}` pour renvoyer un résultat. Par exemple :


```json
{
  "http": {
    "method": "GET",
    "status_code": 200,
    "url": "https://app.datadoghq.com/users"
  },
  "array_ids": [123, 456, 789],
  "array_users": [
    {"first_name": "John", "last_name": "Doe"},
    {"first_name": "Jack", "last_name": "London"}
  ]
}
```

Renvoie ce qui suit :

```text
Request GET https://app.datadoghq.com/users was answered with response 200
```

**Remarque** : `http` est un objet et ne peut pas être utilisé dans un bloc (`%{http}` échoue), tandis que `%{http.method}`, `%{http.status_code}` ou `%{http.url}` renvoient la valeur correspondante. Les blocs peuvent être utilisés sur des tableaux de valeurs ou sur un attribut spécifique au sein d'un tableau.

* Par exemple, l'ajout du bloc `%{array_ids}` renvoie :

   ```text
   123,456,789
   ```

* `%{array_users}` ne renvoie rien car il s'agit d'une liste d'objets. Cependant, `%{array_users.first_name}` renvoie une liste de `first_name` contenus dans le tableau :

  ```text
  John,Jack
  ```

## État des logs avant et après {#before-and-after-state-of-logs}

{{% collapse-content title="Exemple : construction d'un message lisible avec le processeur de générateur de chaînes" level="h3" %}}

**Avant :**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  }
}
```

**Processeur de générateur de chaînes**

Créez un processeur de générateur de chaînes pour générer un message récapitulatif plus lisible.


**Après traitement :**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  },
  "summary": "Actor alice@example.com performed event file_deleted on file abc123"
}
```

Cela facilite grandement le filtrage, la recherche et l'affichage des messages d'audit destinés aux utilisateurs dans les dashboards ou les workflows.

{{% /collapse-content %}}


## API {#api}

Utilisez l'[endpoint Datadog Log Pipeline API][2] avec la charge utile JSON suivante pour le processeur de génération de chaînes :

```json
{
  "type": "string-builder-processor",
  "name": "<PROCESSOR_NAME>",
  "is_enabled": true,
  "template": "<STRING_BUILDER_TEMPLATE>",
  "target": "<TARGET_ATTRIBUTE>",
  "is_replace_missing": true
}
```

| Paramètre            | Type    | Requis | Description                                                                                                                                       |
|----------------------|---------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `type`               | Chaîne  | Oui      | Type du processeur.                                                                                                                            |
| `name`               | Chaîne  | Non       | Nom du processeur.                                                                                                                            |
| `is_enabled`         | Booléen | Non       | Indique si le processeur est activé ou non ; valeur par défaut : `false`.                                                                                          |
| `template`           | Chaîne  | Oui      | Une formule avec un ou plusieurs attributs et du texte brut.                                                                                               |
| `target`             | Chaîne  | Oui      | Le nom de l'attribut qui contient le résultat du modèle.                                                                               |
| `is_replace_missing` | Booléen | Non       | Si `true`, remplace tous les attributs manquants de `template` par une chaîne vide. Si `false`, ignore l'opération pour les attributs manquants. Par défaut : `false`. |


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs/pipelines
[2]: /fr/api/v1/logs-pipelines/