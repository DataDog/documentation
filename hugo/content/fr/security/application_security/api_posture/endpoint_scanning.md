---
description: Vérifiez si les endpoints d'API découverts sont accessibles publiquement
  et nécessitent une authentification.
title: Analyse des endpoints
---
L'analyse des endpoints sonde vos endpoints d'API depuis l'extérieur de votre environnement et enregistre leurs réponses HTTP, plutôt que de déduire leur comportement à partir du trafic observé. Les résultats enrichissent l'[API Inventory][2] avec des données vérifiées d'authentification et de visibilité.

L'analyse des endpoints envoie uniquement des requêtes `GET`. Elle n'appelle pas les endpoints `POST`, `PUT`, `PATCH` ou `DELETE` et ne modifie jamais les données sur vos endpoints.

<div class="alert alert-info">L'analyse des endpoints analyse uniquement les endpoints qu'AAP découvre à partir des traces APM.</div>

## Ce que l'analyse des endpoints vérifie {#what-endpoint-scanning-verifies}

Pour chaque endpoint analysé, Datadog enregistre :

- **Statut d'authentification** : si l'endpoint nécessite une authentification.
- **Visibilité publique** : si l'endpoint est accessible sans identifiants.
- **Statut de réponse HTTP** : le code de statut renvoyé par l'endpoint.
- **Horodatage de la dernière évaluation** : quand l'endpoint a été analysé pour la dernière fois.

Utilisez ces informations pour prioriser les endpoints exposés, confirmer si les API importantes imposent une authentification et examiner les résultats d'API avec des preuves plus solides sur le comportement de l'endpoint.

## Activer l'analyse des endpoints {#enable-endpoint-scanning}

L'analyse des endpoints est désactivée par défaut. Pour l'activer :

1. Dans les paramètres d'App and API Protection, accédez à [API Security Testing][3].
2. Activez {{< ui >}}Enable Endpoint Scanning{{< /ui >}}.

Après son activation, Datadog analyse les endpoints éligibles en arrière-plan, par lots. Les endpoints sont retestés environ tous les sept jours.

[1]: /fr/security/application_security/
[2]: /fr/security/application_security/api_posture/api_inventory/
[3]: https://app.datadoghq.com/security/configuration/asm/api-security-testing