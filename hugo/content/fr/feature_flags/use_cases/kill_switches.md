---
description: Utilisez des indicateurs de fonctionnalité booléens comme coupe-circuits
  pour désactiver instantanément des fonctionnalités sans redéployer.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: SDK côté client
- link: /change_tracking/change_types/feature_flags/
  tag: Documentation
  text: Suivre les modifications de Feature Flags
title: Kill switches
---
Un **coupe-circuit** est un indicateur de fonctionnalité booléen dont l'état par défaut est **activé** (`true`). La fonctionnalité s'exécute normalement jusqu'à ce que vous activiez le coupe-circuit en ajoutant une règle de ciblage qui sert `false`.

Utilisez un coupe-circuit lorsque vous devez désactiver une fonctionnalité risquée ou défectueuse en utilisant Datadog, sans attendre un déploiement. Lors d'incidents, cela offre aux équipes d'exploitation et d'ingénierie un moyen rapide de stopper l'impact sur les clients pendant que le reste de l'application continue de fonctionner.

## Configurer un coupe-circuit {#set-up-a-kill-switch}

### Étape 1 : créer un indicateur de fonctionnalité booléen {#step-1-create-a-boolean-flag}

1. Accédez à [**Create Feature Flag**][1].
2. Définissez le type de variante sur **Boolean**.
3. Marquez l'indicateur de fonctionnalité comme **Permanent**.
4. Dans la section **Variants**, cliquez sur **Make Default** à côté de la variante **True**. Cela définit `true` comme valeur servie par défaut à tous les sujets.

    {{< img src="feature_flags/kill_switch_make_default.png" alt="La section Variants du formulaire de création d'un indicateur de fonctionnalité, présentant les variantes booléennes avec Make Default mis en évidence à côté de la variante True." style="width:90%;" >}}

5. Enregistrez l'indicateur de fonctionnalité.

### Étape 2 : évaluer l'indicateur de fonctionnalité dans votre application {#step-2-evaluate-the-flag-in-your-application}

Encapsulez le code de la fonctionnalité avec une évaluation booléenne et une valeur de repli de `true`. La valeur de repli maintient la fonctionnalité activée si la configuration de l'indicateur de fonctionnalité est indisponible :

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
import { OpenFeature } from '@openfeature/web-sdk';

const client = OpenFeature.getClient();
const fallback = true;
const showFeature = await client.getBooleanValue('my-kill-switch-flag', fallback);

if (showFeature) {
  // Feature code here
}
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
enabled = client.get_boolean_value("my-kill-switch-flag", True, eval_ctx)
if enabled:
    # Feature code here
    pass
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
enabled, _ := client.BooleanValue(ctx, "my-kill-switch-flag", true, evalCtx)
if enabled {
    // Feature code here
}
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

Déployez l'application avec la vérification de l'indicateur de fonctionnalité en place avant d'activer cet indicateur en production.

### Étape 3 : activer l'indicateur de fonctionnalité {#step-3-enable-the-flag}

Activez l'indicateur de fonctionnalité dans l'environnement cible. Aucune règle de ciblage n'est nécessaire pendant cette phase — l'indicateur sert `true` (fonctionnalité activée) à tous les sujets par défaut.

### Étape 4 : activer le coupe-circuit {#step-4-enact-the-kill-switch}

Lorsque vous devez désactiver la fonctionnalité — par exemple, lors d'une régression ou pour empêcher une intégration tierce d'envoyer des requêtes — ajoutez une règle de ciblage qui sert `false` :

1. Accédez à l'indicateur de fonctionnalité dans Datadog.
2. Ajoutez une règle de ciblage pour fournir `false` aux sujets concernés.
3. Enregistrez la règle. Le SDK sert `false` lors du prochain rafraîchissement de la configuration, et le chemin de code de la fonctionnalité cesse de s'exécuter pour les sujets concernés.

## Bonnes pratiques {#best-practices}

- Utilisez une valeur de repli de `true` afin que la fonctionnalité reste activée si l'indicateur de fonctionnalité est indisponible — vous ne voulez pas que la fonctionnalité se désactive accidentellement en raison d'un problème de connectivité.
- Marquez l'indicateur de fonctionnalité comme **Permanent**. Les coupe-circuits sont destinés à être utilisés sur le long terme, et les marquer comme permanents évite qu'ils ne soient signalés comme [stale][2].
- Testez le coupe-circuit dans l'environnement de préproduction avant de vous y fier en production.
- Utilisez le suivi d'évaluation pour confirmer l'état de l'indicateur de fonctionnalité lors d'un incident.
- Utilisez [Change Tracking][3] pour identifier quel changement d'indicateur de fonctionnalité a précédé une régression avant d'activer un coupe-circuit.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/create
[2]: /fr/feature_flags/concepts/stale_flags/
[3]: /fr/change_tracking/change_types/feature_flags/