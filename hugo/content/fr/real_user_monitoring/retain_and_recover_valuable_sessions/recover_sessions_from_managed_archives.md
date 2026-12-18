---
aliases:
- /fr/real_user_monitoring/managed_archive/
description: Stockez toutes les sessions RUM ingérées et récupérez des sessions spécifiques
  pour une investigation complète si nécessaire.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: Explorer les données conservées
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: Documentation
  text: Conserver et récupérer des sessions précieuses
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: Documentation
  text: Configurer les filtres de rétention
- link: https://www.datadoghq.com/blog/rum-managed-archive/
  tag: Blog
  text: Stockez et récupérez des sessions utilisateur avec RUM Managed Archive
site_support_id: rum_managed_archive
title: Récupérer des sessions depuis Managed Archive
---
## Présentation {#overview}

La solution [RUM without Limits][1] de Datadog fournit une vue d'ensemble précise et à long terme de la santé et des performances des applications, même si seule une fraction des données de session est conservée par les filtres de rétention. Cependant, n'importe quelle session peut s'avérer utile pour résoudre un ticket de support inattendu, effectuer un audit de conformité ou mener une investigation rétroactive.

RUM Managed Archive agit comme un **filet de sécurité**, permettant aux équipes de :

- **Tout stocker** : stockez automatiquement toutes les sessions pendant 1, 3 ou 6 mois
- **Récupérer à la demande** : récupérez des sessions spécifiques pour une investigation complète
- **Investiguer en profondeur** : explorez les sessions récupérées comme les sessions conservées régulièrement

Exemples de cas d'utilisation courants :

- Récupérer une session non capturée par les filtres de rétention pour résoudre un ticket de support client
- Auditer des sessions sur une période donnée pour répondre à des exigences de conformité ou à des obligations internes
- Investiguer sur des sessions de manière rétroactive après un incident ou une régression en production
- Étendre la rétention des sessions pour une investigation plus longue sans craindre de perdre des données

## Fonctionnement {#how-it-works}

Une fois Managed Archive activé, toutes les sessions ingérées (à l'exclusion des sessions de Synthetic Monitoring) sont stockées automatiquement pendant la période de stockage configurée. Ces sessions sont accessibles dans une interface utilisateur {{< ui >}}Managed Archive{{< /ui >}} dédiée, distincte du [RUM Explorer][2].

<div class="alert alert-info">Les relectures de session issues de ces sessions suivent leurs propres <a href="/data_security/data_retention_periods/">périodes de rétention des données</a> (30 jours par défaut, et jusqu'à 15 mois avec la <a href="/session_replay/#extend-data-retention">rétention étendue</a>).</div>

{{< img src="real_user_monitoring/managed_archive/managed_archive_ui.png" alt="L'interface utilisateur Managed Archive affichant un tableau des sessions stockées avec des attributs indexés de manière limitée" style="width:100%;" >}}

Toutes les sessions stockées, y compris les sessions conservées par des filtres de rétention ou déjà récupérées, sont affichées dans l'interface utilisateur {{< ui >}}Managed Archive{{< /ui >}}. Un ensemble de balises et d'attributs de session est disponible pour vous aider à parcourir les sessions et à identifier celles à récupérer :

| Attribut | Description |
|---|---|
| `@account.id` | ID de compte |
| `@application.id` | ID d'application RUM |
| `@session.id` | ID de session unique |
| `@timestamp` | Horodatage de la session |
| `@usr.anonymous_id` | ID d'utilisateur anonyme |
| `@usr.id` | ID utilisateur |
| `country` | Pays de la session |
| `service` | Nom du service |
| `version` | Version de l'application |

Une fois qu'une session est récupérée, la ligne correspondante dans l'interface utilisateur {{< ui >}}Managed Archive{{< /ui >}} est marquée visuellement et la session devient disponible dans le RUM Explorer.

## Autorisations {#permissions}

L'accès à Managed Archive and Recovery est régi par un contrôle d'accès basé sur les rôles (RBAC) :

| Autorisation | Capacité | Rôle par défaut |
|---|---|---|
| RUM Managed Archive Read | Consulter la configuration de Managed Archive et les sessions stockées, sans pouvoir modifier la configuration ni récupérer de sessions | Standard |
| RUM Managed Archive Config Write | Activer ou désactiver le stockage de session pour une application | Admin |
| RUM Recovery Index | Récupérer des sessions | Admin |

## Configuration {#setup}

<div class="alert alert-info">Pour utiliser cette fonctionnalité, votre organisation doit utiliser <a href="/real_user_monitoring/retain_and_recover_valuable_sessions/">RUM without Limits</a>.</div>

Pour activer le stockage de session pour une application :

1. Dans Datadog, accédez à {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}.
2. Sélectionnez votre application.
3. Accédez à {{< ui >}}Routing{{< /ui >}} > {{< ui >}}Managed Archive{{< /ui >}}.
4. Activez {{< ui >}}Enable Managed Archive{{< /ui >}} et sélectionnez la période de stockage.

{{< img src="real_user_monitoring/managed_archive/managed_archive_setup.png" alt="Le panneau de configuration Managed Archive affichant le bouton bascule Store sessions" style="width:70%;" >}}

La configuration s'effectue au niveau de l'application, ce qui signifie que vous pouvez appliquer différentes stratégies de stockage par application.

## Récupérer des sessions {#recover-sessions}

Dans l'interface {{< ui >}}Managed Archive{{< /ui >}}, cliquez sur {{< ui >}}Recover{{< /ui >}} sur la ligne de la session que vous souhaitez récupérer.

Les sessions récupérées sont disponibles pendant 30 jours avec tous leurs événements et attributs. Les sessions récupérées disposent des mêmes capacités d'investigation que les sessions conservées par un filtre de rétention.

Après avoir récupéré une session, retrouvez-la dans le RUM Explorer en effectuant une requête sur :

- `@session.retention_reason:recovery`
- `@session.matching_retention_filter.name:recovery`
- `@session.matching_retention_filter.id:recovery`

Les sessions récupérées qui étaient initialement conservées par un filtre de rétention ont `@session.was_retained:true`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/