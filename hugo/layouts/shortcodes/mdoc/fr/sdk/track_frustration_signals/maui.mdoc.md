Le SDK RUM mobile détecte automatiquement les signaux de frustration sans nécessiter de configuration supplémentaire.

## Appuis générant des erreurs {% #error-taps %}

Un utilisateur appuie sur un élément et au moins une erreur se produit pendant la durée de l'action ou dans les 100 ms suivant la fin de l'action.

## Rechercher des signaux de frustration dans le RUM Explorer {% #search-for-frustration-signals-in-the-rum-explorer %}

Les signaux de frustration apparaissent dans le [RUM Explorer][1] en tant qu'attributs d'action. Parcourez vos données RUM pour faire ressortir les tendances relatives aux signaux de frustration et analyser les schémas de friction rencontrés par les utilisateurs.

Saisissez une facette dans la requête de recherche pour commencer. Les champs de recherche disponibles incluent :

Type de frustration
: Trouver des actions avec un signal de frustration spécifique. Par exemple, pour voir toutes les actions avec un appui générant une erreur, ajoutez `action.frustration.type:error_tap` à la requête de recherche.

Nombre de signaux de frustration
: Trouvez les sessions et les vues où un signal de frustration s'est produit. Par exemple, pour trouver des sessions ou des vues avec au moins un signal de frustration, ajoutez `@session.frustration.count:>=1` ou `@view.frustration.count:>=1` à la requête de recherche.

[1]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/
