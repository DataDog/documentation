## Recopilación automática de recursos {% #automated-resource-collection %}

Para rastrear automáticamente las solicitudes de red como recursos RUM, establezca `trackResources` en `true` en su configuración de RUM:

```javascript
rumConfiguration: {
    applicationId: '<DATADOG_APPLICATION_ID>',
    trackResources: true,
    firstPartyHosts: [
        { match: 'example.com', propagatorTypes: [PropagatorType.DATADOG, PropagatorType.TRACECONTEXT] }
    ]
}
```

Esto rastrea automáticamente las solicitudes de [XMLHttpRequest][1] y Fetch como recursos. Use `firstPartyHosts` para habilitar el rastreo distribuido para las solicitudes realizadas a esos hosts.

## Recopilación manual de recursos {% #manual-resource-collection %}

Para rastrear un recurso personalizado, inícielo antes de que se cargue y deténgalo después:

```javascript
DdRum.startResource('<RESOURCE_KEY>', 'GET', url, {}, Date.now());
// ... perform the request ...
DdRum.stopResource('<RESOURCE_KEY>', 200, 'xhr', undefined, {}, Date.now());
```

## Tiempos de los recursos {% #resource-timings %}

El rastreo de recursos proporciona los siguientes tiempos:

-   `First Byte`: el tiempo entre la solicitud programada y el primer byte de la respuesta. Esto incluye el tiempo de preparación de la solicitud a nivel nativo, la latencia de red y el tiempo que le tomó al servidor preparar la respuesta.
-   `Download`: el tiempo que tomó recibir una respuesta.

Para conocer los atributos recopilados para los recursos, consulte [Datos recopilados][2].

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /es/real_user_monitoring/setup/data_collected/?platform=react_native
