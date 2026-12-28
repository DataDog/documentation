## Configurer le taux d'échantillonnage de session {% #configure-the-session-sample-rate %}

Le taux d'échantillonnage de session contrôle le pourcentage de sessions RUM envoyées à Datadog. Définissez `sessionSampleRate` sur un nombre entier compris entre 0 et 100 lors de l'initialisation du SDK. La valeur par défaut est 100, ce qui conserve toutes les sessions.

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "{% region-param key="roku_site" /%}",
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

Vous pouvez ajuster le taux d'échantillonnage de session, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé.

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM au moment de l'exécution n'est pas disponible pour le SDK Roku.

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
