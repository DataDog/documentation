## Configurer le taux d'échantillonnage de session {% #configure-the-session-sample-rate %}

Le taux d'échantillonnage de session contrôle le pourcentage de sessions RUM envoyées à Datadog. Réglez {% ui %}Session Sample Rate{% /ui %} sur une valeur comprise entre 0 et 100 dans la section Datadog des {% ui %}Project Settings{% /ui %} d'Unity. Une valeur de 100 conserve toutes les sessions.

Vous pouvez ajuster le taux d'échantillonnage de session, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé.

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM au moment de l'exécution n'est pas disponible pour le SDK Unity.

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
