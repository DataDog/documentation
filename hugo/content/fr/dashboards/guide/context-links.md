---
description: Connectez les widgets de dashboard aux pages Datadog et aux applications
  tierces à l'aide de liens contextuels personnalisables avec des variables.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: Blog
  text: Concevez des dashboards exécutifs efficaces avec Datadog
- link: /dashboards/widgets
  tag: Documentation
  text: Liste des widgets de dashboard
- link: /metrics/units
  tag: Documentation
  text: Unités des métriques
title: Liens contextuels
---
## Présentation {#overview}

Les Dashboards collectent des données provenant de sources multiples et les affichent sous forme de visualisations. 

Vous pouvez associer des dashboards aux [notifications de monitor][1], les utiliser comme screenboards pour observer des indicateurs techniques ou métier clés, ou les référencer dans des [runbooks][2] pour fournir un contexte supplémentaire. Avec les Dashboards, vous pouvez visualiser des instantanés de l'état actuel de votre plateforme ainsi que des interactions, ce qui vous permet d'anticiper les problèmes et de les analyser plus en profondeur sur des pages spécialisées.

La vidéo ci-dessous montre un utilisateur consultant un dashboard de vue d'ensemble pour une application web. L'utilisateur identifie un pic sur une métrique technique, zoome pour obtenir des détails et accède au dashboard de l'host sous-jacent pour vérifier les causes profondes possibles.

{{< img src="dashboards/guide/context_links/overview.mp4" alt="Workflow de dépannage à partir d'un graphique de métrique de dashboard, utilisant des liens contextuels pour trouver la cause profonde d'un problème" video="true" style="width:80%;" >}}

Ce guide présente les **liens contextuels** dans vos dashboards et couvre les points suivants :

1. [Comment fonctionnent les liens contextuels et comment les adapter à vos besoins précis](#introduction-to-context-links).
2. [Exemples de cas d'utilisation de la configuration des liens contextuels](#example-use-cases).

## Introduction aux liens contextuels {#introduction-to-context-links}

Les liens contextuels relient les widgets de dashboard à d'autres pages dans Datadog, ainsi qu'aux applications tierces que vous avez intégrées à vos workflows.

Les utilisateurs disposant d'[autorisations de modification][3] sur les dashboards peuvent configurer les liens accessibles dans la liste des liens.

### Liens contextuels par défaut {#default-context-links}
 
 {{< img src="dashboards/guide/context_links/default-links.png" alt="Liens par défaut" style="width:75%;" >}}

Par défaut, le menu du widget affiche des liens vers votre host, vos [traces][4] et vos [logs][5], ainsi que des liens correspondant aux sources de données du widget. Par exemple, le menu affiche un lien vers le [**RUM Explorer**][6] si votre widget utilise des [données RUM][7]. Cliquez sur {{< ui >}}More Related Data Actions{{< /ui >}} pour voir des liens supplémentaires dans le menu déroulant. 

Le widget contient des liens vers les pages suivantes :

| Lien           | Description                                                                           |
|----------------|---------------------------------------------------------------------------------------|
| {{< ui >}}Hosts{{< /ui >}}          | Renvoie vers la [Hostmap][8] si la série se compose de plusieurs hosts. Renvoie vers le [Host Dashboard][9] si la série se compose d'un seul host.|
| {{< ui >}}Containers{{< /ui >}}     | Renvoie vers la page [Live Container][10].                                                |
| {{< ui >}}Processeses{{< /ui >}}    | Renvoie vers la page [Live Process][11].                                                 |
| {{< ui >}}APM Traces{{< /ui >}}     | Ouvre un panneau latéral affichant les traces sous-jacentes qui renvoient vers le [Trace Explorer][12].|
| {{< ui >}}RUM Events{{< /ui >}}     | Renvoie vers le [RUM Explorer][13].                                                      |
| {{< ui >}}Profiles{{< /ui >}}       | Renvoie vers le [Profile Explorer][14] de l'APM.                                              |
| {{< ui >}}Logs{{< /ui >}}           | Ouvre un panneau latéral affichant les logs sous-jacents qui renvoient vers le [Log Explorer][15].    |

Le cas échéant, les liens contextuels intègrent :

* Un **filtre** qui combine le ou les filtres du widget avec les variables de modèle (le cas échéant) et, pour les requêtes regroupées, la série sur laquelle les utilisateurs cliquent. 
* Une **plage de temps**. Pour les widgets de séries temporelles et de cartes thermiques, la plage de temps correspond au compartiment temporel du point de données. Pour les autres widgets, la plage de temps correspond à la plage de temps complète du widget.


### Personnaliser les liens contextuels {#customize-context-links}

Pour tout [widget générique][16], passez en mode édition pour accéder à sa section {{< ui >}}Context Links{{< /ui >}}. Vous pouvez créer vos propres liens contextuels, remplacer les liens par défaut, et promouvoir ou masquer des liens.

{{< img src="dashboards/guide/context_links/edit-links.png" alt="Modifier les liens" style="width:75%;" >}}

Pour définir des liens personnalisés ou remplacer les liens par défaut, spécifiez le nom du lien dans le champ {{< ui >}}Label{{< /ui >}} et le chemin du lien dans le champ {{< ui >}}URL{{< /ui >}}. Cliquez sur {{< ui >}}\+ Add URL Parameter{{< /ui >}} pour utiliser l'assistant clé-valeur.


#### Variables de liens contextuels {#context-links-variables}

{{< img src="dashboards/guide/context_links/custom-link.png" alt="Définissez une paire clé-valeur pour un paramètre d'URL dans l'URL" style="width:75%;" >}}

Les types de variables disponibles pour les liens contextuels incluent :

* **Variables de plage temporelle** `{{timestamp_start}}` and `{{timestamp_end}}`. Ces variables correspondent à la plage temporelle du widget. 
* **Variables de requête** (`{{@MerchantTier}}` and `{{@MerchantTier.value}}` dans l'exemple ci-dessus). Ces variables sont destinées aux widgets avec des requêtes groupées, et identifient le groupe spécifique sur lequel un utilisateur clique.
* **Variables de modèle du dashboard** (`{{$env}}` and `{{$env.value}}` dans l'exemple ci-dessus). Ces variables identifient la valeur actuelle utilisée pour la variable de modèle lorsque l'utilisateur clique.
* **`{{tags}}`**, la combinaison par défaut de toutes les variables ci-dessus.

Lorsque vous devez choisir entre `{{something}}` and `{{something.value}}` :

* `{{something}}` returns the value prefixed by its key. For example, `env:prod`.
* `{{something.value}}` returns the raw value. For example, `prod`.
* Consultez l'[exemple de cas d'utilisation pour configurer plusieurs variables](#configure-multiple-variables).


Dans cet exemple, lorsque vous cliquez sur {{< ui >}}View in Acme{{< /ui >}}, le lien vous dirige vers `https://prod.acme.io/search?what=basic&when=1643021787564`.

{{< img src="dashboards/guide/context_links/view-in-acme.png" alt="Exemple de lien contextuel vers Acme" style="width:60%;" >}}

Le lien contextuel :

* Remplace `{{env.value}}` with `prod`
* Remplace `{{@MerchantTier.value}}` with `basic`
* Et remplace `{{timestamp_end}}` with `1643021787564`.


#### Initialiser un lien contextuel par copier-coller {#bootstrap-context-link-with-copy-paste}

{{< img src="dashboards/guide/context_links/override-link.mp4" alt="Copier-coller des liens pour initialiser la configuration" video="true" style="width:75%;" >}}

Pour un lien contextuel complexe qui encode une grande variété de paramètres, il peut être plus pratique de copier-coller l'URL entière dans le champ {{< ui >}}URL{{</ ui >}} pour initialiser la configuration et retravailler les variables à partir de là.


#### Encodage d'URL {#url-encoding}

{{< img src="dashboards/guide/context_links/url-encoding.png" alt="Capture d'écran d'une URL et de paramètres clé-valeur" style="width:75%;" >}}

Datadog gère l'encodage d'URL dans les liens contextuels.

L'exemple ci-dessus affiche un lien avec un paramètre de requête, `status:error source:nginx {{@shopist.webstore.merchant.tier}}`. Here, `{{@shopist.webstore.merchant.tier}}` is interpreted as `@shopist.webstore.merchant.tier:basic`. The full query parameter is then translated into `&query=status%3Aerror%20source%3Anginx%20%40shopist.webstore.merchant.tier%3Abasic`.


## Exemples de cas d'utilisation {#example-use-cases}

Cette section contient des exemples qui démontrent comment vous pouvez tirer parti des liens contextuels pour intégrer vos dashboards dans vos workflows.

### Liens des Dashboards vers une solution de support client {#dashboards-links-to-a-customer-support-solution}

L'exemple suivant explique comment créer un lien depuis un utilisateur dans un dashboard vers sa page utilisateur Zendesk correspondante.

#### Contexte {#context}

Vous utilisez Datadog pour surveiller votre site Web marchand. Votre équipe de support client utilise un dashboard que vos équipes [Frontend][17] et [Security][18] ont configuré pour identifier de manière proactive vos clients les plus engagés — ou les clients ayant rencontré des problèmes — et potentiellement les contacter.

Pour accélérer ce workflow de dépannage, l'équipe de support client souhaite une connexion directe entre les dashboards et une solution de support, par exemple : Zendesk.

#### Approche {#approach}

L'identifiant principal qui suit les utilisateurs connectés sur votre plateforme dans Datadog est l'e-mail de l'utilisateur, qui est une facette apparaissant dans certains widgets de dashboard.

{{< img src="dashboards/guide/context_links/zendesk_query.png" alt="Requête Zendesk" style="width:90%;">}}

Un lien Zendesk typique pour rechercher des utilisateurs est `https://acme.zendesk.com/agent/search/1?type=user&q=email%3Ashane%40doe.com`, où l'e-mail de l'utilisateur est un paramètre de recherche.

Ajoutez une variable dans l'URL, et le lien avec modèle devient `https://acme.zendesk.com/agent/search/1?type=user&q=email:{{@usr.email.value}}`.

{{< img src="dashboards/guide/context_links/zendesk_link.png" alt="Lien de contexte de la page utilisateur Zendesk" style="width:80%;">}}

#### Résultat {#result}

Le widget du dashboard de votre équipe de support client contient un lien de contexte qui vous dirige vers la plateforme de support client avec le contexte approprié.

{{< img src="dashboards/guide/context_links/zendesk_interaction.png" alt="Lien de contexte de la page utilisateur Zendesk" style="width:80%;">}}

Cliquer sur le lien {{< ui >}}Zendesk User Page{{< /ui >}} vous dirige vers la page de cet utilisateur dans Zendesk.

{{< img src="dashboards/guide/context_links/zendesk_result.png" alt="Résultat Zendesk" style="width:80%;">}}

### Liens du dashboard vers la console AWS {#dashboard-links-to-the-aws-console}

L'exemple suivant explique comment créer un lien depuis un host dans un widget de dashboard vers sa page d'instance Amazon EC2 correspondante dans la console AWS.

#### Contexte {#context-1}

Votre plateforme est hébergée sur des instances [Amazon EC2][19], et les procédures pour augmenter ou réduire la capacité de votre plateforme sont principalement manuelles.

Vous disposez d'un dashboard où vous avez regroupé les métriques clés sur l'état de votre infrastructure dans Datadog. 

Pour accélérer ce workflow opérationnel, vous souhaitez une connexion directe entre ce dashboard et votre [AWS Console][20] — par exemple, pour passer de `t2.micro` à `t2.large`.

#### Approche {#approach-1}

Un lien de résumé d'instance Amazon EC2 typique est `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId=i-04b737b9f8bf94a94`, où vous pouvez lire :

* `eu-west-3` : La région du centre de données affichée sous forme de sous-domaine et de paramètre d'URL.
* `i-04b737b9f8bf94a94` : L'ID du host affiché sous forme de paramètre de hachage.

Si votre plateforme ne s'exécute que dans une seule région, injectez l'ID du host dans le modèle de lien de contexte afin que `https://eu-west-3.console.aws.amazon.com/ec2/v2/home?region=eu-west-3#InstanceDetails:instanceId={{host.value}}`.

Si vos plateformes s'exécutent sur plusieurs régions, la configuration de votre widget dépend des éléments suivants :

* Si la région fait partie de l'agrégation de requêtes (par exemple, dans la capture d'écran ci-dessous), le lien basé sur un modèle est `https://{{region.value}}.console.aws.amazon.com/ec2/v2/home?region={{region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}` est une variable de **requête**.

{{< img src="dashboards/guide/context_links/ec2_query.png" alt="Requête Amazon EC2" style="width:90%;" >}}

* Si la région fait partie de l'agrégation de requêtes (par exemple, dans la capture d'écran ci-dessous), le lien basé sur un modèle est `https://{{$region.value}}.console.aws.amazon.com/ec2/v2/home?region={{$region.value}}#InstanceDetails:instanceId={{host.value}}`, where `{{region.value}}` est une variable de **modèle**. 

{{< img src="dashboards/guide/context_links/ec2_query2.png" alt="Requête Amazon EC2" style="width:90%;" >}}

#### Résultat {#result-1}

Votre widget de dashboard contient un lien qui vous dirige vers le host approprié dans la console AWS.

{{< img src="dashboards/guide/context_links/ec2_interaction.png" alt="Lien de contexte de requête Amazon EC2" style="width:90%;" >}}

Cliquer sur le lien {{< ui >}}Amazon EC2 Instance Summary{{< /ui >}} vous dirige vers la page de l'instance Amazon EC2 dans la console AWS.

{{< img src="dashboards/guide/context_links/ec2_result.png" alt="Résultat de requête Amazon EC2" style="width:70%;" >}}

### Liens de dashboard vers des Saved Views et des attributs remappés dans Datadog {#dashboard-links-to-saved-views-and-remapped-attributes-in-datadog}

L'exemple suivant explique comment créer un lien depuis un événement RUM dans un widget de dashboard vers ses logs correspondants.

#### Contexte {#context-2}

Vous surveillez votre site web d'entreprise avec Datadog. Vous pouvez utiliser [RUM][17] pour comprendre vos utilisateurs et [Logs][21] pour [superviser vos API Gateways][22] d'un point de vue plus technique.

Vos ingénieurs frontend utilisent généralement des dashboards présentant des informations générales issues du RUM. Votre équipe API Gateways gère une [Saved View][23] dans le Log Explorer, une vue personnalisée sur laquelle l'équipe de monitoring frontend s'appuie pour surveiller les informations qui la concernent. 

{{< img src="dashboards/guide/context_links/logs-saved-view_result.jpg" alt="Résultat de la Saved View des logs" style="width:90%;" >}}

Pour accélérer ce workflow de dépannage, les équipes de monitoring frontend souhaitent accéder à la Saved View avec le contexte actuel du dashboard.

#### Approche des Saved Views {#approach-to-saved-views}

Les [Saved Views][23] définissent les options de requête, de visualisation et de configuration par défaut dans le Log Explorer. Un lien typique vers une Saved View est `https://app.datadoghq.com/logs?saved_view=305130` ; il encode l'URL du Log Explorer en arrière-plan. 

Vous pouvez ajouter des paramètres au lien court de la Saved View pour remplacer n'importe quel paramètre dans l'URL du Log Explorer obtenue.

Par exemple, `https://app.datadoghq.com/logs?saved_view=305130&query=@source:nginx @network.client.ip:123.123.12.1` vous dirige vers le [Log Explorer][15] comme si vous aviez d'abord ouvert la Saved View, mais le filtre de requête par défaut est remplacé par `@source:nginx @network.client.ip:123.123.12.1`.

#### Approche du remappage des attributs {#approach-to-remapping-attributes}

Si la navigation sur votre site web est anonyme, vous pouvez utiliser une adresse IP comme proxy pour identifier vos utilisateurs.

Vous souhaitez associer l'attribut `@session.ip` de vos événements RUM à l'attribut `@network.client.ip` de vos logs. Les deux attributs portent des noms différents, car ils ont généralement des significations différentes, mais dans le contexte des logs d'authentification, vous pouvez les associer.

Pour ce faire, injectez le `@session.ip` dans un filtre basé sur `@network.client.ip`, et construisez le filtre approprié `@network.client.ip:{{@session.ip.value}}`.

{{< img src="dashboards/guide/context_links/logs-saved-view_query.png" alt="Exemple de requête de recherche pour les Saved Views" style="width:70%;">}}

Pour un widget de dashboard RUM affichant des informations par IP de session et pour des pays spécifiques, suivez cette configuration de lien.

{{< img src="dashboards/guide/context_links/logs-saved-view_link.png" alt="Exemple de configuration d'URL pour les Saved Views" style="width:70%;">}}

#### Résultat {#result-2}

À mesure que l'équipe API Gateways met à jour la Saved View pour tenir compte des dernières évolutions des logs entrants, le lien contextuel reste à jour. 

Le remappage de l'adresse IP crée un lien contextuel qui connecte vos événements RUM aux logs correspondants.

### Configurer plusieurs variables {#configure-multiple-variables}

L'exemple suivant explique comment configurer plusieurs variables et conditions dans votre requête de lien contextuel.

#### Contexte {#context-3}

Ajoutez des liens contextuels pour examiner des logs ou des conditions spécifiques. 
- Vous avez plusieurs valeurs de tag avec le même contexte (par exemple, `env:production OR env:prod`). 
- Vous souhaitez filtrer les logs selon plusieurs conditions (par exemple, `env:prod AND service:backend`)

#### Approche {#approach-2}

Une fois que vous avez sélectionné les variables de modèle que vous souhaitez dépanner, la configuration du lien contextuel prend ces variables de modèle et les insère dans la requête. **Remarque** : La syntaxe et l'utilisation des parenthèses ont un impact sur la requête. 

Par exemple, si vous souhaitez configurer un lien contextuel avec `service:backend` AND (`env:production` OR `env:prod`), utilisez la configuration suivante :

```
service:backend (env:{{$env.value}})
```

#### Résultat {#result-3}

Les parenthèses permettent d'interpréter `(env:{{$env.value}})` to `(env:*)`, ce qui vous permet d'inclure plusieurs variables dans la requête de vos liens contextuels.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/monitors/notify/
[2]: /fr/notebooks/
[3]: /fr/dashboards/configure/#permissions
[4]: https://app.datadoghq.com/apm/traces/
[5]: https://app.datadoghq.com/logs
[6]: https://app.datadoghq.com/rum/explorer/
[7]: /fr/real_user_monitoring/setup/data_collected/
[8]: /fr/infrastructure/hostmap/#overview
[9]: /fr/getting_started/dashboards/#explore-out-of-the-box-dashboards
[10]: /fr/infrastructure/livecontainers/
[11]: /fr/infrastructure/process/?tab=linuxwindows
[12]: /fr/tracing/trace_explorer/?tab=listview
[13]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
[14]: /fr/profiler/profile_visualizations/
[15]: /fr/logs/explorer/
[16]: /fr/dashboards/widgets/
[17]: /fr/real_user_monitoring/
[18]: /fr/security/cloud_siem/
[19]: /fr/integrations/amazon_ec2/
[20]: https://aws.amazon.com/console/
[21]: /fr/logs/
[22]: /fr/integrations/#cat-log-collection
[23]: /fr/logs/explorer/saved_views/