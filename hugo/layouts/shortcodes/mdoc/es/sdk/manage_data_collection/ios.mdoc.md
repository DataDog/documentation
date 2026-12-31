El SDK de iOS primero almacena los eventos localmente y solo los carga cuando se cumplen las condiciones de las [especificaciones de ingesta](/real_user_monitoring/setup/install/?platform=ios).

Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del GDPR)** en [Instalar el SDK de Datadog](/real_user_monitoring/setup/install/?platform=ios).

### Borrar todos los datos {% #clear-all-data %}

Tiene la opción de eliminar todos los datos no enviados almacenados por el SDK con la API `Datadog.clearAllData()`.

```swift
import DatadogCore

Datadog.clearAllData()
```

### Detener la recopilación de datos {% #stop-data-collection %}

Puede usar la API `Datadog.stopInstance()` para evitar que una instancia del SDK siga recopilando y cargando datos. Pase un nombre de instancia para detener una instancia con nombre, u omítalo para detener la instancia predeterminada. En Objective-C, pase `nil` para detener la instancia predeterminada.

```swift
import DatadogCore

Datadog.stopInstance()
```

Llamar a este método deshabilita el SDK y todas las funciones activas, como RUM. Para reanudar la recopilación de datos, debe volver a inicializar el SDK. Puede usar esta API si desea cambiar las configuraciones de forma dinámica.
