## Modifier les événements RUM {% #modify-rum-events %}

Pour modifier les attributs d'un événement RUM avant qu'il ne soit envoyé à Datadog, définissez un mappeur d'événement sur `DdRumConfiguration` lorsque vous activez RUM. Le SDK .NET MAUI fournit des mappeurs pour les événements d'erreur, d'action et de ressource. Chaque mappeur reçoit l'événement et s'applique aux événements suivis automatiquement et manuellement.

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    ErrorEventMapper = errorEvent =>
    {
        // Attach extra context to every error
        errorEvent.Context["team"] = "mobile";

        // Modify the message
        errorEvent.Message = "[MyApp] " + errorEvent.Message;

        return errorEvent;
    },
    ActionEventMapper = action => action,
    ResourceEventMapper = resource => resource,
});
```

## Supprimer les événements RUM {% #drop-rum-events %}

Pour supprimer complètement un événement, renvoyez `null` depuis son mappeur d'événement :

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    ErrorEventMapper = errorEvent =>
        errorEvent.Message.Contains("ignore-this") ? null : errorEvent,
    ActionEventMapper = action =>
        action.Name.Contains("Debug") ? null : action,
    ResourceEventMapper = resource =>
        resource.Url.Contains("analytics") ? null : resource,
});
```

Vous pouvez supprimer les événements d'erreur, d'action et de ressource. Le SDK .NET MAUI ne dispose d'aucun mappeur pour les événements de vue ; les événements de vue ne peuvent donc pas être modifiés ou supprimés.

## Attributs modifiables {% #modifiable-attributes %}

| Type d'événement | Mappeur | Propriétés |
|---|---|---|
| Erreur | `ErrorEventMapper` | `Message`, `Source`, `Stacktrace`, `Context`, `TimestampMs` |
| Action | `ActionEventMapper` | `Name` |
| Ressource | `ResourceEventMapper` | `Url` |
