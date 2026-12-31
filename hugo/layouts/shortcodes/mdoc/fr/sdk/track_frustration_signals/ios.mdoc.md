Le SDK iOS détecte les signaux de frustration à partir des actions suivies. Pour les collecter, activez le suivi des actions avec `uiKitActionsPredicate`, `swiftUIActionsPredicate` ou des actions manuelles, et gardez `trackFrustrations` activé (il est `true` par défaut). Sur macOS, activez le suivi des actions avec `macOSActionsPredicate` ou des actions manuelles.

## Appuis associés à une erreur {% #error-taps %}

Un utilisateur appuie sur un élément, et au moins une erreur se produit pendant la durée de l'action ou dans les 100 ms suivant la fin de l'action.

**Remarque**: Sur macOS, le SDK détecte plutôt les clics associés à une erreur: une `click`action  suivie d'une erreur, dans les mêmes conditions. Recherchez-les avec `action.frustration.type:error_click`. Les actions manuelles de type `tap` ne produisent pas de signaux de frustration sur macOS.

## Rechercher des signaux de frustration dans le RUM Explorer {% #search-for-frustration-signals-in-the-rum-explorer %}

Les signaux de frustration apparaissent dans le [RUM Explorer][1] en tant qu'attributs d'action. Effectuez des recherches dans vos données RUM pour repérer les tendances liées aux signaux de frustration et analyser les schémas de friction rencontrée par les utilisateurs.

Saisissez une facette dans la requête de recherche pour commencer. Les champs de recherche disponibles incluent :

Type de frustration
: Trouver les actions associées à un signal de frustration spécifique. Par exemple, pour voir toutes les actions associées à un appui avec erreur, ajoutez `action.frustration.type:error_tap` à la requête de recherche.

Nombre de signaux de frustration
: Trouver les sessions et les vues dans lesquelles un signal de frustration s'est produit. Par exemple, pour trouver des sessions ou des vues avec au moins un signal de frustration, ajoutez `@session.frustration.count:>=1` ou `@view.frustration.count:>=1` à la requête de recherche.

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
