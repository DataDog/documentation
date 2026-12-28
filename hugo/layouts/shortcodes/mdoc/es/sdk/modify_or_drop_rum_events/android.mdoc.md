## Modificar eventos de RUM {% #modify-rum-events %}

Para modificar atributos en sus eventos de RUM antes de que se procesen por lotes, proporcione una implementación de `EventMapper<T>` para cada tipo de evento al inicializar el SDK de RUM para Android:

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // ...
  .setErrorEventMapper(rumErrorEventMapper)
  .setActionEventMapper(rumActionEventMapper)
  .setResourceEventMapper(rumResourceEventMapper)
  .setViewEventMapper(rumViewEventMapper)
  .setLongTaskEventMapper(rumLongTaskEventMapper)
  .build();
```

{% /tab %}
{% /tabs %}

Cada mapper recibe el evento y lo devuelve con sus cambios aplicados. Para los atributos que puede cambiar, consulte [Atributos modificables](#modifiable-attributes).

## Descartar eventos de RUM {% #drop-rum-events %}

Para descartar un evento de acción, error, recurso o tarea larga, devuelva `null` en la implementación de `EventMapper<T>` correspondiente. El evento no se envía a Datadog.

**Nota**: Los eventos de vista no se pueden descartar. El mapper de eventos de vista debe devolver un evento que no sea nulo.

## Atributos modificables {% #modifiable-attributes %}

Al implementar la interfaz `EventMapper<T>`, solo los siguientes atributos son modificables para cada tipo de evento:

| Tipo de evento    | Clave de atributo        | Descripción                                      |
| ------------- | --------------------- | ------------------------------------------------ |
| ViewEvent     | `view.referrer`      | URL que enlazó a la vista inicial de la página. |
|               | `view.url`           | URL de la vista.                                 |
|               | `view.name`          | Nombre de la vista.                                |
| ActionEvent   |                       |                                                   |
|               | `action.target.name` | Nombre del destino.                                     |
|               | `view.referrer`      | URL que enlazó a la vista inicial de la página. |
|               | `view.url`           | URL de la vista.                                 |
|               | `view.name`          | Nombre de la vista.                                |
| ErrorEvent    |                       |                                                   |
|               | `error.message`      | Mensaje de error.                                   |
|               | `error.stack`        | Stacktrace del error.                         |
|               | `error.resource.url` | URL del recurso.                             |
|               | `view.referrer`      | URL que enlazó a la vista inicial de la página. |
|               | `view.url`           | URL de la vista.                                 |
|               | `view.name`          | Nombre de la vista.                                |
| ResourceEvent |                       |                                                   |
|               | `resource.url`       | URL del recurso.                             |
|               | `view.referrer`      | URL que enlazó a la vista inicial de la página. |
|               | `view.url`           | URL de la vista.                                 |
|               | `view.name`          | Nombre de la vista.                                |
| LongTaskEvent |                       |                                                   |
|               | `view.referrer`      | URL que enlazó a la vista inicial de la página. |
|               | `view.url`           | URL de la vista.                                 |
|               | `view.name`          | Nombre de la vista.                                |
