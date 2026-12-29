## Recopilación automatizada de recursos {% #automated-resource-collection %}

El SDK de C++ no instrumenta un cliente HTTP automáticamente. Realice el seguimiento de los recursos manualmente como se describe en la siguiente sección.

## Recopilación manual de recursos {% #manual-resource-collection %}

Realice el seguimiento de los recursos iniciándolos antes de la operación de red y deteniéndolos después. Cada recurso se identifica mediante una cadena `key` que debe ser única entre todos los recursos activos simultáneamente; así es como `StopResource` y `StopResourceWithError` identifican qué solicitud se ha completado.

{% tabs %}
{% tab label="C++" %}

```cpp
// Record the start of an HTTP request
rum->StartResource("req-profile", datadog::RumResourceMethod::Get,
                   "https://api.example.com/profile");

// When the response arrives, record completion
rum->StopResource("req-profile", /*status_code=*/200, /*size=*/response_body_size,
                  datadog::RumResourceType::Native);

// If the request fails (no valid response received):
// rum->StopResourceWithError("req-profile", "Connection timeout",
//                            "NetworkError", /*stack=*/"", /*is_network=*/true);
```

{% /tab %}
{% tab label="C" %}

```c
/* Record the start of an HTTP request */
dd_rum_start_resource(rum, "req-profile", DD_RUM_RESOURCE_METHOD_GET,
                      "https://api.example.com/profile", NULL);

/* When the response arrives, record completion */
dd_rum_stop_resource(rum, "req-profile", 200, response_body_size,
                     DD_RUM_RESOURCE_TYPE_NATIVE, NULL);

/* If the request fails (no valid response received):
dd_rum_stop_resource_with_error(rum, "req-profile", "Connection timeout",
                                "NetworkError", "", true, 0, NULL); */
```

{% /tab %}
{% /tabs %}

Use `StopResourceWithError` en lugar de `StopResource` cuando la solicitud falle debido a un error de red o cuando el procesamiento de la respuesta produzca un error.

Para los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=cpp#resource
