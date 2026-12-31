---
aliases:
- /fr/service_management/events/guides/migrating_to_new_events_features/
further_reading:
- link: https://www.datadoghq.com/blog/datadog-events/
  tag: Blog
  text: Résoudre les problèmes plus rapidement grâce aux Événements Datadog améliorés
title: Migration vers les nouvelles fonctionnalités d'Événements
---
<div class="alert alert-danger">
Le flux d'événements hérité et les moniteurs d'événements de Datadog seront retirés le <strong>30 juin 2022</strong>. Datadog migre tous ses clients vers une expérience d'événements nouvelle et améliorée. Cette page contient des informations importantes concernant cette migration. Avant la date de retrait, suivez les étapes indiquées sur cette page pour vous assurer que vos visualisations et moniteurs d'événements existants continuent de fonctionner correctement.</div>


## Pourquoi changer les fonctionnalités d'Événements ? {#why-change-events-features}

Lancé il y a plus de 10 ans, le flux d'événements de Datadog est l'une de ses premières fonctionnalités. La nouvelle expérience des événements inclut de nombreuses nouvelles fonctionnalités qui vous permettent de tirer encore plus de valeur de vos événements. Celles-ci incluent l'analyse des événements, la possibilité de générer des métriques à partir de vos événements, la possibilité de créer des pipelines pour le post-traitement des événements, ainsi qu'une syntaxe de requête beaucoup plus conviviale et intuitive, mieux alignée sur les autres produits Datadog, tels que Log Management et l'APM.

## Quel est le calendrier de migration ? {#what-is-the-migration-timeline}

<strong>mars 2022</strong> - Le nouvel Events Explorer et les analyses sont accessibles. Datadog commence à migrer les dashboards et les moniteurs des clients qui ne sont pas gérés à l'aide d'API.

<strong>5 mai 2022</strong> - Le flux d'événements est retiré au profit de l'Event Explorer.

<strong>19 mai 2022</strong> - À partir de cette date, bien que Datadog continue d'évaluer les moniteurs d'événements qui n'ont pas été migrés, ils ne sont plus modifiables. Les nouveaux moniteurs d'événements doivent utiliser la nouvelle syntaxe.

<strong>30 juin 2022</strong> - Datadog cesse d'évaluer les moniteurs d'événements qui n'ont pas été migrés. Les moniteurs d'événements hérités cessent de fonctionner.

## Quelle action dois-je entreprendre ? {#what-action-do-i-need-to-take}

Si vous <strong>ne</strong> gérez pas votre dashboard ou vos moniteurs à l'aide d'outils externes basés sur des API (tels que Terraform ou des scripts), <strong>alors aucune action n'est requise de votre part</strong>. Datadog migrera vos dashboards et vos moniteurs avant le 30 avril 2022. Datadog laissera vos anciens moniteurs en place, mais ils seront mis en sourdine et Datadog cessera de les évaluer au plus tard le 30 juin 2022.

<strong>Si vous utilisez Terraform ou d'autres scripts basés sur des API</strong> pour gérer tout ou partie de vos <strong>dashboards</strong>, Datadog migrera les requêtes de vos widgets d'événements et superpositions vers la nouvelle syntaxe, mais vous devrez mettre à jour vos scripts pour les maintenir synchronisés avant le 30 juin 2022.

<strong>Si vous utilisez Terraform ou d'autres scripts basés sur des API</strong> pour gérer tout ou partie de vos <strong>moniteurs</strong>, vous avez jusqu'au 30 juin 2022 pour les mettre à jour. Après cette date, Datadog créera de nouvelles versions de tous les moniteurs non migrés et mettra en sourdine les moniteurs existants pour garantir que vous continuez à recevoir des alertes.

Datadog peut également vous aider à migrer vos moniteurs en suggérant des mises à jour ou en appliquant les mises à jour à vos moniteurs.

## Quoi de neuf ? {#whats-new}

### Events Explorer {#events-explorer}

L'Events Explorer affiche les événements les plus récents générés par votre infrastructure et vos services ou par les alertes de surveillance. Il remplace l'Events Stream et offre une syntaxe de requête plus conviviale et intuitive. Consultez [Events Explorer][1] pour en savoir plus.

### Event Analytics {#event-analytics}

{{< img src="events/events-analytics.png" alt="Events Analytics filtré par 'source:cloudtrail'" >}}

En plus de visualiser et de rechercher des événements dans l'Events Explorer, vous pouvez désormais les représenter sous forme de série temporelle, de top list ou de tableau, et regrouper le nombre d'événements pour une requête donnée. Consultez [Event Analytics][2] pour en savoir plus.

Vous pouvez également [générer des métriques][3] avec une rétention de 15 mois à partir de n'importe quelle requête de recherche d'événements pour créer des moniteurs et des alertes basés sur des événements historiques.

{{< img src="events/guides/usage/generate-metrics.png" alt="Image de métriques avec la requête de recherche d'événements." >}}


### Représenter les événements sous forme de graphiques dans les dashboards {#graph-events-in-dashboards}

{{< img src="events/graph-events.png" alt="Events Analytics">}}

Vous pouvez désormais représenter graphiquement les événements correspondant à une requête donnée dans vos dashboards, sous forme de graphique de série temporelle, de valeur de requête, de top list, de tableau, et plus encore.

Par exemple, consultez le dashboard [Monitor Notifications Overview][4], qui analyse les tendances des événements d'alerte de moniteur pour vous aider à améliorer votre configuration et à réduire la fatigue liée aux alertes.

### Nouvelle expérience pour les moniteurs d'événements {#new-event-monitors-experience}

Les moniteurs d'événements ont été adaptés pour utiliser le même ensemble standardisé de fonctionnalités que les autres produits (Logs, RUM, APM) et disposent de capacités supplémentaires.

Lorsque vous créez des moniteurs d'événements, le nouveau champ de recherche de requête utilise la saisie semi-automatique, plutôt que l'ancienne requête à remplir.

{{< img src="events/guides/events-migration-monitor-new.png" alt="Nouvelle interface utilisateur pour la syntaxe des requêtes des moniteurs" style="width:100%;" >}}

La nouvelle recherche de requête vous permet d'utiliser des requêtes complexes dans les moniteurs d'événements avec de nouvelles fonctionnalités telles que des opérateurs booléens ou des caractères génériques.

### Pipelines {#pipelines}

Datadog analyse automatiquement les événements au format JSON. Lorsque les événements ne sont pas au format JSON, ils sont analysés et enrichis en les enchaînant séquentiellement via un pipeline de traitement. Les processeurs extraient des informations ou des attributs significatifs à partir de texte semi-structuré pour les réutiliser en tant que facettes. Chaque événement qui passe par les pipelines est testé par rapport à chaque filtre de pipeline. S'il correspond à un filtre, tous les processeurs sont appliqués séquentiellement avant de passer au pipeline suivant.

## Attributs réservés {#reserved-attributes}

Cette liste décrit les attributs réservés ingérés automatiquement avec les événements.

| Attribut | Description                                                                                                                                                                                                                                |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `host`    | Le nom du host d'origine tel que défini dans les métriques. Datadog récupère automatiquement les tags du host correspondant dans Datadog et les applique à vos événements. L'Agent définit cette valeur automatiquement.                          |
| `source`  | Cela correspond au nom de l'intégration ou à la technologie dont provient l'événement. Lorsqu'il correspond à un nom d'intégration, Datadog installe automatiquement les analyseurs et les facettes correspondants. Par exemple: `nginx`, `postgresql` et plus encore. |
| `status`  | Cela correspond au niveau ou à la gravité d'un événement.      |
| `service` | Le nom de l'application ou du service générant les événements. |
| `message` | Par défaut, Datadog ingère la valeur de l'attribut `message` en tant que corps de l'entrée d'événement. |                     

## Qu'est-ce qui a changé ? {#what-changed}

**Remarque :** Le processus d'envoi d'événements reste le même. Vous pouvez continuer à envoyer des événements via l'API, l'Agent ou la fonctionnalité d'événements par e-mail comme auparavant.

### Les agrégations d'événements ne sont plus effectuées ni affichées dans l'interface utilisateur {#event-aggregations-are-no-longer-performed-or-displayed-in-the-ui}
Datadog n'effectue plus automatiquement l'agrégation d'événements et ne regroupe plus les événements par l'attribut `aggregation_key`. L'interface utilisateur n'affiche plus l'agrégation d'événements.

### Les commentaires d'événements ne sont plus pris en charge ni affichés dans l'interface utilisateur {#event-comments-are-no-longer-supported-or-displayed-in-the-ui}
Les commentaires créés via l'API avec le type d'événement `user_update` seront affichés comme des événements normaux.

### Remappage de statut dans les requêtes {#status-remapping-in-queries}
Certaines valeurs de statut ont changé :

| Ancien statut | Nouveau statut |
|---------------|------------|
| success       | ok         |
| warning       | warn       |
| info          | info       |
| error         | error      |

### Remappage de la source dans les requêtes {#source-remapping-in-queries}
De nombreux noms de source d'événement ont changé. Consultez la liste complète des [noms de source][5] concernés.

### La fenêtre d'évaluation du moniteur est limitée à 48 heures. {#the-monitor-evaluation-window-is-limited-to-48-hours}
Vos moniteurs ne sont pas évalués au-delà d'une fenêtre de 48 heures. Si vous devez utiliser une fenêtre d'évaluation plus longue, vous pouvez [générer des métriques personnalisées][3] à partir d'événements et utiliser un moniteur de métriques, où la fenêtre d'évaluation peut aller jusqu'à un mois.

### Vous pouvez regrouper par 4 facettes au maximum. {#you-can-group-by-only-up-to-4-facets}
(Auparavant: Groupes illimités) Les valeurs principales, c'est-à-dire les valeurs à la fréquence la plus élevée d'un groupe, sont limitées en fonction du nombre total de groupes. Par exemple, si un moniteur se déclenche plus de fois que la limite de facettes, il effectue un tri par groupe principal et n'affiche que les N premiers groupes. Par exemple, N = 30 hôtes résultants en cas de regroupement par deux facettes et si une facette est `host`.
  * Une facette entraîne une limite de 1 000 valeurs principales.
  * Deux facettes entraînent une limite de 30 valeurs principales par facette (900 groupes au maximum)
  * Trois facettes entraînent une limite de 10 valeurs principales par facette (au plus 1 000 groupes)
  * Quatre facettes entraînent une limite de 5 valeurs principales par groupe (au plus 625 groupes)

## Exemples {#examples}

### Exemples de syntaxe de requête d'événement avant et après {#event-query-syntax-examples-before-and-after}

Afficher les événements de GitHub ou de Chef
: Syntaxe héritée</br>
`sources:github,chef`
: Nouvelle syntaxe </br>
`source:(github OR chef)`

Afficher les événements marqués avec `env-prod`
: Syntaxe héritée</br>
`tags:env-prod`
: Nouvelle syntaxe </br>
`tags:env-prod`

Afficher les événements marqués avec `#env-prod` ou `#db`
: Syntaxe héritée</br>
`tags:env-prod,db`, `tags:env-prod OR db`
: Nouvelle syntaxe </br>
`tags:(env-prod OR db)`

Afficher les événements marqués avec `#security-group:sg-123` et `#role:common-node`
: Syntaxe héritée</br>
`tags:security-group:sg-123 AND role:common-node`
: Nouvelle syntaxe </br>
`tags:(security-group:sg-123 AND role:common-node)`

Utiliser des caractères génériques pour rechercher des préfixes et des suffixes
: Syntaxe héritée</br>
Non disponible
: Nouvelle syntaxe </br>
`*web` correspond à tous les messages d'événement se terminant par `web`</br>
`source:amazon*` correspond à tous les événements dont la source commence par `amazon`

### Exemples de syntaxe de l'API des moniteurs d'événements avant et après {#event-monitors-api-syntax-examples-before-and-after}

L'[API des moniteurs d'événements][7] dispose d'une nouvelle syntaxe de requête de moniteur (voir la section Event V2 Alert Query), avec des méthodes de cumul Average et Cardinality et moins d'attributs requis.

Aucun événement Slack au cours des dernières 24 heures
: Syntaxe héritée </br>
`events('priority:all sources:slack').rollup('count').last('1d') < 1`
: Nouvelle syntaxe </br>
`events("source:slack").rollup("count").last("1d") < 1`

Instance EC2 marquée pour maintenance
: Syntaxe héritée </br>
`events('priority:all "Upcoming AWS maintenance event"').by('name,host').rollup('count').last('2d') >= 1`
: Nouvelle syntaxe </br>
`events("Upcoming AWS maintenance event").rollup("count").by("name,host").last("2d") >= 1`

Zabbix ou Prometheus a déclenché une alerte pour un service aujourd'hui
: Syntaxe héritée </br>
`events('tags:service priority:all status:error sources:prometheus sources:zabbix).rollup('count').last('1d') > 0`
: Nouvelle syntaxe </br>
`events("source:(prometheus OR zabbix) status:error tags:service").rollup("count").last("1d") > 0`

Aucun événement reçu dans un centre de données pour le service `datadog-agent`
: Syntaxe héritée </br>
Les moniteurs d'événements hérités ne prennent pas en charge le cumul de cardinalité.
: Nouvelle syntaxe </br>
`events("service:datadog-agent").rollup("cardinality", "datacenter").by("service").last("15m") < 1`

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/events/explorer
[2]: /fr/events/explorer/analytics
[3]: /fr/events/usage/#custom-metrics
[4]: https://app.datadoghq.com/dash/integration/30532/monitor-notifications-overview
[5]: /fr/events/guides/new_events_sources/
[7]: /fr/api/latest/monitors/#create-a-monitor