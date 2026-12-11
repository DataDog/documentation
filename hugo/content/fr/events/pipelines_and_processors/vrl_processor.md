---
description: Exécutez un script Vector Remap Language (VRL) personnalisé sur les événements
  pour ajouter, mettre à jour ou supprimer des attributs et des tags dans un seul
  processeur
further_reading:
- link: /events/pipelines_and_processors/
  tag: Documentation
  text: Pipelines et processeurs
- link: https://vector.dev/docs/reference/vrl/
  tag: Site externe
  text: Référence du langage Vector Remap Language (VRL)
- link: https://vector.dev/docs/reference/vrl/functions/
  tag: Site externe
  text: Référence des fonctions VRL
title: Processeur VRL
---
{{< callout url="#" btn_hidden="true" header="Rejoignez la Preview !" >}}
Le processeur VRL pour Event Management est en Preview. Contactez l'équipe Datadog chargée de votre compte pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Utilisez le processeur VRL pour exécuter un script [Vector Remap Language (VRL)][1] personnalisé sur chaque événement qui transite par un pipeline. Un seul script peut appliquer plusieurs opérations. Par exemple, il peut réécrire le message ou le titre de l'événement, ajouter des tags, définir une clé d'agrégation et ajouter ou supprimer des attributs personnalisés.

## Créez un processeur VRL {#create-a-vrl-processor}

1. Accédez à [Event Management Pipelines][2] et ouvrez le pipeline dans lequel vous souhaitez ajouter le processeur.
1. Ajoutez un processeur et sélectionnez {{< ui >}}VRL Processor{{< /ui >}} comme type de processeur.
1. Nommez le processeur. Si vous laissez le nom vide, le processeur est enregistré sous le nom `VRL Processor`.
1. Saisissez votre script VRL. Pour commencer à partir d'un cas d'utilisation courant, cliquez sur {{< ui >}}Add Library Function{{< /ui >}}. Pour plus d'informations, consultez la section [Écrire un script VRL](#write-a-vrl-script).

    {{< img src="events/pipelines/vrl_processor_create.png" alt="Formulaire du processeur VRL avec le type de processeur, le nom et un script VRL" style="width:80%;" >}}
1. Vous pouvez également tester votre script sur un événement d'exemple. Consultez la section [Tester le script](#test-the-script).
1. Cliquez sur {{< ui >}}Add{{< /ui >}} (ou {{< ui >}}Save{{< /ui >}} lors de la modification d'un processeur existant).

   Le script est validé lorsque vous enregistrez le processeur. Si le script ne compile pas, appelle une fonction bloquée ou écrit dans un champ que vous ne pouvez pas mettre à jour, une erreur s'affiche sous l'éditeur de script avec la ligne et la colonne du problème.

## Écrire un script VRL {#write-a-vrl-script}

Votre script VRL personnalisé peut lire, mettre à jour et supprimer des champs et des attributs d'événement.

Le processeur applique les mises à jour d'un script uniquement si l'intégralité du script s'exécute correctement. Si ce n'est pas le cas, le processeur n'applique aucune des mises à jour du script. Par exemple, cela se produit lorsqu'une fonction appelée avec `!` échoue ou que le script définit une valeur qu'un champ n'accepte pas. L'événement n'est pas supprimé et poursuit son parcours dans le reste du pipeline sans les mises à jour de ce processeur. Pour connaître les autres restrictions sur ce qu'un script peut faire, consultez la section [Limitations](#limitations).

### Accéder aux champs d'événement {#access-event-fields}

Le script voit l'événement comme un objet à `.`. Pour accéder à un champ d'événement, utilisez `.` suivi de son chemin, tel que `.title`, `.custom.region`, `.message` ou `.tags`.

Vous pouvez lire n'importe quel champ disponible. Pour obtenir la liste des champs d'événement que vous pouvez mettre à jour, consultez la section [Mettre à jour les champs d'événement](#update-event-fields).

### Mettre à jour les champs d'événement {#update-event-fields}

Vous pouvez mettre à jour un événement en définissant une nouvelle valeur pour un champ existant, en ajoutant des attributs personnalisés ou en supprimant certains champs ou attributs.

Le tableau suivant répertorie les champs que vous pouvez mettre à jour. Les champs qui ne figurent pas dans le tableau ne peuvent pas être mis à jour.

Pour chaque champ, le tableau indique :

- **Catégorie d'événement** : indique si le champ s'applique aux événements d'alerte, aux événements de changement ou à tous les événements.
- **Opérations autorisées** : indique si vous pouvez écrire dans le champ, le supprimer ou les deux.
- **Valeurs acceptées** : type ou valeurs que vous pouvez définir pour le champ. Lorsque vous mettez à jour un champ, la valeur que vous attribuez doit correspondre aux valeurs acceptées du champ. Par exemple, `priority` accepte une chaîne, donc `.priority = 1` n'est pas autorisé.

| Champ | Catégorie d'événement | Opérations autorisées | Valeurs acceptées |
|-------|----------------|--------------------|-----------------|
| `message` | Tous | Écriture | Chaîne |
| `tags` | Tous | Écriture | Tableau de `key:value` chaînes |
| `title` | Tous | Écriture | Chaîne |
| `service` | Tous | Écriture | Chaîne |
| `aggregation_key` | Tous | Écriture | Chaîne |
| `custom` | Alerte | Écriture, suppression | Objet contenant vos attributs personnalisés pour les événements d'alerte. Utilisez `change_metadata` pour créer des attributs personnalisés pour les événements de changement. |
| `status` | Alerte | Écriture | `ok`, `warn` ou `error` |
| `priority` | Alerte | Écriture | `"1"`, `"2"`, `"3"`, `"4"` ou `"5"` (sous forme de chaîne) |
| `links` | Alerte | Écriture | Tableau d'objets. Chaque `category` doit être `runbook`, `documentation`, `dashboard` ou `resource`. |
| `change_metadata` | Changement | Écriture, suppression | Objet contenant vos attributs personnalisés pour les événements de changement. Utilisez `custom` pour créer des attributs personnalisés pour les événements d'alerte. |
| `author` | Changement | Écriture | Objet. `type` doit être `system`, `user`, `api` ou `automation`. |
| `changed_resource` | Changement | Écriture | Objet. `type` doit être un [type de ressource modifiée pris en charge][4]. |
| `impacted_resources` | Changement | Écriture | Tableau d'objets. Chaque `type` doit être un [type de ressource impactée pris en charge][4]. |
| `new_value`, `prev_value` | Changement | Écriture | Objet |

### Supprimer des champs ou des attributs {#delete-fields-or-attributes}

Vous pouvez supprimer des champs personnalisés, des attributs au sein de champs personnalisés ou des éléments dans un tableau.

`.custom` et `.change_metadata` sont les seuls champs que vous pouvez supprimer entièrement. Vous pouvez également supprimer n'importe quel attribut à l'intérieur de ces champs, tel que `del(.custom.raw_payload)`.

Vous pouvez supprimer des clés ou des éléments de tableau dans d'autres champs inscriptibles, mais vous ne pouvez pas supprimer le champ lui-même. Par exemple, `del(.tags[0])` supprime le premier tag.

### Filtrer les événements dans le script {#filter-events-in-the-script}

Par défaut, le script s'exécute sur chaque événement qui correspond au [filtre de pipeline][3]. Le processeur VRL ne possède pas son propre filtre.

Pour appliquer des mises à jour à un sous-ensemble de ces événements, utilisez des conditions VRL telles que des blocs `if` dans votre script. Par exemple :

```text
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}
```

### Exemples {#examples}

#### Enrichir un événement d'alerte {#enrich-an-alert-event}

Le script suivant marque les notifications de rétablissement comme OK, augmente la priorité des événements de production et ajoute un attribut personnalisé ainsi qu'un tag de service :

```text
# Mark recovery notifications as OK and raise the priority for production events
if contains(string(.message) ?? "", "recovered") {
  .status = "ok"
}
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}

# Add a custom attribute and a tag based on the service
.custom.team = "payments"
if exists(.service) {
  .tags = push(array!(.tags), "owner_service:" + to_string!(.service))
}
```

#### Analyser un message JSON pour créer des attributs personnalisés {#parse-a-json-message-into-custom-attributes}

Le script suivant analyse un message JSON et place le résultat dans un attribut personnalisé. Si le message n'est pas au format JSON valide, le script n'effectue aucune mise à jour au lieu d'échouer :

```text
if is_string(.message) {
  parsed = parse_json(string!(.message)) ?? null
  if is_object(parsed) {
    .custom.payload = object!(parsed)
  }
}
```

#### Ajouter du contexte à un événement de changement {#add-context-to-a-change-event}

Le script suivant ajoute un attribut personnalisé à un événement de changement et ajoute un préfixe à son titre :

```text
.change_metadata.reviewed_by = "release-bot"
.title = "[Deploy] " + string!(.title)
```

## Tester le script {#test-the-script}

Avant d'enregistrer le processeur, vous pouvez prévisualiser l'effet de votre script sur un exemple d'événement. Le test valide le script de la même manière que lorsque vous enregistrez le processeur.

<div class="alert alert-warning">Un script qui réussit la validation peut tout de même échouer lors de son exécution dans le pipeline. Par exemple, il peut définir une valeur qui ne correspond pas aux valeurs acceptées d'un champ, comme <code>.priority = 1</code>. Lorsque cela se produit, le processeur n'applique aucune des mises à jour du script.</div>

Pour tester le script :

1. Collez un exemple d'événement au format JSON dans le volet {{< ui >}}Input{{< /ui >}}. Pour commencer avec un exemple d'événement d'alerte, appuyez sur la touche Tab.

    Vous pouvez également utiliser l'objet JSON de l'onglet {{< ui >}}Event Attributes{{< /ui >}} du panneau latéral de l'événement. Pour plus d'informations, consultez [Naviguer dans l'Explorer][5]. Si votre script utilise `message` ou `tags`, ajoutez ces champs au niveau supérieur du JSON. Le JSON du panneau latéral ne les inclut pas.

1. Cliquez sur {{< ui >}}Run{{< /ui >}}.
1. Examinez l'événement transformé dans le volet {{< ui >}}Output{{< /ui >}}. Les messages provenant de fonctions de journalisation telles que `log` apparaissent dans l'onglet {{< ui >}}Console{{< /ui >}}. Les erreurs de validation ou liées à l'exécution du script sur l'exemple d'événement apparaissent dans l'onglet {{< ui >}}Errors{{< /ui >}} et dans l'éditeur de script.

{{< img src="events/pipelines/vrl_processor_test_sample.png" alt="Test d'un script VRL sur un exemple d'événement d'alerte, avec l'événement transformé dans l'onglet Output" style="width:80%;" >}}

## Limitations {#limitations}

Les scripts pour les processeurs VRL présentent les limitations suivantes :

- Les scripts peuvent atteindre 10 000 octets. Pour les scripts uniquement en ASCII, cela représente environ 10 000 caractères. Les caractères non ASCII utilisent plus d'un octet chacun, ce qui réduit le nombre maximal de caractères.
- Les fonctions susceptibles d'échouer doivent gérer leurs erreurs, par exemple avec `!` (comme `parse_json!`), `??` ou `result, err = ...`. Les scripts contenant des erreurs non gérées ne sont pas compilés.
- Les fonctions suivantes ne sont pas disponibles : `dns_lookup`, `encode_proto`, `get_env_var`, `get_hostname`, `get_secret`, `http_request`, `parse_proto`, `remove_secret`, `reverse_dns`, `set_secret`, `set_semantic_meaning` et `validate_json_schema`.
- Les champs appartenant à une autre catégorie d'événement ne sont pas disponibles pour le script. Par exemple, `.status` n'est pas disponible sur les événements de changement. Les écritures dans ces champs sont ignorées et le reste du script continue de s'appliquer.
- Les métadonnées écrites avec le chemin `%` ne sont pas enregistrées dans l'événement.
- Les valeurs d'horodatage ne peuvent pas être stockées dans l'événement. Par exemple, `.custom.processed_at = now()` provoque une erreur d'exécution, ce qui signifie que les modifications apportées par ce processeur ne sont pas appliquées. Convertissez d'abord les horodatages en chaînes, comme `format_timestamp!(now(), "%+")`.
- Les résultats imbriqués sur plus de 19 niveaux ne sont pas appliqués.
- Les attributs dont les noms commencent par un trait de soulignement (`_`) sont réservés à Datadog et ne sont pas disponibles pour le script.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://vector.dev/docs/reference/vrl/
[2]: https://app.datadoghq.com/event/settings/pipelines
[3]: /fr/events/pipelines_and_processors/#create-a-pipeline
[4]: /fr/api/latest/events/post-an-event/
[5]: /fr/events/explorer/navigate/