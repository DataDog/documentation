## Recopilación automatizada de recursos {% #automated-resource-collection %}

De forma predeterminada, el SDK rastrea las solicitudes HTTP como recursos a través de un `DiagnosticListener`. Esto cubre cada solicitud `HttpClient`, incluidas las emitidas por bibliotecas de terceros.

Para deshabilitar el rastreo automático de recursos o para filtrar o modificar los recursos rastreados automáticamente, configure `DdRumConfiguration`:

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic resource tracking
    AutomaticResourceTracking = false,

    // Or filter or modify auto-tracked resources
    ResourceEventMapper = (resource) =>
    {
        if (resource.Url.Contains("analytics")) return null;  // drop
        return resource;
    },
});
```

## Recopilación manual de recursos {% #manual-resource-collection %}

Para rastrear un recurso personalizado, como una API de un proveedor externo, inícielo antes de la carga y deténgalo después. Proporcione una clave de recurso estable, el método HTTP y la URL al iniciar, y el código de estado, el tipo y el tamaño al detener.

```csharp
DdRum.StartResource("api-call-1", RumResourceMethod.Get, "https://api.example.com/users");
// ... fetch the resource ...
DdRum.StopResource("api-call-1", 200, RumResourceKind.Xhr, 2048);
```

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=maui
