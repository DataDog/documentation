---
aliases:
- /fr/monitors/faq/what-are-recovery-thresholds
description: Configurez des seuils de rétablissement pour ajouter des conditions au
  rétablissement d'un monitor après un état d'alerte et réduire le bruit généré par
  les alertes répétées.
further_reading:
- link: /monitors/types/metric/
  tag: Documentation
  text: Monitor de métrique
- link: /monitors/types/log/
  tag: Documentation
  text: Monitor de logs
title: Seuils de rétablissement
---
## Définition {#definition}

Les seuils de rétablissement sont des seuils facultatifs ajoutés à un monitor pour imposer une condition supplémentaire à son rétablissement après un état d'alerte ou d'avertissement.

Les seuils de rétablissement sont disponibles pour les monitors de métriques basés sur des seuils et pour les monitors créés sur la plateforme d'événements Datadog, tels que les monitors [Log][2], [APM Trace Analytics][3], [Audit Trail][4], [CI][5], [Error Tracking][6], [Événement][7] et [RUM][8].

## Comportement {#behavior}

Le seuil de rétablissement ajoute une condition au rétablissement du monitor, de sorte qu'il n'entre dans l'état rétabli qu'une fois qu'il a **dépassé** le seuil de rétablissement. Si aucun seuil de rétablissement n'est défini, le monitor se rétablit dès que les conditions d'alerte ne sont plus remplies.

Le seuil de rétablissement est satisfait lorsque la condition de rétablissement est remplie. La condition de rétablissement varie en fonction de la condition d'alerte :

| Condition d'alerte    | Condition de rétablissement          |
|--------------------|-----------------------------|
| > seuil d'alerte  | <= seuil de rétablissement d'alerte |
| >= seuil d'alerte | < seuil de rétablissement d'alerte  |
| < seuil d'alerte  | >= seuil de rétablissement d'alerte |
| <= seuil d'alerte | > seuil de rétablissement d'alerte  |

## Cas d'utilisation {#use-case}

Les seuils de rétablissement réduisent le bruit d'un monitor qui bascule sans cesse. Cela permet d'être plus sûr qu'au moment du rétablissement, la métrique ayant déclenché l'alerte est revenue à la normale et que le problème est résolu.

## Définir les seuils de rétablissement {#how-to-set-up-recovery-thresholds}

### Interface utilisateur du site web {#website-ui}

Définissez le seuil de rétablissement d'alerte ou d'avertissement lors de la création d'un monitor sous {{< ui >}}Set alert conditions{{< /ui >}} > {{< ui >}}Advanced Options{{< /ui >}}.

### API {#api}

Lorsque vous [créez ou modifiez un monitor via l'API][1], utilisez les attributs `critical_recovery` et `warning_recovery` dans l'attribut `options.thresholds` de votre monitor JSON :

```text
"thresholds": {
                "critical": 80,
                "warning": 60,
                "critical_recovery": 70,
                "warning_recovery": 50
              }
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/v1/monitors/
[2]: /fr/monitors/types/log/
[3]: /fr/monitors/types/apm/?tab=traceanalytics
[4]: /fr/monitors/types/audit_trail/
[5]: /fr/monitors/types/ci/
[6]: /fr/monitors/types/error_tracking/
[7]: /fr/monitors/types/event/
[8]: /fr/monitors/types/real_user_monitoring/