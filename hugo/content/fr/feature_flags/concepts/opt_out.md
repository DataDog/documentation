---
description: Comprenez les contrôles au niveau du sujet pour la télémétrie d'évaluation
  des indicateurs et la participation aux expériences dans les applications client
  et serveur.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: /feature_flags/concepts/experiments/
  tag: Documentation
  text: Feature Flags et Experiments
- link: /feature_flags/concepts/evaluation_context/
  tag: Documentation
  text: Contexte d'évaluation
title: Désactivation de l'évaluation des flags et d'Experimentation
---
## Présentation {#overview}

Les applications peuvent avoir des préférences distinctes pour la collecte de la télémétrie d'évaluation des flags et la participation aux expériences. La désactivation de l'évaluation des flags contrôle la collecte des données d'évaluation des flags. La désactivation de l'expérimentation contrôle quelles allocations d'expérience peuvent attribuer des variantes à un sujet.

Ces contrôles sont indépendants. La suppression de la télémétrie d'évaluation des flags n'exclut pas un sujet des expériences. L'exclusion d'un sujet des expériences ne supprime pas la télémétrie d'évaluation des flags.

Cette page décrit les concepts partagés pour les intégrations de SDK client et serveur. La prise en charge, les noms de configuration et le comportement de mise à jour du contexte dépendent du SDK et de la version. Avant d'utiliser un contrôle, consultez les tableaux de la section [Prise en charge des SDK](#sdk-support). Chaque guide de SDK fournit la configuration et des exemples.

## Prise en charge des SDK {#sdk-support}

### SDK clients {#client-sdks}

Les contrôles ont des versions minimales de SDK différentes :

| SDK | Désactivation de la télémétrie d'évaluation des flags | Désactivation d'Experimentation |
| --- | --- | --- |
| [Navigateur][2] (`@datadog/openfeature-browser`) | `2.2.0` | `2.2.0` |
| [iOS][4] (`DatadogFlags`) | `3.21.0` | `3.22.0` |
| [Android][5] (`dd-sdk-android-flags` et `dd-sdk-android-flags-openfeature`) | `3.16.0` | `3.17.0` |

Utilisez les artefacts Android Flags et OpenFeature de la même version. La désactivation de l'expérimentation précalculée nécessite également la prise en charge de la politique sélectionnée par le service de livraison.

### SDK serveur {#server-sdks}

Les contrôles ont des versions minimales de SDK différentes :

| SDK | Désactivation de la télémétrie d'évaluation des flags | Désactivation d'Experimentation |
| --- | --- | --- |
| [Go][6] (`dd-trace-go/v2`) | `2.12.0` | `2.12.0` |
| [Java][7] (`dd-openfeature`) | `1.68.0` | `1.69.0` |
| [Ruby][8] (`datadog`) | `2.47.0` | `2.49.0` |

Les trois SDK serveur prennent en charge les modes immédiat et réservé aux expériences futures dans les versions indiquées.

La configuration peut également marquer les déploiements progressifs par pourcentage et les expériences terminées qui continuent de randomiser comme éligibles à l'exclusion. La désactivation de l'expérimentation n'impose pas de variante de contrôle.

## Choisir un contrôle {#choose-a-control}

Une *évaluation* lit une valeur de flag. Une *exposition* enregistre la variante d'expérience servie à un sujet. Une *allocation* définit comment les règles de ciblage attribuent les variantes de flag.

| Objectif | Contrôle | Effet sur les valeurs de flag | Effet sur les expositions d'expérience |
| --- | --- | --- | --- |
| Supprimer la télémétrie d'évaluation des flags pour un sujet | Désactivation de l'évaluation des flags | Le contrôle ne remplace pas les valeurs des flags. | Les expositions restent activées. |
| Retirer un sujet des allocations d'expérience | Désactivation immédiate de l'expérimentation | Ignorer les allocations d'expérience et poursuivre avec les allocations de fonctionnalités ordinaires. | Les allocations ignorées ne produisent pas d'expositions. |
| Exclure les allocations d'expérience activées à partir de l'horodatage de la préférence d'un sujet | Désactivation réservée aux expériences futures | Les allocations d'expérience antérieures restent éligibles ; ignorer les allocations ultérieures. | Les allocations antérieures éligibles peuvent toujours produire des expositions. |

Utilisez les deux contrôles si l'application nécessite les deux comportements. N'utilisez pas les paramètres de journalisation des expositions comme substitut à la désactivation de l'expérimentation. La désactivation de la journalisation des expositions arrête les enregistrements d'exposition mais n'empêche pas l'attribution d'expérience.

## Désactivation de l'évaluation des flags {#flag-evaluation-opt-out}

La désactivation de l'évaluation des flags au niveau du sujet nécessite une activation explicite du SDK. Les intégrations pour navigateur, iOS et OpenFeature utilisent le booléen `true` dans l'attribut de contexte d'évaluation `dd_evaluation_telemetry_opt_out`. Les attributs manquants, `false`, et les autres types n'activent pas la suppression. Par exemple, la chaîne `'true'` n'est pas le booléen `true`.

Pour le client Android natif, utilisez `setEvaluationTelemetryOptOut(true)`. Son contexte de ciblage contient des chaînes, donc un attribut de contexte de type chaîne ne peut pas activer la suppression de la télémétrie.

Le contrôle supprime les nouveaux événements d'évaluation, les décomptes agrégés des évaluations, les métriques d'évaluation et les annotations automatiques RUM ou de spans de trace lorsque le SDK les fournit. Il ne supprime pas les expositions et ne modifie pas l'éligibilité aux expériences. Il ne supprime pas les événements mis en file d'attente ni les annotations RUM existantes.

Le contrôle lui-même ne modifie pas le ciblage ni les valeurs des flags. Si les règles de ciblage utilisent l'attribut de désactivation, la modification de sa valeur peut changer les attributions. Le comportement d'actualisation du contexte dépend du SDK.

Pour reprendre la télémétrie d'évaluation des flags, définissez l'attribut sur `false` ou supprimez-le via l'API de mise à jour du contexte du SDK. Pour Android natif, appelez `setEvaluationTelemetryOptOut(false)`. Préservez l'identifiant du sujet et les autres attributs de ciblage.

### Paramètres de télémétrie à l'échelle du client {#client-wide-telemetry-settings}

Les paramètres à l'échelle du client déterminent quelles intégrations de télémétrie s'exécutent pour le client. La désactivation au niveau du sujet supprime de manière sélective la télémétrie d'évaluation des flags pour un sujet. Elle n'active pas une intégration que l'application a désactivée.

Par exemple, la désactivation du suivi d'évaluation agrégé pour le client arrête ces comptages pour chaque sujet. La désactivation de l'évaluation des flags au niveau du sujet laisse le suivi disponible pour les sujets qui n'ont pas demandé cette désactivation.

Consultez [Options de télémétrie par plateforme][3] pour les paramètres à l'échelle du client.

## Modes de désactivation d'Experimentation {#experimentation-opt-out-modes}

L'application sélectionne une politique d'expérimentation et stocke l'horodatage de préférence de chaque sujet. L'attribut de contexte `dd_experimentation_opt_out_at` contient cet horodatage. Omettez l'attribut pour les sujets qui n'ont pas demandé la désactivation.

| Mode | Comportement |
| --- | --- |
| Désactivé | Ignorer l'attribut de désinscription. |
| Immédiat | Ignorer toute allocation qui enregistre les expositions aux expériences lorsqu'un horodatage de préférence valide est présent. |
| Expériences futures uniquement | Maintenir les allocations qui enregistrent les expositions et qui ont été activées strictement avant l'horodatage de préférence. Ignorer les allocations activées à cet horodatage ou après, ou sans métadonnées d'activation. |

La politique s'applique aux variantes de contrôle, aux variantes de traitement et aux allocations d'expérience à 100 %. Les groupes témoins du navigateur utilisent la même politique. L'évaluation se poursuit avec les allocations de fonctionnalités ordinaires, dans leur ordre actuel. Si aucune ne correspond, le SDK renvoie la valeur par défaut de l'application.

### Retrait immédiat {#immediate-withdrawal}

Le mode immédiat exclut le sujet dès que le SDK applique la préférence. Il n'attend pas l'heure indiquée par l'horodatage. Un horodatage futur valide entraîne également une exclusion immédiate.

Un sujet ayant déjà reçu une variante d'expérience peut recevoir une valeur différente après un retrait. Tenez compte de ce changement lors de l'interprétation des résultats de l'expérience. Le retrait ne supprime pas les expositions précédentes et ne réécrit pas l'historique de l'expérience.

### Expériences futures uniquement {#future-experiments-only}

Ce mode compare l'heure d'activation de l'allocation avec l'horodatage de préférence du sujet. Il ne vérifie pas si le sujet s'est inscrit précédemment.

Par exemple, un sujet choisit de ne plus participer à `2026-10-19T12:00:00Z` :

- Une allocation activée à `2026-10-18T12:00:00Z` reste éligible, même si le sujet ne l'a jamais reçue.
- Une allocation activée exactement à `2026-10-19T12:00:00Z` est exclue.
- Une allocation activée après cette heure est exclue.
- Une allocation sans métadonnées d'activation est exclue.

Le seuil temporel s'applique immédiatement. Un seuil temporel futur autorise les allocations activées avant ce seuil ; il ne planifie pas de modification ultérieure de la préférence.

### Enregistrer et mettre à jour la préférence {#store-and-update-the-preference}

Enregistrez l'horodatage au moment où le sujet choisit sa préférence. Réutilisez cet horodatage lors des redémarrages de l'application et pour les clients qui partagent la préférence. La génération d'un nouvel horodatage à chaque initialisation modifie les expériences qui restent éligibles en mode « expériences futures uniquement ».

Utilisez un horodatage avec un fuseau horaire, tel que `2026-10-19T12:00:00Z`. Respectez les exigences de validation d'horodatage du SDK. N'utilisez ni valeurs booléennes ni chaîne vide pour cet attribut.

Gardez l'identifiant du sujet, tel que `targetingKey`, inchangé lors de la mise à jour de la préférence. Pour autoriser à nouveau l'expérimentation, supprimez l'attribut d'horodatage via l'API de mise à jour de contexte du SDK.

Pour les attributions précalculées, le service de livraison doit prendre en charge la politique sélectionnée. Le client doit obtenir les attributions pour le contexte mis à jour. Consultez le guide du SDK concernant le comportement en matière d'actualisation, de cache et d'erreur avant de choisir les valeurs par défaut de l'application.

## Configurer les SDK serveur {#configure-server-sdks}

Configurez le fournisseur avant l'initialisation. Fournissez ensuite les préférences du sujet dans le contexte de chaque évaluation. Utilisez un contexte local à la requête lorsque le SDK en prend un en charge. Ne remplacez pas un contexte global partagé pour des requêtes individuelles.

Dans les SDK serveur, ces paramètres de déploiement activent la prise en charge indépendamment :

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

Le premier paramètre active l'attribut de télémétrie booléen ; il ne supprime pas la télémétrie pour chaque sujet. Le second paramètre sélectionne la politique d'expérimentation. Les deux contrôles sont désactivés par défaut. Les options explicites du fournisseur prévalent lorsqu'elles sont disponibles.

Pour chaque sujet qui choisit de ne plus participer, fournissez le booléen `true` et l'horodatage stocké dans les attributs de contexte correspondants. Pour reprendre la télémétrie, fournissez le booléen `false` ou supprimez l'attribut de la couche de contexte à laquelle il appartient. Pour autoriser à nouveau l'expérimentation, supprimez l'horodatage de la couche de contexte à laquelle il appartient. L'omission d'un attribut lors d'une évaluation ne supprime pas une valeur héritée. N'envoyez ni `null` ni une chaîne vide comme valeur d'acceptation.

Une fois que le fournisseur a reçu une configuration valide, les modes d'expérimentation activés rejettent les horodatages mal formés avec une erreur de contexte invalide et renvoient la valeur par défaut de l'application. Le mode désactivé ignore l'attribut d'horodatage. Seuls les SDK prenant en charge le mode « expériences futures uniquement » acceptent `future_experiments_only`.

## Périmètre de ces contrôles {#scope-of-these-controls}

Ces contrôles ne remplacent pas le système de consentement de l'application. L'application est responsable de la collecte, du stockage et de la propagation des préférences à chaque client.

Les requêtes d'attribution et les expositions autorisées peuvent toujours contenir des données sur les sujets. Aucun des deux contrôles ne désactive les autres données de télémétrie de l'application ni les hooks définis par le client. Configurez séparément les autres intégrations SDK lorsque l'application nécessite des contrôles de collecte plus étendus.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/feature_flags/client/
[2]: /fr/feature_flags/client/javascript/#control-flag-evaluation-telemetry-and-experiment-participation
[3]: /fr/feature_flags/client/#telemetry-options-by-platform

[4]: /fr/feature_flags/client/ios/#control-flag-evaluation-telemetry-and-experiment-participation
[5]: /fr/feature_flags/client/android/#control-flag-evaluation-telemetry-and-experiment-participation

[6]: /fr/feature_flags/server/go/#control-flag-evaluation-telemetry-and-experiment-participation
[7]: /fr/feature_flags/server/java/#control-flag-evaluation-telemetry-and-experiment-participation
[8]: /fr/feature_flags/server/ruby/#control-flag-evaluation-telemetry-and-experiment-participation