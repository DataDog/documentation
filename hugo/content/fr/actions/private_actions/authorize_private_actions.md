---
description: Découvrez comment Datadog autorise les Private Actions à l'aide de politiques
  d'exécution et de connexions.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: Documentation
  text: Présentation des Private Actions
- link: /actions/private_actions/enroll_runner/
  tag: Documentation
  text: Inscription et propriété
- link: /actions/private_actions/set_up_agent_based/
  tag: Documentation
  text: Configurez un exécuteur d'actions privé
- link: /actions/execution_policies/
  tag: Documentation
  text: Politiques d'exécution
- link: /actions/connections/
  tag: Documentation
  text: Connexions
title: Autoriser les Private Actions
---
## Présentation {#overview}

Lorsque vos workflows et applications utilisent des Private Actions, Datadog décide si l'action est autorisée, puis votre **runner d'action privée** l'exécute. Avant qu'une tâche ne soit envoyée à un runner, Datadog vérifie si l'utilisateur demandeur est autorisé à agir sur ce runner. Si elle n'est pas autorisée, la tâche n'est jamais envoyée.

Cette page explique comment cette décision d'autorisation est prise. Elle couvre les modèles que Datadog utilise pour autoriser ou refuser une action, et le modèle qui s'applique à votre runner.

## Trouvez votre modèle d'autorisation {#find-your-authorization-model}

Un runner est autorisé à l'aide de l'un des modèles suivants, selon votre site Datadog : [**Execution Policies**](#execution-policies) ou [**Connections**](#connections).

<div class="alert alert-danger">Sur US1-FED et US2-FED, le modèle d'autorisation pris en charge est <a href="/actions/connections/">Connections</a>.</div>

Le modèle est déterminé par la propriété du runner, définie une fois lors de l'inscription du runner. Un runner donné utilise exactement l'un de ces modèles pendant toute sa durée de vie ; vous ne pouvez pas combiner les deux sur le même runner. Comme la propriété est définie pour chaque runner, un seul parc basé sur l'Agent peut inclure à la fois des runners sans propriétaire et des runners avec propriétaire, chacun étant autorisé selon son propre modèle.

- **Le runner dans le Datadog Agent** dépend de la manière dont il a été inscrit. Un runner d'Agent sans propriétaire utilise le modèle [Execution Policies](#execution-policies) ; un runner d'Agent avec propriétaire utilise le modèle [Connections](#connections).
- **Le runner autonome** a toujours un propriétaire, il utilise donc toujours le modèle [Connections](#connections).

Pour savoir comment l'inscription définit la propriété d'un runner, consultez [Inscription et propriété][1].

## Comparez les deux modèles {#compare-the-two-models}

|   | Execution Policies | Connections |
|---|---|---|
| **Fonctionne avec** | Runners dans le Datadog Agent uniquement | À la fois les runners autonomes et les runners dans le Datadog Agent |
| **Comment l'accès est accordé** | Les tags d'Agent ciblent un ou plusieurs ensembles de runners. Une politique gère l'accès à travers un parc | Une connexion attachée à un runner associe des identifiants à ce runner |
| **Identifiants** | Le modèle Execution Policies ne stocke aucun identifiant. Les actions peuvent utiliser une [connexion avec identifiants uniquement](#connections) pour les identifiants de service. | La connexion référence les identifiants utilisés pour exécuter l'action |
| **Contrôle** | Granulaire : autorisez ou refusez des actions spécifiques ou des ensembles d'actions, ainsi que des portées spécifiques à l'intégration | Par runner : une connexion attachée à un runner ne cible que ce runner. Elle ne restreint pas la liste des actions ou des portées. |

## Execution Policies {#execution-policies}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Le modèle Execution Policies n'est pas pris en charge pour votre <a href="/getting_started/site">site Datadog</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

**Execution Policies** est un modèle d'autorisation pour les runners dans le Datadog Agent. Chaque politique gère l'accès à un ou plusieurs ensembles de runners à la fois. Au lieu d'une connexion séparée par intégration et par runner, vous utilisez des **tags d'Agent** pour définir les Agents cibles. Vous leur associez ensuite une règle d'autorisation ou de refus.

Les politiques d'exécution offrent également un contrôle granulaire. Une politique peut autoriser ou refuser des actions spécifiques ou des ensembles d'actions. Elle peut également appliquer des périmètres spécifiques à l'intégration, tels que les espaces de noms Kubernetes cibles pour une action Kubernetes. Le modèle Execution Policies autorise l'accès via des tags d'Agent et est utilisé par les runners sans propriétaire dans l'Agent.

Les actions qui nécessitent une authentification peuvent utiliser une [connexion avec identifiants uniquement](#connections) pour référencer des identifiants sur l'Agent cible. Pour les instructions de configuration, consultez [Gestion des identifiants des actions privées][4].

Pour en savoir plus sur les politiques d'exécution et leur configuration (cibles, règles, contrôle d'accès et utilisation de politiques d'exécution dans les workflows), consultez [Politiques d'exécution][2].

## Connections {#connections}

Une connexion référence les identifiants nécessaires pour exécuter une action sur votre service. Les identifiants sont stockés localement avec le runner, et la connexion pointe vers eux. Vous pouvez utiliser une connexion de deux manières :

- **Attachée à un runner** : La connexion autorise également l'accès. Elle cible un seul runner, de sorte que les identifiants ne sont utilisés que par le runner souhaité. Les runners avec propriétaire utilisent ce modèle, aussi bien parmi les runners autonomes que parmi ceux du Datadog Agent.
- **Connexion avec identifiants uniquement** : La connexion n'a aucun runner attaché et fournit uniquement des identifiants. Une [Execution Policy](#execution-policies) autorise l'action, et la connexion fonctionne sur tout Agent cible qui définit les identifiants référencés. Les connexions avec identifiants uniquement prennent en charge les actions HTTP et MongoDB sur les runners du Datadog Agent 7.86 ou version ultérieure.

Sur les runners du Datadog Agent 7.86 ou version ultérieure, l'un ou l'autre type de connexion peut utiliser les [identifiants de runner][5] définis dans la configuration de l'Agent. Les runners autonomes utilisent des fichiers d'identifiants.

Pour utiliser une connexion dans un workflow ou une application, vous devez disposer de l'autorisation appropriée pour cette connexion. L'accès à une connexion peut être restreint afin que seules les personnes qui en ont besoin puissent l'utiliser dans leurs workflows et leurs applications.

Pour obtenir les instructions de configuration complètes (création, modification et restriction des connexions, tags d'identifiant de connexion et groupes de connexion), consultez [Connexions][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/actions/private_actions/enroll_runner/
[2]: /fr/actions/execution_policies/
[3]: /fr/actions/connections/
[4]: /fr/actions/connections/private_action_credentials/
[5]: /fr/actions/connections/private_action_credentials/#runner-credentials-in-the-datadog-agent