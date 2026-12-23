Pour activer la collecte de données d'indicateur de fonctionnalité pour le Browser SDK :

1. Configurez la [surveillance RUM du navigateur][1]. Vous avez besoin de la version >= 4.25.0 du SDK RUM pour navigateur.

Par défaut, les données d'indicateur de fonctionnalité sont collectées lors d'événements de vue et d'erreur. Pour collecter des données d'indicateur de fonctionnalité sur d'autres types d'événements, définissez le paramètre d'initialisation `trackFeatureFlagsForEvents` sur une liste incluant `vital`, `action`, `long_task` ou `resource`.

[1]: /fr/real_user_monitoring/setup/install/?platform=browser
