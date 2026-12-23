---
description: Créez, lisez et modifiez des notebooks en tant que documents Markdown,
  ou mettez à jour des sections, tâches et widgets individuels.
title: Travailler avec des notebooks via l'API
---
{{< callout url="/help/" header="faux" btn_hidden="true" >}}
L'API Notebooks v2 est en préversion et est susceptible d'être modifiée. Contactez le [support Datadog](/help/) pour nous faire part de vos commentaires.
{{< /callout >}}

Utilisez l'API Notebooks v2 pour créer et gérer des notebooks à partir de scripts, d'intégrations et d'agents. Lire et écrire un notebook complet au format Markdown, effectuer des modifications de texte précises ou cibler une section, une tâche ou un widget par son ID.

Les API v1 et v2 fonctionnent sur les mêmes notebooks. Les clients v1 existants peuvent continuer à utiliser l'[API v1][1]. Pour les schémas d'endpoint, les autorisations et les codes de réponse, consultez la [référence de l'API Notebooks][1]. Pour la syntaxe du contenu, consultez [Notebooks Flavored Markdown][2].

## Choisir une représentation {#choose-a-representation}

Utilisez la même URL de ressource avec différents en-têtes HTTP :

| En-tête | Objectif |
| --- | --- |
| `Accept: text/markdown` | Lire un document avec un titre H1 principal et un frontmatter YAML pour les autres métadonnées. |
| `Accept: application/vnd.api+json` | Lire une ressource JSON:API avec des attributs, des relations et des ID. |
| `Content-Type: text/markdown` | Écrire un document Markdown ou un fragment de contenu. |
| `Content-Type: application/json` | Écrire une ressource JSON ou une requête d'opération de contenu. |

Les formats de requête et de réponse sont indépendants. Par exemple, soumettez du JSON et demandez une réponse Markdown. Les demandes de ressources acceptent également `application/vnd.api+json` ; les opérations de contenu JSON nécessitent spécifiquement `application/json`. Les réponses JSON et toutes les erreurs utilisent `application/vnd.api+json`, y compris les erreurs pour les demandes Markdown.

Sans `Accept`, les réponses utilisent JSON:API par défaut. Un format de réponse non pris en charge renvoie `406` ; un `Content-Type` de requête non pris en charge ou manquant renvoie `415`.

## Créer et lire un notebook {#create-and-read-a-notebook}

Les exemples utilisent des clés d'API et d'application. Définissez `DD_API_KEY` et `DD_APP_KEY` dans l'environnement. La clé d'application nécessite `notebooks_read` pour les lectures et `notebooks_write` pour les écritures, ainsi qu'un accès au notebook. Pour d'autres options d'authentification, consultez [Authentification][3].

Créer `notebook.md` :

```markdown
---
tags:
  - "service:checkout"
time:
  live_span: 1h
---

# Checkout latency investigation

## Findings

Latency increased after the deploy.

## Next steps

- [ ] Check database connection wait time
```

Envoyez le document à l'API :

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: application/vnd.api+json' \
  --data-binary @notebook.md
```

Une création réussie renvoie `201`, le notebook complet et un en-tête `Location`. Enregistrez `data.id` à partir de la réponse JSON. Remplacez `<NOTEBOOK_ID>` dans les exemples suivants par cet ID.

Lisez le notebook au format Markdown :

```shell
curl 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Accept: text/markdown'
```

### Titres et métadonnées {#titles-and-metadata}

Une réponse Markdown de document complet commence par un frontmatter optionnel, suivi d'un H1 contenant le titre du notebook. Le `attributes.markdown` JSON inclut le même H1 ; `attributes.title` représente le même titre stocké. Le titre H1 n'est pas une section dans le corps du notebook.

Les écritures de document complet consomment le H1 initial en tant que titre. Les titres suivants restent dans le corps du texte, même s'ils répètent le titre. Les fragments ajoutés et les remplacements de section conservent tous leurs titres en tant que contenu du corps.

La création nécessite un titre provenant du H1, un `title` JSON explicite ou un frontmatter `title` non vide lorsqu'il n'y a pas de H1 initial non vide. Les H1 vides et les titres de frontmatter vides sont considérés comme absents. Les mises à jour sans titre fourni conservent le titre existant. Un `title: ""` JSON explicite l'efface intentionnellement.

Si une requête JSON fournit à la fois `title` et un titre de document, ils doivent concorder lors de la création. Lors d'une mise à jour, si exactement l'un d'eux correspond au titre stocké, l'autre valeur l'emporte. Si les deux changent pour des valeurs différentes, la requête renvoie `422`. Cette comparaison ne fournit pas de protection contre les écritures obsolètes.

Utilisez `PATCH /api/v2/notebooks/<NOTEBOOK_ID>` avec JSON pour mettre à jour les métadonnées sans remplacer le contenu :

```json
{
  "data": {
    "type": "notebooks",
    "id": "<NOTEBOOK_ID>",
    "attributes": {
      "tags": ["service:checkout", "team:payments"]
    }
  }
}
```

Les attributs omis restent inchangés. Un PATCH Markdown complet du document remplace le corps du texte et applique les métadonnées de frontmatter fournies. Le frontmatter en lecture seule est ignoré ; les champs inscriptibles inconnus sont rejetés. Dans les écritures de ressources JSON, fournissez les métadonnées en tant qu'attributs. Les clients utilisant uniquement le corps du texte doivent utiliser les opérations de contenu ci-dessous.

## Choisir une opération de contenu {#choose-a-content-operation}

Envoyez les modifications du document à `POST /api/v2/notebooks/<NOTEBOOK_ID>/content` :

| Opération | Utilisation | JSON `data` |
| --- | --- | --- |
| `append` | Ajoutez du contenu à la fin du notebook ou d'une section, après ses descendants. | `{"markdown":"More notes."}` |
| `replace` | Remplacez le document complet ou une sous-arborescence de section. | `{"markdown":"## Findings\n\nUpdated notes."}` |
| `edit` | Remplacez un texte existant par correspondance exacte, éventuellement dans une section. | `{"old_text":"before","new_text":"after"}` |
| `remove` | Effacez le corps ou supprimez une sous-arborescence de section. | Omettez `data`. |

Une requête JSON contient un tableau `operations`. Fournissez une opération d'ajout, de remplacement ou de suppression, ou un lot ordonné de 1 à 100 modifications. Les lots mixtes et les opérations multiples autres que des modifications sont rejetés. Chaque opération peut avoir son propre périmètre de section.

Toute demande de contenu réussie renvoie `200` et le notebook complet qui en résulte, y compris pour les demandes limitées au périmètre d'une section, les suppressions et les opérations sans effet. Utilisez cette réponse comme résultat de l'écriture. Les mises à jour de tâches et de widgets renvoient plutôt la tâche ou le widget mis à jour.

Le remplacement et les modifications de l'ensemble du document incluent le titre H1, donc le modifier peut renommer le notebook. Les opérations d'ajout et les opérations limitées au périmètre d'une section préservent le titre. Les opérations sur le contenu laissent les autres métadonnées du notebook inchangées.

### Ajouter du contenu {#append-content}

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: application/json' \
  --header 'Accept: text/markdown' \
  --data '{"operations":[{"op":"append","data":{"markdown":"## Update\n\nThe rollback reduced latency."}}]}'
```

Une opération unique peut également utiliser Markdown. Définissez un paramètre de requête `op` explicite et envoyez le fragment en tant que corps :

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content?op=append' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: text/markdown' \
  --data-binary @update.md
```

Pour les requêtes JSON, placez les champs d'opération dans le corps. Pour les requêtes Markdown, placez-les dans la requête. La combinaison d'opérations JSON avec des paramètres de requête liés à l'opération renvoie `400`, même lorsque les valeurs concordent. Encodez les valeurs de requête en URL et fournissez chaque paramètre une seule fois.

### Modifier le texte par correspondance exacte {#make-exact-text-edits}

Utilisez une modification lors du changement d'une partie d'un paragraphe existant :

```json
{
  "operations": [
    {
      "op": "edit",
      "data": {
        "old_text": "Latency increased after the deploy.",
        "new_text": "Latency returned to normal after the rollback.",
        "expected_match_count": 1
      }
    }
  ]
}
```

La correspondance est littérale, sensible à la casse et non chevauchante. Elle ne normalise pas les espaces ou l'Unicode et n'interprète pas les expressions régulières. `old_text` doit être non vide. Un `new_text` vide supprime les correspondances. `expected_match_count` a pour valeur par défaut `1` et doit être un entier positif ; chaque correspondance n'est remplacée que lorsque le nombre est égal à la valeur attendue.

Pour un traitement par lots, les modifications ultérieures voient les résultats des modifications précédentes. Le traitement par lots est atomique : si une modification ou la validation finale échoue, aucun des changements n'est enregistré. Les limites de taille de document et de traitement peuvent rejeter un lot avec `413` même s'il contient moins de 100 modifications. Les requêtes parallèles ne fournissent pas l'ordre ou l'atomicité d'un lot.

Un `reasoning: {"explanation":"Correct the confirmed recovery time."}` optionnel à l'échelle de la requête enregistre la raison du changement de contenu sans ajouter cette explication au document. L'explication accepte le Markdown et a une limite de 1 000 caractères. Fournissez-le avec `operations` ; les requêtes Markdown ne comportent pas de justification.

### Travailler au sein d'une section {#work-within-a-section}

Lisez `GET /api/v2/notebooks/<NOTEBOOK_ID>/sections` au format JSON pour découvrir les identifiants de section. Récupérez `/sections/<SECTION_ID>` pour lire une section. Les ID identifient les nœuds du document et restent stables lorsque le texte des titres change.

Pour remplacer une section, utilisez l'ID renvoyé :

```json
{
  "operations": [
    {
      "op": "replace",
      "scope": {"type": "notebook_sections", "id": "<SECTION_ID>"},
      "data": {"markdown": "## Findings\n\nThe rollback restored normal latency."}
    }
  ]
}
```

Un remplacement de section non vide doit commencer par un titre. Son premier titre conserve l'ID de la section sélectionnée. Un remplacement vide ou composé uniquement de caractères d'espacement supprime la section. La modification des niveaux de titre peut restructurer la hiérarchie environnante, c'est pourquoi la réponse contient le notebook complet.

Utilisez le même `scope` lors d'une modification pour limiter à cette section la recherche de correspondances et leur décompte. Un périmètre indisponible renvoie une erreur ; le serveur n'élargit pas la requête à l'ensemble du document. Pour les requêtes Markdown, fournissez `scope[type]=notebook_sections` et `scope[id]=<SECTION_ID>` en tant que paramètres de requête encodés en URL.

L'omission du périmètre cible le document complet. Un périmètre `notebooks` explicite est équivalent lorsque son ID correspond à l'URL du notebook.

## Lire et mettre à jour les tâches et les widgets {#read-and-update-tasks-and-widgets}

Utilisez des ressources structurées pour l'état des tâches et les définitions des widgets :

| Ressource | Lire | Mettre à jour |
| --- | --- | --- |
| Sections | `GET /sections` ou `/sections/<SECTION_ID>` | Utilisez une opération de contenu délimitée. |
| Tâches | `GET /tasks` ou `/tasks/<TASK_ID>` | `PATCH /tasks/<TASK_ID>` avec `text`, `checked` ou les deux. |
| Widgets | `GET /widgets` ou `/widgets/<WIDGET_ID>` | `PATCH /widgets/<WIDGET_ID>` avec `definition`, `graph_size`, `time` ou `split_by`. |

Les chemins sont relatifs à `/api/v2/notebooks/<NOTEBOOK_ID>`. Les requêtes PATCH de ressource utilisent un objet JSON:API `data` avec l'ID correspondant, le type de ressource (`notebook_tasks` ou `notebook_widgets`) et `attributes`.

Les définitions de widgets utilisent les [schémas de widgets de dashboard][4]. Un `definition` fourni remplace la définition entière ; conservez les champs qui doivent rester. Les titres de widgets appartiennent à `definition.title`. Utilisez l'endpoint structuré du widget pour modifier un graphique au lieu de modifier sa clôture Markdown sérialisée.

Ajoutez `?include=sections,tasks,widgets` à une requête GET de notebook JSON pour récupérer les ressources associées en une seule réponse. Le Markdown des sections n'est inclus que sur demande via `fields[notebook_sections]` ; consultez la référence de l'API pour la sélection des champs. Les réponses Markdown ignorent `include`. Les listes de sections et de tâches au format Markdown sont des rapports, plutôt que des formats de mutation aller-retour. Les ressources autonomes de widgets utilisent JSON.

## Gérer les conflits et les écritures incertaines {#handle-conflicts-and-uncertain-writes}

Les modifications protégées vérifient le contenu exact par rapport au dernier document enregistré. Une incohérence dans le nombre de correspondances, une section manquante ou une modification conflictuelle des données enregistrées peut renvoyer `409`. Lisez le dernier état, inspectez `code` et `source` de l'erreur, et ajustez la modification prévue avant de réessayer. Utilisez une chaîne exacte plus longue ou un périmètre limité à une section pour résoudre les correspondances ambiguës.

Il n'y a aucune garantie d'idempotence des requêtes. Une réponse perdue peut suivre une écriture réussie. Lisez le notebook et vérifiez son état avant de répéter une mutation : les nouvelles tentatives à l'aveugle peuvent créer des notebooks en double, ajouter deux fois le même texte ou appliquer une modification deux fois. Les protections par correspondance exacte ne suffisent pas à rendre chaque modification sûre à répéter.

Par défaut, les opérations d'écriture appliquent une validation stricte aux widgets. Lorsque cela est pris en charge pour l'appelant, `Prefer: handling=lenient` permet aux widgets invalides récupérables de rester en tant qu'espaces réservés. `Preference-Applied: handling=lenient` confirme que la préférence a été respectée. Inspectez le JSON `meta.warnings` ou le frontmatter Markdown `warnings`, réparez la définition de widget préservée, puis relisez pour confirmer que les avertissements disparaissent. Les avertissements peuvent également décrire des widgets invalides enregistrés précédemment.

[1]: /fr/api/latest/notebooks/
[2]: /fr/notebooks/notebooks_flavored_markdown/
[3]: /fr/api/latest/authentication/
[4]: /fr/dashboards/widgets/