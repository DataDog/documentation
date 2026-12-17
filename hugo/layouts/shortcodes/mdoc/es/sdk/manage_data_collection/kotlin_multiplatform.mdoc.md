Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** en [Instalar el SDK de Datadog](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform).

El SDK de Kotlin Multiplatform primero almacena los eventos. Solo carga estos eventos cuando se cumplen las condiciones de la [especificación de ingesta](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform).

### Borrar todos los datos {% #clear-all-data %}

Tiene la opción de eliminar todos los datos no enviados almacenados por el SDK con la API `clearAllData`.

```kotlin
Datadog.clearAllData()
```

### Detener la recopilación de datos {% #stop-data-collection %}

Puede utilizar la API `stopInstance` para evitar que la instancia del SDK siga recopilando y cargando datos.

```kotlin
Datadog.stopInstance()
```
