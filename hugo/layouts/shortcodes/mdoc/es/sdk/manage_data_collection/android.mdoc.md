Para configurar el consentimiento de seguimiento, consulte el paso **Configurar el consentimiento de seguimiento (cumplimiento del RGPD)** en [Instalar el SDK de Datadog](/real_user_monitoring/setup/install/?platform=android).

El SDK de Android primero almacena los eventos y solo los carga cuando se cumplen las condiciones de las [especificaciones de ingesta](/real_user_monitoring/setup/install/?platform=android).

### Borrar todos los datos {% #clear-all-data %}

Para eliminar todos los datos no enviados almacenados por el SDK, llame a `Datadog.clearAllData()`:

```kotlin
Datadog.clearAllData()
```

### Detener la recopilación de datos {% #stop-data-collection %}

Para evitar que una instancia del SDK siga recopilando y cargando datos, llame a `Datadog.stopInstance()`. Pase un nombre de instancia para detener una instancia con nombre, u omítalo para detener la instancia predeterminada:

```kotlin
Datadog.stopInstance()
```

### Controlar la acumulación de eventos {% #control-event-buildup %}

Muchas operaciones, como el procesamiento de datos y la E/S de eventos, se ponen en cola en subprocesos en segundo plano para manejar casos extremos en los que la cola ha crecido tanto que podrían producirse retrasos en el procesamiento, un uso elevado de memoria o errores de aplicación sin respuesta (ANR).

Puede controlar la acumulación de eventos en el SDK con la API `setBackpressureStrategy`. Esta API ignora las nuevas tareas si una cola alcanza los 1024 elementos.

```kotlin
fun setBackpressureStrategy(backpressureStrategy: BackPressureStrategy): Builder {
    coreConfig = coreConfig.copy(backpressureStrategy = backpressureStrategy)
    return this
}
```

Consulte un [ejemplo de esta API](https://github.com/DataDog/dd-sdk-android/blob/eaa15cd344d1723fafaf179fcebf800d6030c6bb/sample/kotlin/src/main/kotlin/com/datadog/android/sample/SampleApplication.kt#L279) en uso.
