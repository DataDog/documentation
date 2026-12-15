---
description: Réécrivez les noms de ressources APM dans Datadog à l'aide d'expressions
  régulières pour regrouper les ressources à cardinalité élevée, sans modifier la
  configuration du traceur ou de l'Agent.
further_reading:
- link: /tracing/services/service_remapping_rules/
  tag: Documentation
  text: Règles de remappage de service
- link: /tracing/troubleshooting/quantization/
  tag: Documentation
  text: Quantification des données APM
title: Règles de renommage de ressource
---
{{< callout url="https://www.datadoghq.com/product-preview/resource-renaming-rules/" header="Rejoignez la Preview !" >}}
Les règles de renommage de ressource sont en préversion. Pour demander l'accès, remplissez ce formulaire.
{{< /callout >}}

## Présentation {#overview}

Regroupez les ressources qui ne diffèrent que par un ID sans modifier la configuration du traceur, mettre à jour les paramètres de l'Agent ou redéployer le code. Les règles de renommage de ressource utilisent une expression régulière et un remplacement pour réécrire le `resource_name` des données APM dans Datadog, au moment où les données sont reçues (à l'ingestion). Par exemple, une règle peut réécrire `GET /users/39874984` et `GET /users/4987398` en une seule ressource `GET /users/{user_id}`, afin que la page de service, les métriques de trace et les moniteurs suivent l'endpoint au lieu de chaque ID.

<div class="alert alert-info">Chaque organisation peut contenir jusqu'à 1 000 règles de renommage de ressource.</div>

## Prérequis {#prerequisites}

Vous devez disposer de l'autorisation **APM Service Remapping Write** (`apm_service_renaming_write`) pour créer, modifier, activer, désactiver et supprimer des règles de renommage de ressource. Consultez [Permissions][1] pour plus de détails sur le contrôle d'accès basé sur les rôles de Datadog.

Il n'y a aucune exigence de version de traceur ou d'Agent.

## Créer une règle de renommage de ressource {#create-a-resource-renaming-rule}

### Étape 1 : sélectionner le service à cibler {#step-1-select-the-service-to-target}

1. Dans Datadog, accédez à {{< ui >}}APM{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Resource Rules{{< /ui >}}][2] et cliquez sur {{< ui >}}Add rule{{< /ui >}}.
1. Sous {{< ui >}}Target an attribute and a service{{< /ui >}}, sélectionnez le service à cibler, ou laissez le champ {{< ui >}}Service{{< /ui >}} vide pour appliquer la règle à tous les services. Le champ {{< ui >}}Attribute{{< /ui >}} est défini sur `resource_name`.
   - Sélectionnez le nom du service tel qu'envoyé par le traceur, et non un nom défini par une [règle de remappage de service][3].
   - Restreignez le périmètre des règles à un seul service, sauf si le motif s'applique à tous vos services.

### Étape 2 : définir la transformation {#step-2-define-the-transformation}

1. Dans le champ {{< ui >}}Pattern{{< /ui >}}, saisissez une expression régulière qui correspond aux noms de ressources à réécrire. Par exemple, `(\w+) /api/v1/users/[0-9a-fA-F-]{36}/orders/\d+`.
   - Le motif doit correspondre au nom de la ressource dans son intégralité. Par exemple, `/users/\d+` ne correspond pas à `GET /users/123`. Utilisez `.*` ou des groupes de capture pour couvrir les parties du nom de la ressource que vous souhaitez conserver.
   - Les motifs utilisent la [syntaxe RE2][4]. Les assertions d'anticipation et de rétrospection et les références arrière ne sont pas prises en charge.
   - Définissez le motif à partir du nom de ressource tel qu'il apparaît dans Datadog, après [quantification][5]. Par exemple, Datadog remplace les GUID par `{guid}` et les identifiants numériques de six chiffres ou plus par `{num}` avant l'exécution des règles.
   - Activez {{< ui >}}See examples{{< /ui >}} pour afficher des exemples de motifs.
1. Dans le champ {{< ui >}}Replacement{{< /ui >}}, saisissez le nouveau nom de la ressource. Par exemple, `$1 /api/v1/users/{user_id}/orders/{order_id}`.
   - Référencez les groupes de capture avec `$1` à `$9`, ou avec `${name}` pour les groupes nommés. Pour placer un chiffre directement après une référence de groupe, utilisez des accolades, par exemple `${1}2`.
   - Tout autre texte est interprété littéralement. Les espaces réservés tels que `{user_id}` n'ont aucune signification particulière.
1. Examinez l'aperçu. Au fur et à mesure que vous tapez, l'aperçu affiche les valeurs actuelles et nouvelles des noms de ressources échantillonnés à partir des spans et des métriques reçus au cours des 15 dernières minutes. Sélectionnez {{< ui >}}Matches only{{< /ui >}} pour afficher uniquement les valeurs capturées par le motif. Vérifiez que les valeurs correspondantes sont regroupées dans les ressources attendues et que la règle ne fusionne pas des endpoints distincts.

**Remarque** : Une seule règle s'applique à chaque nom de ressource, et les règles ne sont pas chaînées. Si un nom de ressource contient plusieurs identifiants, tels qu'un identifiant utilisateur et un identifiant de commande, utilisez une règle unique qui les traite tous.

### Étape 3 : examiner l'impact et enregistrer {#step-3-review-the-impact-and-save}

1. Examinez les moniteurs listés sous {{< ui >}}Review the impact{{< /ui >}}. Il s'agit de moniteurs APM et de moniteurs de métriques `trace.*` qui filtrent ou regroupent par `resource_name`, et qui _pourraient_ être affectés par la règle. Mettez à jour tout moniteur faisant référence à un nom de ressource que la règle réécrit.
1. Cliquez sur {{< ui >}}Enable{{< /ui >}} pour enregistrer la règle et l'appliquer aux nouvelles données, ou cliquez sur {{< ui >}}Save as draft{{< /ui >}} pour enregistrer la règle sans l'appliquer. Une fois que vous avez activé une règle, _il peut s'écouler quelques minutes avant qu'elle ne prenne effet_.
1. Une fois que la règle a pris effet, confirmez qu'elle fonctionne. Dans le Trace Explorer, recherchez `service:<SERVICE_NAME> @renaming_rules.resource_name.original:*` et vérifiez que les spans correspondants affichent le nouveau nom de ressource.

## Comportement des règles de renommage de ressource {#resource-renaming-rules-behavior}

Les règles de renommage de ressource fonctionnent en réécrivant le `resource_name` des données APM lors de l'ingestion. La création d'une règle ne modifie aucune configuration de traceur ou d'Agent.

Les règles de renommage de ressource sont appliquées aux spans APM, y compris les spans indexés et les métriques basées sur les spans, ainsi qu'aux métriques de trace (`trace.*`).

- **Données historiques :** Les modifications apportées par les règles de renommage de ressource affectent uniquement les données ingérées pendant qu'une règle est activée, et les données passées ne sont pas mises à jour rétroactivement. La désactivation ou la suppression d'une règle empêche son application aux nouvelles données, mais ne rétablit pas les noms de ressource sur les données précédemment ingérées.
- **Nom de ressource d'origine :** Les spans réécrits conservent le nom de ressource d'origine dans l'attribut `renaming_rules.resource_name.original` et l'ID de la règle correspondante dans l'attribut `renaming_rules.resource_name.rule`. Les métriques de trace ne conservent pas le nom de ressource d'origine. Comme le nom de ressource d'origine présente une cardinalité élevée, évitez de l'utiliser dans les métriques basées sur les spans ou les regroupements de moniteurs.
- **Ordre des règles :** Les règles dont le périmètre se limite à un service sont appliquées avant celles qui s'appliquent à tous les services. Au sein d'un même périmètre, les règles n'ont pas d'ordre défini. Une seule règle réécrit chaque nom de ressource, assurez-vous donc que les règles au sein d'un même périmètre ne se chevauchent pas.
- **Correspondance de service :** Le service d'une règle doit correspondre exactement au `base_service` du span, ou au `service` du span s'il n'y a pas de `base_service`. Les règles de renommage de ressource sont appliquées avant les [règles de remappage de service][3].
- **Expressions régulières :** Les motifs doivent correspondre à l'intégralité du nom de la ressource et sont appliqués après la quantification et l'obfuscation intégrées de Datadog. Les motifs et les remplacements peuvent chacun contenir jusqu'à 5 000 caractères.
- **Données supprimées :** Les règles de renommage de ressource ne suppriment ni n'échantillonnent les données. Si une règle ne peut pas être appliquée, le nom de la ressource n'est pas modifié.
- **Limites de ressources :** Si un service a atteint sa limite de ressources, un nouveau nom de ressource peut mettre jusqu'à environ 40 minutes à apparaître après l'activation d'une règle.
- **Dashboards et moniteurs :** Les requêtes existantes qui font référence à d'anciens noms de ressource ne sont pas automatiquement mises à jour. Examinez et mettez à jour manuellement les moniteurs, dashboards, SLO, filtres de rétention et métriques basées sur les spans.
- **Quantification côté Agent :** Les règles de renommage de ressource constituent une alternative au [remplacement des tags par `DD_APM_REPLACE_TAGS`][5] dans l'Agent. Les règles de renommage des ressources s'appliquent à tous les hôtes simultanément, sans modification de la configuration de l'Agent ni redéploiement.

[1]: /fr/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/apm/settings/renaming-rules
[3]: /fr/tracing/services/service_remapping_rules/
[4]: https://github.com/google/re2/wiki/Syntax
[5]: /fr/tracing/troubleshooting/quantization/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}