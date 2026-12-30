---
aliases:
- /fr/logs/migration/query_translation/
description: Traduisez les requêtes SPL de Splunk en syntaxe Datadog et convertissez
  les alertes et dashboards Splunk en monitors et dashboards Datadog.
further_reading:
- link: /logs/explorer/search_syntax/
  tag: Documentation
  text: Syntaxe de recherche de logs
- link: /ddsql_editor/
  tag: Documentation
  text: Éditeur DDSQL
- link: /monitors/types/log/
  tag: Documentation
  text: Monitors de logs
- link: /dashboards/
  tag: Documentation
  text: Dashboards
- link: https://www.datadoghq.com/blog/migrate-queries-alerts-dashboards-to-datadog/
  tag: Blog
  text: Migrer les requêtes, les alertes et les dashboards Splunk vers Datadog
title: Migration Tools
---
## Présentation {#overview}

Migration Tools traduisent Splunk Processing Language (SPL) en [syntaxe de recherche de logs][1] de Datadog et convertissent les ressources Splunk en leurs équivalents Datadog. Migration Tools incluent :

| Outil | Cas d'utilisation |
|------|-----------|
| [Translate][2] | Traduisez une seule requête SPL et consultez son équivalent Datadog ainsi qu'une explication de la traduction. |
| [Import][3] | Importez des exportations CSV d'alertes et de dashboards Splunk, et traduisez leurs requêtes en syntaxe de recherche de logs. Examinez les résultats, puis créez les monitors et dashboards Datadog correspondants. |

Migration Tools prennent uniquement en charge Splunk comme plateforme source. Ils analysent et convertissent les requêtes de manière déterministe avec des bibliothèques de traduction, et non avec un grand modèle de langage. Chaque requête est traduite en [syntaxe de recherche de logs][1] lorsque cela est possible, pour une utilisation dans Log Explorer, les monitors de logs et les widgets de dashboard. Les requêtes analytiquement complexes qui ne peuvent pas être exprimées en syntaxe de recherche de logs sont traduites en [DDSQL][4] à la place.

## Autorisations {#permissions}

L'importation de ressources Splunk nécessite l'autorisation `logs_read_config`. La publication d'une ressource traduite nécessite également l'autorisation correspondant au type de ressource créée : `monitors_write` pour les monitors et `dashboards_write` pour les dashboards. Consultez [Autorisations de rôle Datadog][5].

## Traduire une requête unique {#translate-a-single-query}

Utilisez la page Translate comme un bac à sable pour SPL. Elle est conçue pour explorer le fonctionnement de la traduction plutôt que pour migrer un inventaire de ressources.

1. Accédez à [Logs > Translate][2].
2. Collez une requête SPL dans la zone de requête, ou sélectionnez l'un des exemples fournis.
3. Cliquez sur {{< ui >}}Translate{{< /ui >}}.

La page renvoie :

- **Requête traduite** : la requête Datadog, en syntaxe de recherche de logs ou DDSQL, affichée dans la barre de recherche au-dessus du graphique {{< ui >}}Translation preview{{< /ui >}}.
- {{< ui >}}Translation preview{{< /ui >}} : les données correspondant à la requête traduite, sur une plage temporelle que vous spécifiez. Cliquez sur {{< ui >}}View in Log Explorer{{< /ui >}} pour continuer dans le [Log Explorer][6].
- {{< ui >}}Translated SPL{{< /ui >}} : Votre SPL d'origine, annoté avec tout ce que le traducteur a modifié ou n'a pas pu traduire, comme les index supprimés ou les commandes non prises en charge.
- {{< ui >}}How did we translate?{{< /ui >}} : Une explication de la commande SPL qui correspond à chaque partie de la requête Datadog.

Pour créer un monitor sur la requête traduite, cliquez sur {{< ui >}}Create Monitor{{< /ui >}}.

## Migrer des ressources en masse {#migrate-assets-in-bulk}

La page Import migre de nombreuses ressources Splunk à la fois. Vous importez votre inventaire Splunk sous forme de fichiers CSV, et l'outil les regroupe dans une importation nommée. Il traduit les requêtes de chaque ressource en syntaxe Datadog et crée le monitor ou le dashboard Datadog correspondant. Vous examinez chaque résultat, puis vous le publiez pour créer la ressource dans Datadog. Les types de ressources suivants sont pris en charge :

| Ressource Splunk | Équivalent Datadog | Notes |
|-----------------|--------------------|-------|
| Alerte (recherche enregistrée) | [Monitor][7] | Se traduit par un monitor de logs lorsque cela est possible. Sinon, il se traduit par un monitor d'analyse avec une requête DDSQL. |
| Dashboard | [Dashboard][8] | Les dashboards Studio (JSON) et Classic (XML) sont tous deux pris en charge. Chaque panneau est traduit en un widget distinct. |
| Macro de recherche | Aucune | Avant la traduction, l'outil remplace chaque référence de macro dans vos alertes et dashboards par la définition SPL de la macro. Les macros ne sont pas publiées en tant que ressources Datadog. |

### Exportez vos ressources depuis Splunk {#export-your-assets-from-splunk}

Exportez chaque type de ressource depuis Splunk sous forme de fichier CSV distinct :

1. Connectez-vous à Splunk et ouvrez l'application Search.
2. Exécutez la requête pour le type de ressource que vous souhaitez exporter :

   Alertes :
   ```
   | rest /services/saved/searches splunk_server=local
   | table
     title
     eai:acl.owner
     eai:acl.app
     search
     triggered_alert_count
     alert_condition
     alert_threshold
     alert_comparator
     alert_type
     actions
     action.email.to
     action.email.message.alert
     action.slack.param.channel
     action.slackparam.message
     description
   ```

   Dashboards :
   ```
   | rest /servicesNS/admin/search/data/ui/views
   | spath input=eai:data path=dashboard.definition output=definition
   | spath input=eai:data path=dashboard output=dashboard_xml
   | where isnotnull(definition) OR (isnull(definition) AND isnotnull(dashboard_xml))
   | eval result=if(isnotnull(definition), definition, 'eai:data')
   | eval type=if(isnotnull(definition), "studio", "legacy")
   | eval title=if(type=="studio", json_extract(result, "title"), null())
   | eval description=if(type=="studio", json_extract(result, "description"), null())
   | spath input=result path=dashboard.label output=xml_title
   | spath input=result path=dashboard.description output=xml_description
   | eval title=coalesce(title, xml_title)
   | eval description=coalesce(description, xml_description)
   | fields type,title,description,result
   ```

   Macros :
   ```
   | rest /servicesNS/-/-/admin/macros count=0 splunk_server=local
   | table definition author disabled title args updated eai:appName validation
   ```

3. Confirmez que les résultats contiennent les ressources que vous souhaitez migrer.
4. Au-dessus des résultats, cliquez sur le bouton d'exportation, sélectionnez le format CSV et téléchargez le fichier.
5. Répétez l'opération pour chaque type de ressource. Exportez la requête des macros si certaines de vos alertes ou certains de vos dashboards utilisent des macros de recherche.

Les mêmes instructions, avec des captures d'écran de l'interface utilisateur Splunk, sont disponibles dans l'assistant d'importation sous {{< ui >}}How to export your assets from Splunk?{{< /ui >}}.

### Importez vos ressources dans Datadog {#import-your-assets-into-datadog}

1. Accédez à [Logs > Import][3] et cliquez sur {{< ui >}}Get Started{{< /ui >}}.
2. Dans {{< ui >}}Select source{{< /ui >}}, sélectionnez {{< ui >}}Splunk Processing Language (SPL){{< /ui >}}.
3. Dans {{< ui >}}Upload your assets from Splunk{{< /ui >}}, ajoutez vos fichiers CSV d'alertes et de dashboards. Téléversez autant de fichiers que nécessaire, mais excluez le fichier de macros de cette étape.
4. Dans {{< ui >}}Macros file{{< /ui >}}, téléversez le fichier CSV de macros, si vous en avez un.
5. Dans {{< ui >}}Name your import{{< /ui >}}, donnez à l'importation un nom qui permettra de l'identifier ultérieurement.
6. Cliquez sur {{< ui >}}Import{{< /ui >}}.

La traduction démarre dès que l'importation est créée et s'exécute en arrière-plan. Vous pouvez fermer la page et y revenir plus tard.

### Examinez et publiez {#review-and-publish}

Ouvrez une importation pour voir chaque ressource qu'elle contient et l'état de sa traduction :

| Statut | Signification |
|--------|---------|
| In Progress | La ressource est en cours de traduction. |
| Translated | Un équivalent Datadog est prêt à être examiné et publié. |
| Published | La ressource existe dans Datadog. L'importation contient un lien vers celle-ci. |
| Skipped | La ressource n'a pas pu être traduite. |

Cliquez sur une ressource pour voir son SPL d'origine, la requête traduite et l'explication de la traduction. Une requête traduite ne garantit pas d'obtenir les mêmes résultats que l'original Splunk. Examinez chaque traduction avant de publier le monitor ou le dashboard.

Un dashboard affiche un état pour chacun de ses widgets et est publié en tant que dashboard unique. Ouvrez-le pour voir quels widgets ont été traduits et lesquels ont renvoyé une erreur.

Les monitors et dashboards ayant le statut Skipped ne peuvent pas être publiés, et une traduction ne peut pas être modifiée dans Datadog avant d'être publiée. Pour corriger une ressource ignorée ou un widget de dashboard ayant renvoyé une erreur, corrigez-le à la source et importez-le à nouveau :

1. Corrigez la ressource dans Splunk et exportez-la à nouveau, ou modifiez directement le fichier CSV exporté. La modification du CSV est souvent plus rapide pour une petite correction, comme le renommage d'un index ou d'un attribut pour qu'il corresponde à celui de Datadog.
2. (Facultatif) Supprimez l'importation d'origine pour réutiliser son nom. Sur la page [Import][3], survolez l'importation, cliquez sur l'icône de corbeille, puis cliquez sur {{< ui >}}Delete current migration{{< /ui >}}.
3. Téléversez le fichier corrigé en tant que nouvelle importation.

## Lacunes de traduction {#translation-gaps}

La traduction convertit le SPL en syntaxe de recherche de logs Datadog, mais ne garantit pas des résultats identiques. Ces lacunes expliquent la plupart des différences :

Les logs ont une structure différente sur chaque plateforme
: Les pipelines, les processors et les agents de transfert de logs diffèrent entre les deux plateformes. Par conséquent, les attributs disponibles sur un log diffèrent. Le traducteur conserve les noms d'attributs tels qu'ils sont écrits, sauf lors du mappage des [attributs standard][9]. Si un pipeline Datadog ne produit pas un attribut sur lequel repose la requête Splunk, la requête traduite ne renvoie aucun résultat. Pour corriger cela, ajoutez à vos pipelines Datadog des [processors][10] qui produisent cet attribut. Par exemple, utilisez un Grok parser pour l'extraire du message, ou un remapper pour renommer un attribut existant.

Les index ne correspondent pas
: Les noms d'index Splunk correspondent rarement un à un aux [log indexes][11] Datadog. Un filtre d'index qui ne peut pas être résolu entraîne une erreur de requête. Le traducteur supprime les termes d'index qui n'ont pas d'équivalent Datadog et émet un avertissement à leur sujet. Examinez l'avertissement et délimitez la requête avec des tags ou des attributs à la place.

Il n'y a pas assez de données d'échantillon
: Une requête exécutée sur un index contenant peu de données correspondantes renvoie un aperçu vide. Un aperçu vide rend la vérification de la traduction difficile. Confirmez que les logs pertinents sont dans Datadog avant d'évaluer une traduction.

La commande SPL n'est pas prise en charge
: Migration Tools prennent en charge un large éventail de commandes SPL. Lorsqu'une commande n'a pas d'équivalent Datadog, le traducteur renvoie la plus grande partie possible de la requête et signale la commande non prise en charge.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/explorer/search_syntax/
[2]: https://app.datadoghq.com/logs/query-translator/translator
[3]: https://app.datadoghq.com/logs/batch-migration
[4]: /fr/ddsql_editor/
[5]: /fr/account_management/rbac/permissions/
[6]: /fr/logs/explorer/
[7]: /fr/monitors/types/log/
[8]: /fr/dashboards/
[9]: /fr/standard-attributes/
[10]: /fr/logs/log_configuration/processors/
[11]: /fr/logs/log_configuration/indexes/