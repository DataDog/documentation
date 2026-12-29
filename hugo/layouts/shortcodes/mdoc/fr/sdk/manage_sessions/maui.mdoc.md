## Configurer le taux d'échantillonnage de session {% #configure-the-session-sample-rate %}

Le taux d'échantillonnage de session contrôle le pourcentage de sessions RUM envoyées à Datadog. Définissez `SessionSampleRate` sur une valeur comprise entre 0 et 100 lorsque vous activez RUM. La valeur par défaut est `100.0`, ce qui conserve toutes les sessions.

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    SessionSampleRate = 100.0,
})
```

Vous pouvez ajuster le taux d'échantillonnage de session, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé.

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM peut être utile pour le dépannage. Par exemple, vous pouvez joindre l'ID de session aux demandes d'assistance, aux e-mails ou aux rapports de bug afin que votre équipe d'assistance puisse retrouver ultérieurement la session utilisateur dans Datadog.

Pour accéder à l'ID de session RUM au moment de l'exécution, utilisez `DdRum.GetCurrentSessionId()` (nécessite le SDK .NET MAUI v0.2.0 ou une version ultérieure). Il renvoie `null` si aucune session n'est encore active :

```csharp
string? sessionId = DdRum.GetCurrentSessionId();
```

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
