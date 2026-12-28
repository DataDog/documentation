## Recopilación automatizada de recursos {% #automated-resource-collection %}

Utilice `DatadogTrackedWebRequest` como reemplazo directo de `UnityWebRequest` para rastrear automáticamente las llamadas HTTP como recursos:

```csharp
var request = DatadogTrackedWebRequest.Get("https://api.example.com/users");
yield return request.SendWebRequest();
```

`DatadogTrackedWebRequest` también habilita el [rastreo distribuido de Datadog][1]. Para habilitar el rastreo distribuido, configure {% ui %}First Party Hosts{% /ui %} con un dominio que admita el rastreo distribuido en la sección de Datadog de {% ui %}Project Settings{% /ui %}. También puede modificar la tasa de muestreo del rastreo distribuido con la opción {% ui %}Trace Sample Rate{% /ui %}.

{% ui %}First Party Hosts{% /ui %} no admite comodines, pero coincide con cualquier subdominio de un dominio determinado. Por ejemplo, `api.example.com` coincide con `staging.api.example.com` y `prod.api.example.com`, pero no con `news.example.com`.

## Recopilación manual de recursos {% #manual-resource-collection %}

Para rastrear un recurso personalizado, como una API de un proveedor externo, inicie el seguimiento antes de la carga y deténgalo después:

```csharp
DatadogSdk.Instance.Rum.StartResource(
    "resource-key",
    RumHttpMethod.Get,
    url
);

// Later, when the response arrives
DatadogSdk.Instance.Rum.StopResource(
    "resource-key",
    200,
    RumResourceType.Image
);
```

Si la solicitud falla, utilice `StopResourceWithError` o `StopResourceWithErrorInfo` en su lugar. La cadena `resourceKey` debe ser única entre los recursos activos simultáneamente para que el SDK pueda hacer coincidir el inicio de un recurso con su finalización.

Para conocer los atributos recopilados, consulte [Datos recopilados][2].

[1]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=unity
[2]: /es/real_user_monitoring/setup/data_collected/?platform=unity
