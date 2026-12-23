## Modificar eventos de RUM {% #modify-rum-events %}

Para modificar los atributos de un evento de RUM antes de que se envíe a Datadog o para descartar un evento por completo, utilice la API de Event Mappers al configurar el SDK de RUM para iOS:

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    viewEventMapper: { RUMViewEvent in
        return RUMViewEvent
    },
    resourceEventMapper: { RUMResourceEvent in
        return RUMResourceEvent
    },
    actionEventMapper: { RUMActionEvent in
        return RUMActionEvent
    },
    errorEventMapper: { RUMErrorEvent in
        return RUMErrorEvent
    },
    longTaskEventMapper: { RUMLongTaskEvent in
        return RUMLongTaskEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setViewEventMapper:^DDRUMViewEvent * _Nonnull(DDRUMViewEvent * _Nonnull RUMViewEvent) {
    return RUMViewEvent;
}];

[configuration setErrorEventMapper:^DDRUMErrorEvent * _Nullable(DDRUMErrorEvent * _Nonnull RUMErrorEvent) {
    return RUMErrorEvent;
}];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];

[configuration setActionEventMapper:^DDRUMActionEvent * _Nullable(DDRUMActionEvent * _Nonnull RUMActionEvent) {
    return RUMActionEvent;
}];

[configuration setLongTaskEventMapper:^DDRUMLongTaskEvent * _Nullable(DDRUMLongTaskEvent * _Nonnull RUMLongTaskEvent) {
    return RUMLongTaskEvent;
}];
```

{% /tab %}
{% /tabs %}

Cada mapper es un closure de Swift con una firma de `(T) -> T?`, donde `T` es un tipo concreto de evento de RUM. Esto permite cambiar partes del evento antes de que se envíe.

Por ejemplo, para ocultar información confidencial en el `url` de un recurso de RUM, implemente una función `redacted(_:) -> String` personalizada y utilícela en `resourceEventMapper`:

{% tabs %}
{% tab label="Swift" %}

```swift
let configuration = RUM.Configuration(
    applicationID: "<rum application id>",
    resourceEventMapper: { RUMResourceEvent in
        var RUMResourceEvent = RUMResourceEvent
        RUMResourceEvent.resource.url = redacted(RUMResourceEvent.resource.url)
        return RUMResourceEvent
    }
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];

[configuration setResourceEventMapper:^DDRUMResourceEvent * _Nullable(DDRUMResourceEvent * _Nonnull RUMResourceEvent) {
    return RUMResourceEvent;
}];
```

{% /tab %}
{% /tabs %}

## Descartar eventos de RUM {% #drop-rum-events %}

Si el mapper de errores, recursos, acciones o tareas largas devuelve `nil`, el evento se descarta por completo; no se envía a Datadog.

Los eventos de vista no se pueden descartar: el valor que devuelve el mapper de eventos de vista no debe ser `nil`. Para descartar vistas, personalice su implementación de `UIKitRUMViewsPredicate`. Para obtener más información, consulte [seguimiento automático de vistas](/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#automatically-track-views).

## Atributos modificables {% #modifiable-attributes %}

Dependiendo del tipo de evento, solo se pueden modificar algunas propiedades específicas:

| Tipo de evento       | Clave de atributo                        | Descripción                                      |
| ---------------- | ------------------------------------- | -------------------------------------------------- |
| RUMActionEvent   | `RUMActionEvent.action.target?.name` | Nombre de la acción.                              |
|                  | `RUMActionEvent.view.url`            | URL de la vista vinculada a esta acción.           |
| RUMErrorEvent    | `RUMErrorEvent.error.message`        | Mensaje de error.                                   |
|                  | `RUMErrorEvent.error.stack`          | Stacktrace del error.                         |
|                  | `RUMErrorEvent.error.resource?.url`  | URL del recurso al que se refiere el error.         |
|                  | `RUMErrorEvent.view.url`             | URL de la vista vinculada a este error.            |
| RUMResourceEvent | `RUMResourceEvent.resource.url`      | URL del recurso.                             |
|                  | `RUMResourceEvent.view.url`          | URL de la vista vinculada a este recurso.         |
| RUMViewEvent     | `RUMViewEvent.view.name`             | Nombre de la vista.                                |
|                  | `RUMViewEvent.view.url`              | URL de la vista.                                 |
|                  | `RUMViewEvent.view.referrer`         | URL que vinculaba a la vista inicial de la página. |
