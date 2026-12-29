---
aliases:
- /fr/logs/log_configuration/archive_search/
description: Recherchez et analysez instantanément des logs à partir d'archives à
  long terme sans réindexation.
further_reading:
- link: /logs/explorer/
  tag: Documentation
  text: Explorer les logs dans Datadog
- link: /logs/log_configuration/archives/
  tag: Documentation
  text: Configurer Log Archives
- link: /logs/indexes/
  tag: Documentation
  text: Gérer la rétention et l'indexation des logs
title: Archive Search
---
## Présentation {#overview}

Archive Search vous permet d'interroger des logs directement à partir d'archives de stockage d'objets à long terme, sans les réhydrater au préalable. Utilisez Archive Search pour un **accès immédiat aux logs archivés**, pour des enquêtes, des audits ou le dépannage au-delà de votre période de rétention d'indexation.

Archive Search diffère de la réhydratation en diffusant les résultats en temps réel à mesure que les données sont analysées, plutôt que de s'exécuter sous forme de job par lots en arrière-plan. C'est plus rentable et plus rapide : seule l'analyse est facturée, et les 100 000 premiers logs sont conservés temporairement sans frais.

Lorsque vous lancez une recherche :

* Les logs sont diffusés en continu sur une page de résultats dédiée.
* Jusqu'à **100 000 logs** sont conservés pendant **24 heures**.
* Vous pouvez éventuellement **Rehydrate results** avant ou après la recherche pour les conserver plus longtemps et les rendre disponibles dans tout Datadog.

Cette fonctionnalité prend en charge les logs archivés via :

- [Archives Datadog Log Management][1]
- [Archives Observability Pipelines][2]

### Cas d'utilisation typiques {#typical-use-cases}

Archive Search est idéal lorsque vous devez interroger des logs stockés dans une archive externe.
Exemples de cas d'utilisation :

- **Enquêtes sur les incidents :** récupérez des logs liés à un `transaction_id`, `user_id` ou `session_id` qui se situent en dehors de votre période de rétention d'indexation.<br>
  *Exemple : interrogez des logs datant de trois semaines à l'aide d'un `user_id` spécifique, même si votre rétention indexée n'est que de 15 jours.*

- **Analyse de sécurité :** examinez les logs archivés pour enquêter sur les tentatives de connexion ou toute autre activité par adresse IP ou par utilisateur.<br>
  *Exemple : récupérez toutes les tentatives de connexion depuis une adresse IP spécifique au cours des 12 derniers mois.*

- **Support de conformité et d'audit :** accédez aux logs clients ou de facturation archivés pour des audits sans réindexer en permanence de grands volumes de données.<br>
  *Exemple : interrogez les logs liés à la facturation (`customer_id:12345`, `service:billing`) des 18 derniers mois pour un audit fiscal.*

## Prérequis {#prerequisites}

Avant d'utiliser Archive Search :

1. Configurez une archive externe (Amazon S3, Azure Storage ou Google Cloud Storage). Consultez [Log Archives][3]. Pour Observability Pipelines, consultez plutôt [Observability Pipelines archives][11].
1. Assurez-vous que Datadog dispose de l'autorisation de lire l'archive. Consultez [Autorisations spécifiques au cloud](#cloud-specific-permissions).
   * **Amazon S3 :** Délégation de rôle IAM
   * **Azure Storage :** Azure AD avec le rôle *Storage Blob Data Contributor*
   * **Google Cloud Storage :** Compte de service avec le rôle *Storage Object Viewer*

### Autorisations {#permissions}

Deux autorisations contrôlent l'accès à Archive Search. Les deux sont globales, et les utilisateurs ont également besoin de l'autorisation **`logs_read_archives`** pour chaque archive dans laquelle ils effectuent des recherches.

| Autorisation | Search mode | Search & Rehydration mode |
|---|---|---|
| **`logs_archive_search`** | ✅ | ❌ |
| **`logs_write_historical_view`** | ✅ | ✅ |

- **`logs_archive_search`** : Permet d'exécuter Archive Search uniquement en **Search mode**. Les résultats sont diffusés en temps réel et sont conservés pendant 24 heures. L'option **Rehydrate** n'est pas disponible avec cette autorisation.
- **`logs_write_historical_view`** : Permet d'exécuter Archive Search dans les modes **Search** et **Search & Rehydration**.

Les résultats d'Archive Search sont visibles par tous les utilisateurs de votre organisation ayant accès à la fonctionnalité Archive Search. Cependant, les **requêtes de restriction**, telles que les filtres de sécurité des logs et les restrictions de données configurées dans Datadog, sont toujours appliquées sur la page des résultats et s'appliquent à tous les utilisateurs. Cela signifie que chaque utilisateur ne peut voir que les logs qu'il est autorisé à consulter en fonction des autorisations et des filtres à l'échelle de l'organisation.

Pour plus d'informations sur les contrôles d'accès et la sécurité des logs, consultez [Comment configurer le RBAC pour les logs][6].

## Lancer une recherche {#launching-a-search}

1. Accédez à [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Archive Search{{< /ui >}} > {{< ui >}}New Search{{< /ui >}}][4].
2. Sélectionnez une archive et une plage temporelle.
3. Saisissez une requête, telle que `user_id:abc123`.
4. (Facultatif) Renommez la recherche.
5. Sous {{< ui >}}Mode{{< /ui >}}, choisissez le type de recherche que vous souhaitez effectuer.
   - Choisissez {{< ui >}}Search{{< /ui >}} pour récupérer les résultats en temps réel, avec jusqu'à 100 000 logs conservés pendant 24 heures.
   - Choisissez {{< ui >}}Search & Rehydration{{< /ui >}} pour réhydrater les résultats afin de bénéficier d'un accès complet à la plateforme et d'une durée de conservation personnalisée.
6. Cliquez sur {{< ui >}}Search{{< /ui >}}.

Les logs sont diffusés sur la page des résultats en temps réel. Une barre de progression indique l'état de l'analyse, et vous pouvez annuler la recherche à tout moment.

### Rechercher dans les archives Observability Pipelines avec des chemins dynamiques {#search-observability-pipelines-archives-with-dynamic-paths}

La recherche dans les archives Observability Pipelines avec des chemins dynamiques est en Preview.

Les destinations Datadog Archives d'Observability Pipelines (Amazon S3, Azure Storage ou Google Cloud Storage) dotées d'un chemin dynamique, tel que `logs/{{team}}/{{service}}/`, sont synchronisées avec une archive unique. Pour configurer cela, consultez [Archives Observability Pipelines][11].

{{< img src="observability_pipelines/destinations/datadog_archives_dynamic_prefix.png" alt="La destination Datadog Archives avec le champ Prefix défini sur logs/{{team}}/{{service}}/." style="width:60%;" >}}

Pour rechercher dans l'archive, incluez une valeur pour chaque attribut dans le chemin. Archive Search répertorie les attributs requis lorsque vous sélectionnez l'archive. Par exemple :

```text
@team:payments service:checkout status:error
```

Cette requête recherche des logs dans `logs/payments/checkout/` et les filtre par `status:error`. L'aperçu de la requête se charge une fois que vous avez ajouté tous les attributs requis.

## Aperçu de la requête {#query-preview}

Lorsque vous effectuez une recherche, Datadog télécharge un petit échantillon (jusqu'à 1 000 logs) à partir de l'archive et de la plage temporelle sélectionnées.
Utilisez cet aperçu pour vérifier la syntaxe de la requête, inspecter la structure des logs et ajuster les filtres.

**Remarque** : l'échantillon d'aperçu peut ne pas inclure de logs correspondant à votre requête. Il est destiné uniquement à la validation et à l'exploration.

## Afficher et conserver les résultats {#view-and-retain-results}

Par défaut, vous n'êtes facturé que pour l'analyse. Les 100 000 premiers logs sont stockés temporairement (24 heures) sans frais et sont accessibles directement depuis la page des résultats d'Archive Search, où vous pouvez cliquer sur n'importe quel log pour voir ses détails complets et son contexte. Après 24 heures, les résultats expirent automatiquement.

Pour conserver davantage de données ou accéder aux logs dans d'autres produits Datadog, choisissez l'une des options suivantes :

- **Réhydrater avant le lancement** :
  Conservez plus de 100 000 logs, définissez une période de rétention personnalisée (par exemple, 7, 15 ou 30 jours) et accédez immédiatement aux résultats sur toute la plateforme.
- **Réhydrater après exécution** :
  Pendant la fenêtre de 24 heures, vous pouvez réhydrater les résultats pour prolonger la rétention et les rendre disponibles dans le Log Explorer, les Dashboards et les Notebooks.

Lorsque vous réhydratez des résultats, vous pouvez les stocker dans l'indexation Standard ou, si votre organisation utilise [Flex Logs][10], dans le stockage Flex. Pour utiliser le stockage Flex, sélectionnez {{< ui >}}30 days (flex){{< /ui >}} comme période de rétention, soit au moment de lancer la recherche, soit lorsque vous réhydratez les résultats après son exécution. Les logs réhydratés dans le stockage Flex sont conservés pendant 30 jours, même si vos index Flex Logs utilisent une rétention plus longue.

## Analyser les résultats {#analyze-results}

Après avoir lancé une recherche, les logs arrivent en continu sur la page {{< ui >}}Archive Search Results{{< /ui >}}. Depuis cette page, vous pouvez utiliser des filtres pour affiner les résultats et ouvrir les détails de logs spécifiques pour enquêter sur des problèmes.

### Limitations {#limitations}

Bien qu'Archive Search permette d'accéder aux logs archivés, ses capacités d'analyse sont limitées par rapport à celles des logs indexés :

- **Aucune agrégation ou analyse** : vous ne pouvez pas exécuter d'agrégations, créer de visualisations ou effectuer des analyses avancées directement sur les résultats d'Archive Search.
- **Page de résultats uniquement** : les résultats d'Archive Search ne sont disponibles que sur la page de résultats dédiée et ne peuvent pas être interrogés depuis d'autres parties de la plateforme Datadog (telles que les Dashboards, les Notebooks ou le Log Explorer).

Pour activer l'analyse complète et la visibilité sur toute la plateforme, vous devez réhydrater les résultats de recherche (soit avant de lancer la recherche, soit après son exécution dans la fenêtre de 24 heures). Une fois réhydratés, vos logs deviennent disponibles dans tous les produits Datadog avec des capacités complètes d'agrégation, de visualisation et d'analyse.

## Gérer les recherches {#manage-searches}

<!-- {{< img src="path/to/your/image-name-here.png" alt="Description de votre image" style="width:100%;" >}} -->

Depuis la [{{< ui >}}Archive Search list view{{< /ui >}}][5], vous pouvez :

- **Annuler** une recherche en cours : préserve les logs déjà récupérés.
- **Dupliquer** une recherche : ouvre le formulaire de création d'Archive Search avec les mêmes paramètres pour des réexécutions efficaces.

## Performances et optimisation de la recherche {#search-performance-and-optimization}

Archive Search analyse les fichiers de logs archivés dans la plage temporelle que vous avez sélectionnée. **Le volume d'analyse** désigne la taille totale des fichiers lus lors d'une requête. Des volumes d'analyse importants peuvent augmenter à la fois le temps de recherche et les coûts de sortie cloud.

Pour optimiser les performances et réduire les coûts :
* **Réduisez la plage temporelle :** Limitez votre recherche à la plus petite fenêtre possible.
* **Définissez des limites d'analyse :** Les administrateurs disposant des autorisations `Logs Write Archives` peuvent définir une taille d'analyse maximale par archive dans {{< ui >}}Settings{{< /ui >}}.
* **Utilisez des attributs de partition :** Le moyen le plus efficace d'accélérer les recherches sur des données à faible cardinalité comme `service`, `env` ou `status`. Datadog ignore les partitions entières qui ne correspondent pas à votre requête. Jusqu'à 2 par archive.
* **Utilisez des attributs de recherche :** Le moyen le plus efficace d'accélérer les recherches sur des données à haute cardinalité comme `trace_id` ou `user_id`. Jusqu'à 2 par archive.
* **Utilisez la compression zstd :** Les archives utilisent la compression zstd par défaut, ce qui réduit le volume d'analyse et les coûts de sortie cloud par rapport à gzip. Si votre archive utilise gzip, consultez [Log Archives][9] pour passer à zstd.

**Remarque** : Seuls les logs archivés après la configuration des attributs de partition ou de recherche bénéficient de recherches accélérées. Les logs archivés avant cette configuration ne sont pas affectés.


### Accélérer les recherches avec les attributs de partition {#accelerate-searches-with-partition-attributes}

Vous pouvez configurer des **attributs de partition** sur vos archives pour regrouper les logs selon les valeurs de champs à faible cardinalité au moment de l'écriture. Utilisez des attributs tels que `service`, `source`, `env` ou `status`.

Les logs qui partagent les mêmes valeurs de partition sont colocalisés dans le stockage. Lors d'une recherche, Datadog évalue votre requête par rapport aux métadonnées de partition et ignore les partitions qui ne correspondent pas, réduisant ainsi le volume total de données analysées.

Pour configurer cela, consultez la documentation [Log Archives][8].

### Accélérer les recherches avec les attributs de recherche {#accelerate-searches-with-lookup-attributes}

Vous pouvez configurer des **attributs de recherche** sur vos archives pour ignorer les blocs de données non pertinents dans votre bucket de stockage. Par exemple, si vous configurez `trace_id` ou `user_id`, vous réduisez considérablement le volume de données analysées et diminuez les frais de sortie de données de votre fournisseur cloud.

Pour configurer cela, consultez la documentation [Log Archives][7].

### Attributs de partition et attributs de recherche : comparaison {#partition-vs-lookup-attributes}

| | Partition | Recherche |
|---|---|---|
| Cardinalité | Faible (dizaines à centaines) | Élevée (millions de valeurs) |
| Attributs typiques | `service`, `source`, `env`, `status` | `trace_id`, `container_id`, `user_id`, `transaction_id` |
| Utilité | Exclut des partitions entières de l'analyse | Identifie précisément des entrées de log individuelles |
| Utilisation recommandée pour | Filtrage large par environnement/service | Investigations ad hoc sur des identifiants spécifiques |

Pour des performances de recherche optimales, combinez les deux : les attributs de partition réduisent le périmètre de la recherche aux segments de données pertinents, tandis que les attributs de recherche vous permettent de trouver instantanément des logs spécifiques au sein de ces segments.

### Limite par défaut pour la réhydratation des résultats {#default-limit-for-rehydration-of-results}

Les administrateurs disposant de l'autorisation `Logs Write Archives` peuvent configurer des contrôles par défaut pour garantir une utilisation efficace de {{< ui >}}Archive Search{{< /ui >}} au sein des équipes. Cliquez sur {{< ui >}}Settings{{< /ui >}} pour configurer :

- {{< ui >}}Default Rehydration volume limit{{< /ui >}} : Définissez le nombre par défaut de logs (en millions) pouvant être réhydratés par Archive Search en mode {{< ui >}}Search & Rehydration{{< /ui >}}. Si la limite est atteinte, Archive Search s'arrête automatiquement, mais les logs déjà réhydratés restent accessibles. Les administrateurs peuvent également autoriser le dépassement de cette limite lors de la création d'une Archive Search.

- {{< ui >}}Rehydration retention periods{{< /ui >}} : Choisissez les périodes de rétention disponibles lors de la réhydratation des résultats. Seules les durées sélectionnées (par exemple, 3, 7, 15, 30, 45, 60, 90 ou 180 jours) apparaissent dans le menu déroulant lors de la sélection de la durée pendant laquelle les logs doivent rester consultables dans Datadog. Si votre organisation utilise Flex Logs, vous pouvez également choisir si l'option {{< ui >}}30 days (flex){{< /ui >}} est disponible.

Lorsqu'une Archive Search en mode {{< ui >}}Search & Rehydration{{< /ui >}} atteint la limite de volume, son statut passe à {{< ui >}}Limit reached{{< /ui >}}, indiquant que les logs correspondant à votre requête et à votre plage temporelle n'ont pas tous été réhydratés. Pour réhydrater les logs restants, lancez une nouvelle Archive Search avec une limite de volume plus élevée, ou avec une requête ou une plage temporelle plus restreinte.

## Permissions spécifiques au cloud {#cloud-specific-permissions}

Datadog a besoin de l'autorisation de lire vos archives pour y rechercher du contenu. Cette permission peut être modifiée à tout moment.

{{< tabs >}}
{{% tab "Amazon S3" %}}

Pour réhydrater des événements de log à partir de vos archives, Datadog utilise le rôle IAM de votre compte AWS que vous avez configuré pour [votre intégration AWS][1]. Si vous n'avez pas encore créé ce rôle, [suivez ces étapes pour le faire][2]. Pour permettre à ce rôle de réhydrater des événements de log depuis vos archives, ajoutez la déclaration d'autorisation suivante à ses stratégies IAM. Veillez à modifier les noms des buckets et, si vous le souhaitez, à spécifier les chemins contenant vos archives de logs.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DatadogUploadAndRehydrateLogArchives",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1_/_MY_OPTIONAL_BUCKET_PATH_1>/*",
        "arn:aws:s3:::<MY_BUCKET_NAME_2_/_MY_OPTIONAL_BUCKET_PATH_2>/*"
      ]
    },
    {
      "Sid": "DatadogRehydrateLogArchivesListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1>",
        "arn:aws:s3:::<MY_BUCKET_NAME_2>"
      ]
    }
  ]
}
```

### Ajout de la délégation de rôle aux archives S3 {#adding-role-delegation-to-s3-archives}

Datadog prend uniquement en charge la recherche dans les archives configurées pour utiliser la délégation de rôle afin d'accorder l'accès. Après avoir modifié votre rôle IAM Datadog pour inclure la stratégie IAM ci-dessus, assurez-vous que chaque archive sur votre [page de configuration des archives][3] dispose de la bonne combinaison compte AWS + rôle.

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: /fr/integrations/amazon-web-services/#aws-iam-permissions
[3]: https://app.datadoghq.com/logs/pipelines/archives
{{% /tab %}}

{{% tab "Azure Storage" %}}

Datadog utilise un groupe Azure AD avec le rôle Storage Blob Data Contributor, limité au compte de stockage de vos archives, pour rechercher des événements de log. Vous pouvez accorder ce rôle à votre compte de service Datadog depuis la page Access Control (IAM) de votre compte de stockage en [attribuant le rôle Storage Blob Data Contributor à votre application d'intégration Datadog][1].

[1]: /fr/logs/archives/?tab=azurestorage#create-and-configure-a-storage-bucket
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

Pour rechercher des événements de log depuis vos archives, Datadog utilise un compte de service avec le rôle Storage Object Viewer. Vous pouvez accorder ce rôle à votre compte de service Datadog depuis la [page d'administration IAM de Google Cloud][1] en modifiant les autorisations du compte de service, en ajoutant un autre rôle, puis en sélectionnant {{< ui >}}Storage{{< /ui >}} > {{< ui >}}Storage Object Viewer{{< /ui >}}.

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/log_configuration/archives/?tab=awss3
[2]: /fr/observability_pipelines/destinations/datadog_archives/?tab=docker
[3]: /fr/logs/log_configuration/archives/?tab=awss3
[4]: https://app.datadoghq.com/logs/archive-search/new
[5]: https://app.datadoghq.com/logs/archive-search/
[6]: /fr/logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[7]: /fr/logs/log_configuration/archives/?tab=awss3#archive-lookup-attribute
[8]: /fr/logs/log_configuration/archives/?tab=awss3#archive-partition-attribute
[9]: /fr/logs/log_configuration/archives/?tab=awss3#compression
[10]: /fr/logs/log_configuration/flex_logs/
[11]: /fr/logs/log_configuration/archives/#observability-pipelines-archives