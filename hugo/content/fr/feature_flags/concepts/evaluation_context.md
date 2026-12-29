---
description: Découvrez comment Datadog Feature Flags utilise le contexte d'évaluation
  et la clé de ciblage pour évaluer les flags pour un sujet.
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: Documentation
  text: Règles de ciblage et filtres
- link: /feature_flags/concepts/traffic_splitting
  tag: Documentation
  text: Répartition et randomisation du trafic
- link: /feature_flags/client/
  tag: Documentation
  text: SDK côté client
- link: /feature_flags/server/
  tag: Documentation
  text: SDK côté serveur
title: Contexte d'évaluation
---
## Présentation {#overview}

Un **contexte d'évaluation** est l'ensemble des attributs qu'un SDK transmet à Datadog lorsqu'il évalue un flag. Datadog Feature Flags utilise le contexte d'évaluation d'[OpenFeature][1] : une table d'attributs à plat décrivant le sujet en cours d'évaluation, tel qu'un utilisateur, une session ou un appareil. Les [règles de ciblage][2] et les [déploiements progressifs en pourcentage][3] lisent ces attributs pour décider quelle variante un sujet reçoit.

Sans contexte d'évaluation, le SDK peut toujours évaluer les flags booléens d'activation et de désactivation. Il ne peut pas déterminer si le sujet correspond aux règles de ciblage qui filtrent selon ses attributs, ni lui attribuer de manière cohérente une variante lors du déploiement.

## La clé de ciblage {#the-targeting-key}

La `targetingKey` est l'identifiant principal dans un contexte d'évaluation. Il s'agit généralement d'un ID utilisateur, d'un ID de session ou d'un ID d'appareil. Datadog utilise la `targetingKey` pour la [randomisation déterministe][3], afin que le même sujet reçoive systématiquement la même variante pour un flag.

Utilisez un identifiant stable et cohérent pour le même sujet à travers les sessions. Pour les sujets déconnectés ou anonymes, utilisez un identifiant persistant, tel qu'un UUID stocké dans le stockage local ou `SharedPreferences`, au lieu d'omettre la `targetingKey` ou de la régénérer à chaque session.

## Attributs de contexte {#context-attributes}

Au-delà de la `targetingKey`, un contexte d'évaluation peut inclure des attributs supplémentaires, tels que `user_role`, `country` ou `tier`. Utilisez ces attributs dans les [filtres][2] des règles de ciblage pour contrôler qui voit chaque variante. Pour les limites de taille et de nombre, consultez [Limites d'attributs](#attribute-limits).

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Les objets imbriqués et les tableaux ne sont pas pris en charge. Selon le SDK, elles peuvent entraîner l'échec des demandes d'attribution de flag, de sorte que les flags renvoient leurs valeurs par défaut, ou entraîner la suppression des données d'exposition.</div>

### Limites d'attributs {#attribute-limits}

Datadog applique les limites suivantes aux attributs du contexte d'évaluation. L'évaluation des flags utilise chaque attribut du contexte ; ces limites affectent les données d'exposition et d'évaluation que Datadog stocke.

| Limite | Valeur | Lorsque la limite est dépassée |
|---|---|---|
| Attributs par contexte | 256 | Datadog conserve 256 attributs et supprime les autres des données d'exposition et d'évaluation. |
| Longueur de la valeur d'attribut de chaîne | 256 caractères | Datadog supprime l'attribut des données d'évaluation. Les données d'exposition le conservent. |
| Taille de l'événement, incluant le contexte d'évaluation | 256 KB | Le SDK pour navigateur supprime l'événement. Le SDK Android supprime les événements de plus de 512 KB, et le SDK iOS supprime les événements de plus de 1 MB. Datadog supprime tout événement de plus de 1 MB. |

Pour éviter les longues chaînes de texte libre et rester dans ces limites, incluez uniquement les attributs que vous utilisez dans les règles de ciblage ou dont vous avez besoin pour l'analyse.

### Exemple de contexte d'évaluation {#example-evaluation-context}

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: 'user-123',
  user_role: 'admin',
  country: 'US',
  tier: 'premium',
};
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={
        "user_id": "user-123",
        "user_role": "admin",
        "country": "US",
        "tier": "premium",
    },
)
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
evalCtx := openfeature.NewEvaluationContext(
    "user-123",
    map[string]interface{}{
        "user_id":   "user-123",
        "user_role": "admin",
        "country":   "US",
        "tier":      "premium",
    },
)
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

## Contexte côté client ou côté serveur {#client-side-vs-server-side-context}

Les SDK client et serveur définissent le contexte d'évaluation différemment :

- **Les SDK côté client** conservent un contexte d'évaluation global unique pour l'instance du SDK. Définissez-le une fois lors de l'initialisation, puis appelez `OpenFeature.setContext()` pour le mettre à jour lorsque les attributs du sujet changent, par exemple après la connexion d'un utilisateur. Toutes les évaluations de flags ultérieures utilisent le contexte mis à jour.
- **Les SDK côté serveur** ne conservent pas de contexte global. Construisez un contexte d'évaluation pour chaque requête entrante, en fonction de l'utilisateur ou de la session en cours, et transmettez-le explicitement à chaque appel d'évaluation de flag pour cette requête. Réutilisez le même objet de contexte pour les évaluations au sein d'une requête, et ne le reconstruisez que si les attributs du sujet changent.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/evaluation-context
[2]: /fr/feature_flags/concepts/targeting_rules/
[3]: /fr/feature_flags/concepts/traffic_splitting/