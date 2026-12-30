---
aliases:
- /es/real_user_monitoring/operations_monitoring/
description: Haga un seguimiento de las operaciones técnicas críticas dentro de los
  recorridos orientados al usuario para identificar exactamente cuándo y por qué los
  usuarios no completan los flujos de trabajo clave.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentación
  text: Obtenga más información sobre RUM
- link: /real_user_monitoring/guide/best-practices-for-operations-setup/
  tag: Guía
  text: Mejores prácticas para configurar el seguimiento de operaciones
- link: /real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
  tag: Guía
  text: Mejores prácticas para crear SLO para operaciones críticas
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: Blog
  text: Monitoree el rendimiento de los pasos críticos en los recorridos del usuario
    con operaciones de RUM
- link: https://www.datadoghq.com/blog/rum-synthetic-slos-slis/
  tag: Blog
  text: Cree mejores SLO con RUM y SLI sintéticos
title: Monitoreo de operaciones críticas
---
## Descripción general {#overview}

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-overview-2.png" alt="Pestaña Operations en RUM > Performance Monitoring." style="width:100%;" >}}

El seguimiento de operaciones críticas monitorea los pasos clave en un [recorrido][9] que deben estar disponibles y ser rápidos para que los usuarios completen el recorrido. Cada paso es una operación. Un recorrido representa un área importante de su aplicación orientada al usuario, como el pago, el inicio de sesión o la búsqueda. Usted define operaciones para los pasos que importan en su aplicación. Una operación normalmente comienza con una acción del usuario y termina cuando se completa un evento técnico relacionado, como cuando se resuelve una llamada a la API.

Datadog genera automáticamente [métricas de operación][19] a partir de todo el tráfico de RUM ingerido, sin muestreo y sin costo adicional. Utilice [eventos de operación][21] en [filtros de retención][12] o investíguelos en sesiones de RUM retenidas.

Puede crear operaciones de las siguientes maneras:

- [Con las API del SDK de RUM][15]
- [Directamente en Datadog][16]
- [A través del servidor de Datadog MCP (Model Context Protocol)][17]
- [Programáticamente con la API de Datadog][18]

Para obtener recomendaciones sobre cómo definir e instrumentar operaciones, consulte [Mejores prácticas para configurar operaciones críticas][14].

Agrupar operaciones en recorridos conecta el rendimiento técnico con los resultados comerciales:

- Los equipos de ingeniería utilizan **operaciones** para hacer un seguimiento y minimizar las fallas técnicas que afectan los momentos clave en un recorrido.
- Los equipos de negocios utilizan **recorridos** para rastrear y mejorar la conversión de usuarios.

Por ejemplo, la experiencia de pago de una plataforma de comercio electrónico es un recorrido. Sus operaciones podrían incluir cargar el formulario de pago, guardar un método de pago y completar una compra. Monitorear el estado de estas operaciones le ayuda a identificar cuándo y por qué los usuarios no completan el recorrido de pago.

La tabla enumera ejemplos adicionales de recorridos y sus operaciones asociadas por industria.

| Industria       | Recorrido  | Operaciones                                                                                                               |
|----------------|----------|----------------------------------------------------------------------------------------------------------------------------------|
| Red social | Perfil  | Los usuarios pueden cargar su perfil <br> Los usuarios pueden subir una imagen <br> Los usuarios pueden actualizar su estado                                  |
| Comercio electrónico      | Pago | Los usuarios pueden ingresar los detalles de pago <br> Los usuarios pueden guardar su método de pago <br> Los usuarios pueden pagar                                      |
| Streaming      | Búsqueda   | Los usuarios pueden encontrar resultados para su búsqueda <br> Los usuarios pueden cargar la descripción de un título <br> Los usuarios pueden comenzar a ver el tráiler |
| CRM            | Cotización    | Los usuarios pueden iniciar una nueva cotización <br> Los usuarios pueden agregar partidas a la cotización <br> Los usuarios pueden enviar una cotización a los destinatarios                 |

## Requisitos previos {#prerequisites}

- [RUM without Limits][11] debe estar habilitado en su organización.
- Para crear operaciones con las API del SDK, descargue una versión compatible del Datadog RUM SDK con API del lado del cliente para definir operaciones:
  - [Browser (6.20.0)][1]
  - [Android (3.1.0)][2]
  - [iOS (3.1.0)][3]
  - [Electron (0.2.0)][25]
      - **Nota**: Llame a las API del SDK de Electron desde el proceso principal. En los procesos de renderizado, utilice las API de Browser SDK.
  - [Flutter (3.0.0)][7]
      - **Nota**: En Flutter Web, las operaciones se enrutan a través del Browser SDK, lo cual requiere que la `feature_operation_vital` función experimental esté habilitada.
  - [Kotlin Multiplatform (1.4.0)][4]
  - [React Native (3.0.0)][5]
  - [Roku (1.4.0)][6]

## Monitoree operaciones críticas con las métricas incluidas {#monitor-critical-operations-with-included-metrics}

Datadog genera automáticamente dos métricas listas para usar para cada operación sin costo adicional. Las métricas utilizan todo su tráfico ingerido y sin muestrear, y están disponibles para todos los clientes de [RUM without Limits][11] que definan al menos una operación:

- `rum.measure.operation` cuenta el volumen de operaciones reportadas a Datadog.
- `rum.measure.operation.duration` mide el tiempo transcurrido entre el inicio y el final de las operaciones reportadas a Datadog.

Datadog retiene ambas métricas durante 15 meses. Las métricas incluyen estas dimensiones:

- `operation.name`, definido en el lado del cliente
- `operation.status`, ya sea `success` o `failure`
- `operation.failure_reason`, ya sea `error`, `abandoned`, `other` o `timeout` (operaciones que no se detuvieron antes de que expire la sesión)

Utilice estas métricas para crear [monitores de métricas][22] y Service Level Objectives (SLO) de disponibilidad o latencia para las operaciones. Para obtener consultas, umbrales y ejemplos recomendados, consulte [Mejores prácticas para crear SLO para operaciones críticas][23].

Para ver las métricas de operación, navegue a {{< ui >}}RUM{{< /ui >}} > {{< ui >}}Performance Monitoring{{< /ui >}} > {{< ui >}}Operations{{< /ui >}}. El catálogo de operaciones agrupa todas las operaciones con el mismo nombre.

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-catalog-2.png" alt="Catálogo de operaciones críticas que muestra el volumen de operaciones, la tasa de finalización y la tasa de fallos." style="width:100%;" >}}

## Utilice eventos de operación para la investigación y la retención {#use-operation-events-for-investigation-and-retention}

Cada operación genera un evento de RUM dentro de su sesión de RUM asociada. Un evento de operación puede abarcar múltiples vistas de RUM.

Consulte los eventos de operación de las sesiones retenidas en el [RUM Session Explorer][20] para investigar el rendimiento y los fallos de las operaciones. Junto con los atributos estándar de eventos de RUM, como país, navegador y servicio, los eventos de operación incluyen estos atributos específicos de la operación:

- `@operation.name`
- `@operation.status`
- `@operation.failure_reason`
- `@operation.duration`
- `@operation.start_view.name`
- `@operation.end_view.name`

Utilice los mismos atributos en [filtros de retención][12] para retener sesiones según la actividad de la operación. Por ejemplo, retenga sesiones que contengan una operación fallida o una operación cuya duración exceda un umbral.

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-retention-filter.png" alt="Filtro de retención de RUM configurado con atributos de eventos de operación." style="width:80%;" >}}

## Crear operaciones con las API del SDK {#create-operations-with-the-sdk-apis}

Utilice las API del SDK para definir sus operaciones.

### Iniciar una operación {#start-an-operation}

Toda operación debe iniciarse llamando a `startOperation` (algunos SDK pueden usar el nombre heredado de esta API - `startFeatureOperation`).

{{< tabs >}}
{{% tab "Navegador" %}}

```javascript
DD_RUM.init({
...,
enableExperimentalFeatures: ["feature_operation_vital"], // you need to have this flag turned on for the API to work
})

startFeatureOperation: (
name: string,
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().startOperation(
	name: String,
	operationKey: String?,
	options: OperationOptions,
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().startOperation(
	name: String,
	operationKey: String?,
	attributes: [AttributeKey: AttributeValue]?,
	options: OperationOptions?
)
```
{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { startOperation } from '@datadog/electron-sdk';

startOperation(
	name: string,
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```
{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.startFeatureOperation(
	name: string,
	operationKey?: string,
	attributes?: Record<string, any>
)

```
{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.startFeatureOperation(
    String name, {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Para usar operaciones en Flutter Web, habilite la función experimental `feature_operation_vital` en el Browser SDK.
{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.startOperation(
    name as string,
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">El nombre de la operación solo puede contener letras, dígitos o los caracteres <code>- _ . @ $</code>, y no puede contener espacios en blanco.</div>

### Detener una operación con éxito {#stop-an-operation-with-success}

Toda operación iniciada debe tener una detención. Use `succeedOperation` para detener una operación con un resultado exitoso (algunos SDK pueden usar el nombre heredado de esta API - `succeedFeatureOperation`).

{{< tabs >}}
{{% tab "Navegador" %}}

```javascript
succeedFeatureOperation: (
name: string,
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().succeedOperation(
	name: String,
	operationKey: String?,
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().succeedOperation(
	name: String,
	operationKey: String?,
	attributes: [AttributeKey: AttributeValue]?
)
```

{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { succeedOperation } from '@datadog/electron-sdk';

succeedOperation(
	name: string,
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```

{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.succeedFeatureOperation(
	name: string,
	operationKey?: string,
	attributes?: Record<string, any>
)
```

{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.succeedFeatureOperation(
    String name, {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Para usar operaciones en Flutter Web, habilite la función experimental `feature_operation_vital` en el Browser SDK.

{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.succeedOperation(
    name as string,
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-warning">El <code>operationKey</code> debe ser el mismo en el evento de inicio y fin de la operación.</div>

### Detener una operación con error {#stop-an-operation-with-failure}

Toda operación iniciada debe tener una detención. Use `failOperation` para detener una operación con un resultado de error (algunos SDK pueden usar el nombre heredado de esta API - `failFeatureOperation`).

{{< tabs >}}
{{% tab "Navegador" %}}

```javascript
DD_RUM.init({
...,
enableExperimentalFeatures: ["feature_operation_vital"], // this flag needs to be enabled for the API to work
})

failFeatureOperation: (
name: string, 
failureReason: FailureReason, //'error' | 'abandoned' | 'other'
options?: {
 operationKey?: string,
 context?: Context,
 description?: string,
}) => void
```

{{% /tab %}}

{{% tab "Android" %}}

```kotlin
GlobalRumMonitor.get().failOperation(
	name: String,
	operationKey: String?,
	failureReason: FailureReason,	// ERROR, ABANDONED, OTHER
	attributes: Map<String, Any?>
)
```

{{% /tab %}}

{{% tab "iOS" %}}

```swift
RUMMonitor.shared().failOperation(
	name: String,
	operationKey: String?,
    reason: RUMFeatureOperationFailureReason,  // .error, .abandoned, .other
	attributes: [AttributeKey: AttributeValue]
)
```
{{% /tab %}}

{{% tab "Electron" %}}

```javascript
import { failOperation } from '@datadog/electron-sdk';

failOperation(
	name: string,
	failureReason: FailureReason, // 'error' | 'abandoned' | 'other'
	options?: {
		operationKey?: string,
		context?: Context,
		description?: string,
	}
)
```
{{% /tab %}}

{{% tab "Roku" %}}

```brightscript
m.global.datadogRumAgent@.failOperation(
    name as string,
    failureReason as string,           ' "error", "abandoned", or "other"
    operationKey = invalid as dynamic, ' optional: string or invalid for unkeyed operations
    context = {} as object             ' optional: AssocArray of custom attributes
)
```
{{% /tab %}}

{{% tab "React Native" %}}

```javascript
DdRum.failFeatureOperation(
	name: string,
	operationKey?: string,
	reason: FeatureOperationFailure, // 'ERROR' | 'ABANDONED' | 'OTHER'
	attributes: Record<string, any>
)

```
{{% /tab %}}

{{% tab "Flutter" %}}

```dart
DatadogSdk.instance.rum?.failFeatureOperation(
    String name,
    RumFeatureOperationFailureReason failureReason, // .error, .abandoned, .other
    {
    String? operationKey,
    Map<String, Object?> attributes = const {},
  }
)
```
Para usar operaciones en Flutter Web, habilite la función experimental `feature_operation_vital` en el Browser SDK.

{{% /tab %}}

{{< /tabs >}}

### Paralelización {#parallelization}
Es posible que tenga casos en los que los usuarios inicien varias operaciones de recorrido en paralelo. Para rastrearlos individualmente, utilice el `operationKey` definido al llamar a `startOperation`. Debe reutilizar el mismo `operationKey` más adelante en otras API, por ejemplo, al llamar a `succeedOperation`.

<div class="alert alert-warning">Las operaciones que se han iniciado pero no se han detenido explícitamente se terminan automáticamente cuando expira la sesión RUM. Esas se marcan como fallidas, con <code>@operation.failure_reason:timeout</code>. <br><br> Si se llamó a una API de detención de operación que no se inició en primer lugar, el evento de detención emitido por el SDK se descarta durante la ingesta.</div>

## Crear operaciones desde Datadog {#create-operations-from-datadog}

Puede crear una operación desde el catálogo de operaciones o desde el informe de detalles de un recorrido:

- **Catálogo de operaciones**: Navegue a {{< ui >}}RUM{{< /ui >}} > {{< ui >}}Operations{{< /ui >}}, luego haga clic en {{< ui >}}New Operation{{< /ui >}}
- **Journey Monitoring**: Navegue a {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Journey Monitoring{{< /ui >}}, seleccione un recorrido, navegue a su {{< ui >}}Details Report{{< /ui >}}, luego haga clic en {{< ui >}}New Operation{{< /ui >}}

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-web-ui.png" alt="Página para crear operaciones desde la interfaz de usuario de Datadog" style="width:100%;" >}}

<div class="alert alert-warning">Cada aplicación RUM admite hasta 1000 operaciones creadas desde Datadog a través de la interfaz de usuario o la API. No existe un límite a nivel de organización para las operaciones creadas directamente en Datadog.</div>

### Paso 1: Ingrese los detalles de la operación y seleccione la categoría de la operación {#step-1-enter-operation-details-and-select-the-operation-category}

Seleccione la aplicación RUM de la operación e ingrese un nombre para mostrar. Opcionalmente, puede agregar una descripción a la operación.

Seleccione la **categoría** de la operación para determinar los tipos de eventos RUM compatibles con las condiciones de inicio, éxito y falla. 

| Categoría de operación       | Resumen  | Tipos de eventos compatibles                                                                                                            |
|----------------------------------|----------|----------------------------------------------------------------------------------------------------------------------|
| Carga de componentes | Mida cuánto tiempo tarda en completarse una acción iniciada por el usuario  | Inicio: Acción <br> Éxito: Recurso o acción personalizada <br> Falla: Recurso, error o acción personalizada |
| Envío de formulario | Mida cuánto tiempo tarda en completarse un envío de formulario o una mutación | Inicio: Acción <br> Éxito: Recurso, visualización o acción personalizada <br> Falla: Recurso, error o acción personalizada |
| Carga de página o pantalla | Mida cuánto tiempo tarda una página o pantalla en cargar y mostrar datos | Inicio: Visualización <br> Éxito: Recurso, visualización o acción personalizada <br> Error: Recurso, error o acción personalizada |
| Navegación de página o pantalla | Mida cuánto tiempo tarda en completarse una navegación de una página o pantalla a otra | Inicio: Acción o visualización <br> Éxito: Recurso, visualización o acción personalizada <br> Error: Recurso, error o acción personalizada |
| Personalizada | Defina una operación personalizada con cualquier combinación de tipos de eventos | Inicio: Acción o visualización <br> Éxito: Recurso, visualización o acción personalizada <br> Error: Recurso, error o acción personalizada |

### Paso 2: Defina el evento de inicio {#step-2-define-the-start-event}

Cada operación debe tener un evento RUM de inicio. Las operaciones pueden comenzar con un evento de acción o de visualización, según la categoría de operación seleccionada.

### Paso 3: Defina las condiciones de éxito {#step-3-define-the-success-conditions}

Cada operación debe tener una condición para finalizar en un éxito. Las operaciones pueden finalizar en éxito con un evento de recurso, visualización o acción personalizada, según la categoría de operación seleccionada.

### Paso 4: Defina las condiciones de error {#step-4-define-the-failure-conditions}

Cada operación debe tener una condición para finalizar en un error:
- **Error** los errores pueden finalizar como un recurso, error o acción personalizada.
- **Abandono** los errores se pueden activar en caso de que el usuario navegue fuera de la visualización inicial antes de que finalice la operación.

<div class="alert alert-danger">Espere hasta 15 minutos para que las métricas aparezcan en el catálogo de operaciones después de crear una operación en Datadog a través de la interfaz de usuario o la Datadog API.</div>

## Cree operaciones con Datadog MCP {#create-operations-with-the-datadog-mcp}

Las operaciones también se pueden crear a través de [Datadog MCP][13].

## Cree operaciones con la Datadog API {#create-operations-with-the-datadog-api}

Las operaciones también se pueden crear a través de la [Datadog API][10].

## Edite operaciones {#edit-operations}

En el catálogo de operaciones, haga clic en el icono del lápiz para editar una operación. Puede editar la descripción de cualquier operación, independientemente de cómo se haya creado. Las operaciones creadas a través de la interfaz de usuario o la API se pueden editar por completo (no solo la descripción).

## Vincule las operaciones a los recorridos {#link-operations-to-journeys}

Un vínculo marca una operación como parte de la ruta crítica de uno o más recorridos. Los vínculos distinguen las operaciones que respaldan un recorrido de las operaciones no relacionadas que se ejecutan al mismo tiempo.

Vincular una operación a un recorrido tiene estos efectos:

- Si la operación no tiene SLO, Datadog crea un SLO de disponibilidad con un objetivo del 99 % como línea base. Para obtener orientación sobre cómo personalizar los SLO de las operaciones, consulte [Mejores prácticas para crear SLO para operaciones críticas][23].
- El [estado de salud del recorrido en Journey Monitoring][9] refleja si algún SLO de la operación vinculada tiene una tasa de consumo crítica.

### Administre los vínculos de recorridos {#manage-journey-links}

Administre los vínculos con uno de estos métodos:

- En Datadog, desde el informe de detalles de la operación o el [informe de detalles][24] de un recorrido
- Con la [API de operaciones de RUM][10]

{{< img src="/real_user_monitoring/operations_monitoring/operations-monitoring-journey-link-side-panel.png" alt="Panel lateral en el informe de detalles de Operaciones críticas para administrar los vínculos de recorridos." style="width:100%;" >}}

Puede desvincular una operación de un recorrido en cualquier momento. La operación conserva sus SLO después de desvincularla.

## Investigue las causas raíz con Bits AI {#investigate-root-causes-with-bits-ai}

Cuando abre una operación, RUM muestra tarjetas de recomendación clasificadas por gravedad, una para cada tipo de problema que afecta a la operación: errores, abandono, tiempos de espera, bloqueos o lentitud. Haga clic en **Investigate** en una tarjeta para iniciar una Bits Investigation que analiza el problema hasta el código. Para obtener más información, consulte [Optimizar el rendimiento con Bits AI][8].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/browser-sdk/releases/tag/v6.20.0
[2]: https://github.com/DataDog/dd-sdk-android/releases/tag/3.1.0
[3]: https://github.com/DataDog/dd-sdk-ios/releases/tag/3.1.0
[4]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/releases/tag/1.4.0
[5]: https://github.com/DataDog/dd-sdk-reactnative/releases/tag/3.0.0
[6]: https://github.com/DataDog/dd-sdk-roku/releases/tag/1.4.0
[7]: https://github.com/DataDog/dd-sdk-flutter/releases/tag/datadog_flutter_plugin%2Fv3.0.0
[8]: /es/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/#operations-monitoring
[9]: /es/journey_monitoring/
[10]: /es/api/latest/rum-operations/
[11]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[12]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[13]: /es/mcp_server/tools/#rum
[14]: /es/real_user_monitoring/guide/best-practices-for-operations-setup/
[15]: #create-operations-with-the-sdk-apis
[16]: #create-operations-from-datadog
[17]: #create-operations-with-the-datadog-mcp
[18]: #create-operations-with-the-datadog-api
[19]: #monitor-critical-operations-with-included-metrics
[20]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[21]: #use-operation-events-for-investigation-and-retention
[22]: /es/monitors/types/metric/
[23]: /es/real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
[24]: /es/journey_monitoring/details_report/
[25]: https://github.com/DataDog/electron-sdk/releases/tag/v0.2.0