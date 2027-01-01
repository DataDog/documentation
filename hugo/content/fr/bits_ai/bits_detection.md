---
description: Découvrez comment Bits Detection identifie de manière autonome les services
  critiques et gère la couverture de surveillance à mesure que votre système évolue.
further_reading:
- link: https://www.datadoghq.com/blog/bits-detection/
  tag: Blog
  text: Surveillez de manière autonome les dégradations importantes avec Bits Detection
- link: https://www.datadoghq.com/blog/bits-ai-autonomous-ops/
  tag: Blog
  text: Identifier et corriger les problèmes de production de manière autonome avec
    Bits AI
title: Bits Detection
---
{{< callout url="#" btn_hidden="true" header="faux">}}
  Bits Detection est en version préliminaire. Contactez votre représentant Datadog pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Surveillez les dérives de couverture à mesure que les ingénieurs ajoutent des endpoints, déplacent des dépendances et modifient les flux utilisateur. Un service peut sembler sain au niveau supérieur alors qu'un chemin critique est défaillant. Bits Detection identifie les endpoints nécessitant une couverture, définit la logique de détection à partir du comportement observé en production et maintient cette couverture à jour. Vos moniteurs existants restent en place et Bits Detection fonctionne parallèlement à eux.

Bits Detection gère la surveillance en trois étapes :

- **Identifier les ressources critiques** : Bits Detection évalue les services et ressources pris en charge pour déterminer quels endpoints, dépendances ou flux sont susceptibles d'être importants pour vos utilisateurs et votre entreprise.
- **Détecter les dégradations significatives** : Bits Detection crée et ajuste des monitors gérés pour les ressources critiques.
- **S'adapter aux changements de services** : Bits Detection maintient la surveillance alignée sur la production en réévaluant la criticité des ressources, la couverture de surveillance et le comportement d'alerte à mesure que vos services évoluent.

Bits Detection est la phase de détection de [Bits Autonomous Operations][6] (Autonomous Ops). Lorsque Bits Detection signale un problème, Bits l'évalue et, s'il nécessite une intervention, l'examine avec [Bits Investigation][4] et le traite avec [Bits Remediation][9].

## Activez Bits Detection {#enable-bits-detection}

Vous activez Bits Detection en créant un périmètre Autonomous Ops. Lorsque vous créez un périmètre, Bits Detection met en place la surveillance des ressources d'infrastructure incluses dans ce périmètre. Pour les services, Bits met en place la surveillance lorsque vous activez l'option Bits Managed Monitors dans le périmètre.

Pour plus d'informations sur la création de périmètres, consultez [Créer un périmètre][7].

## Autorisations {#permissions}

Bits Detection utilise les autorisations de contrôle d'accès basé sur les rôles (RBAC) Datadog existantes. Il n'existe aucune autorisation spécifique à Bits Detection.

| Action | Autorisations requises |
|:------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------- |
| Afficher les périmètres Autonomous Ops et les détails des périmètres | Bits Investigations Read (`bits_investigations_read`) |
| Afficher les endpoints critiques | APM Read (`apm_read`) |
| Afficher les moniteurs Bits Detection | Monitors Read (`monitors_read`) |
| Activer, modifier, renommer ou supprimer la couverture de détection pour un périmètre, y compris l'investigation automatique | Bits Investigations Write (`bits_investigations_write`) et Monitors Write (`monitors_write`) |
| Marquer un endpoint comme critique ou non critique | APM Read (`apm_read`) et Monitors Write (`monitors_write`) |
| Configurer ou modifier les notifications d'alerte pour un périmètre | Monitor Configuration Policy Write (`monitor_config_policy_write`) |

Pour configurer des notifications lors de l'activation ou de la modification d'un périmètre, vous avez besoin de Monitor Configuration Policy Write en plus de Bits Investigations Write et Monitors Write.

Pour plus de détails sur l'attribution des autorisations aux rôles, consultez [Access Control][12].

## Examiner l'activité de Bits {#review-bits-activity}

Pour examiner les périmètres où Bits est actif, accédez à [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][5]. Ouvrez un périmètre pour examiner son activité Bits récente et sa configuration. Pour plus d'informations, consultez [Afficher et gérer les périmètres][8].

## Gérer les notifications Bits Detection {#manage-bits-detection-notifications}

Les monitors Bits Detection sont ajustés au comportement de production, et non à des seuils statiques. Utilisez des règles de notification d'alerte pour acheminer les alertes vers les bonnes équipes.

La création ou la modification d'une règle de notification nécessite l'autorisation Monitor Configuration Policy Write. Pour plus de détails, consultez la section [Autorisations](#permissions).

Pour configurer une règle, accédez à la [service monitoring overview][2] et cliquez sur {{< ui >}}Set Up Alert Notification Rules{{< /ui >}}.

1. Dans {{< ui >}}Match notifications with specific tags{{< /ui >}}, examinez la requête. Datadog pré-remplit la règle avec des tags pour le service sélectionné et les monitors gérés par Bits Detection. Vous pouvez filtrer davantage.
1. Dans {{< ui >}}Choose routing conditions and recipients{{< /ui >}}, sélectionnez {{< ui >}}Manual Routing{{< /ui >}} ou {{< ui >}}Dynamic Routing{{< /ui >}}.
1. Ajoutez les destinataires qui doivent recevoir les notifications de monitor correspondantes.
1. Nommez la règle.
1. Définissez les autorisations pour la règle.
1. Cliquez sur {{< ui >}}Create Rule{{< /ui >}}.

La règle de notification s'applique aux monitors qui correspondent à la requête de tag. Le panneau latéral indique combien de monitors correspondent à la règle et liste des exemples de monitors correspondants.

## Aider Bits à apprendre {#help-bits-learn}

Utilisez les commentaires et les conseils pour affiner la façon dont Bits détecte et gère les problèmes dans votre environnement. Vous pouvez signaler les alertes comme utiles ou générant du bruit, mettre à jour les endpoints considérés comme critiques, donner des conseils à Bits pour un périmètre et donner votre avis sur les investigations qui suivent.

### Donner votre avis sur une alerte {#provide-feedback-on-an-alert}

1. Ouvrez l'alerte Bits Detection.
1. Dans l'invite de commentaires, cliquez sur {{< ui >}}Yes{{< /ui >}} si Bits aurait dû vous alerter, ou cliquez sur {{< ui >}}No, Because…{{< /ui >}} si cela n'aurait pas dû être le cas.
1. Si vous avez cliqué sur {{< ui >}}No, Because…{{< /ui >}}, sélectionnez un motif.
1. Cliquez sur {{< ui >}}Send Feedback{{< /ui >}}.

### Donner votre avis sur la criticité des ressources {#provide-feedback-on-resource-criticality}

Bits Detection utilise la criticité pour déterminer quelles ressources doivent bénéficier d'une couverture de surveillance gérée. Depuis la [présentation de la surveillance des services][2], cliquez sur {{< ui >}}Mark as Not Critical{{< /ui >}} à côté d'un endpoint qui ne devrait pas avoir de couverture critique, ou sur {{< ui >}}Add a New Endpoint{{< /ui >}} pour en marquer un comme critique.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://app.datadoghq.com/apm/services
[4]: /fr/bits_ai/bits_investigation/
[5]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[6]: /fr/bits_ai/bits_autonomous_operations/
[7]: /fr/bits_ai/bits_autonomous_operations/#create-a-scope
[8]: /fr/bits_ai/bits_autonomous_operations/#view-and-manage-scopes
[9]: /fr/bits_ai/bits_remediation/
[10]: https://app.datadoghq.com/bits/settings/memories
[11]: /fr/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[12]: /fr/account_management/rbac