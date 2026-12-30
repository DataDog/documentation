## Modificar eventos de RUM {% #modify-rum-events %}

Para modificar los atributos de un evento de RUM antes de que se envíe a Datadog, configure un asignador de eventos en `DdRumConfiguration` cuando habilite RUM. El SDK de .NET MAUI proporciona asignadores para eventos de error, acción y recurso. Cada asignador recibe el evento y se aplica tanto a los eventos rastreados automáticamente como a los manuales.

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

## Descartar eventos de RUM {% #drop-rum-events %}

Para descartar un evento por completo, devuelva `null` desde su asignador de eventos:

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

Puede descartar eventos de error, acción y recurso. El SDK de .NET MAUI no tiene un asignador para eventos de vista, por lo que los eventos de vista no se pueden modificar ni descartar.

## Atributos modificables {% #modifiable-attributes %}

| Tipo de evento | Asignador | Propiedades |
|---|---|---|
| Error | `ErrorEventMapper` | `Message`, `Source`, `Stacktrace`, `Context`, `TimestampMs` |
| Acción | `ActionEventMapper` | `Name` |
| Recurso | `ResourceEventMapper` | `Url` |
