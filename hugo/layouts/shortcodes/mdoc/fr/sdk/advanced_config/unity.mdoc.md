<!--
This partial contains advanced configuration instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK Unity Datadog pour RUM, suivez les [instructions de configuration dans l'application][1] ou consultez la [documentation de configuration RUM pour Unity][2].

## Options d'initialisation avancées {% #advanced-initialization-options %}

`Custom Endpoint`
: Optionnel  
**Type**: String  
**Par défaut**: `undefined`  
Envoyez des données vers un endpoint personnalisé au lieu de l'endpoint Datadog par défaut. Ceci est utile pour faire transiter les données par un serveur personnalisé.

`SDK Verbosity`
: Optionnel  
**Type** : Enum  
**Par défaut** : `Warn`  
Le niveau d'informations de débogage que le SDK Datadog doit générer. Des niveaux plus élevés génèrent plus d'informations. Cette option est utile pour obtenir des informations de débogage du SDK lorsque quelque chose ne fonctionne pas comme prévu, ou pour supprimer les entrées de débogage liées au SDK des logs de la console.

`Telemetry Sample Rate`
: Optionnel  
**Type** : Double  
**Par défaut** : `20`  
Le taux, en pourcentage, auquel Datadog envoie les données de télémétrie internes. Une valeur de 100 signifie que toutes les données de télémétrie sont échantillonnées et envoyées à Datadog.

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter un contexte personnalisé, des informations utilisateur et d'autres éléments à vos événements RUM, consultez [Enrichir les données RUM][3].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /fr/real_user_monitoring/setup/install/?platform=unity
[3]: /fr/real_user_monitoring/enrich_rum_data/
