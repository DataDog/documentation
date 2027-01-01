{% alert level="info" %}
Le suivi des événements en arrière-plan peut entraîner des sessions supplémentaires, ce qui peut avoir une incidence sur la facturation. Pour toute question, [contactez l'assistance Datadog][1].
{% /alert %}

Vous pouvez suivre des événements tels que les plantages et les requêtes réseau lorsque votre application est en arrière-plan (par exemple, lorsqu'aucune vue active n'est disponible). Le suivi des événements en arrière-plan permet également de signaler les plantages qui surviennent avant qu'une vue ne soit visible ou après que l'utilisateur a placé l'application en arrière-plan.

Pour suivre les événements en arrière-plan, définissez `TrackBackgroundEvents` sur `true` lorsque vous activez RUM :

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    TrackBackgroundEvents = true,
})
```

[1]: /fr/help/
