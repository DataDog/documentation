**Nota**: Esta función no está disponible para aplicaciones web de Flutter.

## Modificar eventos de RUM {% #modify-rum-events %}

Para modificar atributos de un evento de RUM antes de que se envíe a Datadog o para descartar un evento por completo, utilice la API de Event Mappers al configurar el SDK de RUM para Flutter:

```dart
final config = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        rumViewEventMapper: (event) => event,
        rumActionEventMapper: (event) => event,
        rumResourceEventMapper: (event) => event,
        rumErrorEventMapper: (event) => event,
        rumLongTaskEventMapper: (event) => event,
    ),
);
```

Cada función de mapeo tiene una firma de `(T) -> T?`, donde `T` es un tipo concreto de evento de RUM. Esto permite cambiar partes del evento antes de que se envíe, o descartar el evento por completo.

Por ejemplo, para ocultar información confidencial en el `url` de un recurso de RUM, implemente una función `redacted` personalizada y utilícela en `rumResourceEventMapper`:

```dart
    rumResourceEventMapper: (event) {
        event.resource.url = redacted(event.resource.url);
        return event;
    },
```

## Descartar eventos de RUM {% #drop-rum-events %}

Devolver `null` desde la función de mapeo de errores, recursos o acciones descarta el evento por completo; el evento no se envía a Datadog. Los eventos de vista no se pueden descartar: el valor devuelto por la función de mapeo de eventos de vista no debe ser `null`.

## Atributos modificables {% #modifiable-attributes %}

Dependiendo del tipo de evento, solo se pueden modificar algunas propiedades específicas:

| Tipo de evento       | Clave de atributo                     | Descripción                                 |
| ---------------- | ---------------------------------- | -------------------------------------------- |
| RumViewEvent     | `viewEvent.view.url`              | URL de la vista.                            |
|                  | `viewEvent.view.referrer`         | Referente de la vista.                       |
| RumActionEvent   | `actionEvent.action.target?.name` | Nombre de la acción.                         |
|                  | `actionEvent.view.referrer`       | Referente de la vista vinculada a esta acción. |
|                  | `actionEvent.view.url`            | URL de la vista vinculada a esta acción.      |
| RumErrorEvent    | `errorEvent.error.message`        | Mensaje de error.                              |
|                  | `errorEvent.error.stack`          | Stacktrace del error.                    |
|                  | `errorEvent.error.resource?.url`  | URL del recurso al que se refiere el error.    |
|                  | `errorEvent.view.referrer`        | Referente de la vista vinculada a esta acción. |
|                  | `errorEvent.view.url`             | URL de la vista vinculada a este error.       |
| RumResourceEvent | `resourceEvent.resource.url`      | URL del recurso.                        |
|                  | `resourceEvent.view.referrer`     | Referente de la vista vinculada a esta acción. |
|                  | `resourceEvent.view.url`          | URL de la vista vinculada a este recurso.    |
