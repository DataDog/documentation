## Seguimiento automático de las interacciones del usuario {% #automatically-track-user-interactions %}

{% alert level="info" %}
Si su aplicación utiliza Jetpack Compose, el seguimiento de acciones en la interfaz de usuario de Compose requiere la biblioteca específica de Compose y `enableComposeActionTracking()`. Consulte [Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose).
{% /alert %}

Para realizar un seguimiento automático de las interacciones del usuario (como toques, desplazamientos y deslizamientos) como acciones de RUM, llame a `trackUserInteractions()` cuando cree su configuración de RUM:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

Para agregar atributos personalizados a los eventos de acción de RUM según el widget con el que interactuó el usuario, pase una matriz de implementaciones de `ViewAttributesProvider` a `trackUserInteractions()`. Para desactivar el seguimiento automático de acciones, utilice `disableUserInteractionTracking()`. Para obtener la lista completa de métodos de configuración de RUM, consulte [Parámetros de inicialización][1].

## Seguimiento manual de acciones y envío de eventos personalizados {% #manually-track-actions-and-send-custom-events %}

Además de [realizar un seguimiento automático de las acciones](#automatically-track-user-interactions), también puede realizar un seguimiento de acciones de usuario personalizadas específicas (como toques, clics y desplazamientos) con `RumMonitor#addAction`. Para el seguimiento continuo de acciones (por ejemplo, el seguimiento de un usuario que se desplaza por una lista), utilice `RumMonitor#startAction` y `RumMonitor#stopAction`.

El tipo de acción debe ser uno de los siguientes: "custom", "click", "tap", "scroll", "swipe", "back".

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes);
}
```

{% /tab %}
{% /tabs %}

### Seguimiento de widgets {% #track-widgets %}

No se realiza un seguimiento automático de los widgets con el SDK. Para enviar manualmente interacciones de la interfaz de usuario desde sus widgets, realice llamadas a la Datadog API. [Vea un ejemplo][2].

Para los atributos recopilados, consulte [Datos recopilados][3].

[1]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[2]: https://github.com/DataDog/dd-sdk-android/tree/master/sample/kotlin/src/main/kotlin/com/datadog/android/sample/widget
[3]: /es/real_user_monitoring/setup/data_collected/?platform=android#action-attributes
