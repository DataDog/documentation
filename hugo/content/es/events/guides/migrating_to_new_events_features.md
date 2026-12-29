---
aliases:
- /es/service_management/events/guides/migrating_to_new_events_features/
further_reading:
- link: https://www.datadoghq.com/blog/datadog-events/
  tag: Blog
  text: Solucione problemas más rápido con los Eventos mejorados de Datadog
title: Migración a las nuevas funciones de Eventos
---
<div class="alert alert-danger">
El flujo de eventos heredado y los monitores de eventos de Datadog se retiran el <strong>30 de junio de 2022</strong>. Datadog está migrando a todos los clientes a una experiencia de eventos nueva y mejorada. Esta página contiene información importante sobre esta migración. Antes de la fecha de retiro, siga los pasos en esta página para asegurarse de que sus visualizaciones y monitores de eventos existentes sigan funcionando correctamente.</div>


## ¿Por qué cambiar las funciones de Eventos? {#why-change-events-features}

Lanzado hace más de 10 años, el flujo de eventos de Datadog es una de sus funciones más antiguas. La nueva experiencia de eventos incluye muchas funciones nuevas que le permiten obtener aún más valor de sus eventos. Estas incluyen análisis de eventos, la capacidad de generar métricas a partir de sus eventos, la capacidad de crear canalizaciones para posprocesar eventos y una sintaxis de consulta mucho más amigable e intuitiva que está mejor alineada con otros productos de Datadog, como Log Management y APM.

## ¿Cuál es el cronograma de migración? {#what-is-the-migration-timeline}

<strong>marzo de 2022</strong> - El nuevo Events Explorer y los análisis están disponibles. Datadog comienza a migrar los paneles y monitores de los clientes que no se administran mediante API.

<strong>5 de mayo de 2022</strong> - El flujo de eventos se retira a favor de Event Explorer.

<strong>19 de mayo de 2022</strong> - A partir de esta fecha, aunque Datadog continúa evaluando los monitores de eventos que no se han migrado, ya no se pueden editar. Los nuevos monitores de eventos deben usar la nueva sintaxis.

<strong>30 de junio de 2022</strong> - Datadog deja de evaluar los monitores de eventos que no se han migrado. Los monitores de eventos heredados dejan de funcionar.

## ¿Qué acción debo tomar? {#what-action-do-i-need-to-take}

Si <strong>no</strong> administra su panel o sus monitores mediante herramientas externas basadas en API (como Terraform o scripts), <strong>entonces no se requiere ninguna acción de su parte</strong>. Datadog migrará sus paneles y monitores antes del 30 de abril de 2022. Datadog dejará sus monitores antiguos en su lugar, pero estarán silenciados y Datadog dejará de evaluarlos a más tardar el 30 de junio de 2022.

<strong>Si utiliza Terraform u otros scripts basados en API</strong> para administrar todos o algunos de sus <strong>paneles</strong>, Datadog migrará las consultas en sus widgets de eventos y superposiciones a la nueva sintaxis, pero deberá actualizar sus scripts para mantenerlos sincronizados antes del 30 de junio de 2022.

<strong>Si utiliza Terraform u otros scripts basados en API</strong> para administrar todos o algunos de sus <strong>monitores</strong>, tiene hasta el 30 de junio de 2022 para actualizarlos. Después de esta fecha, Datadog creará nuevas versiones de cualquier monitor no migrado y silenciará los monitores existentes para garantizar que siga recibiendo alertas.

Datadog también puede ayudarle con la migración de sus monitores sugiriendo actualizaciones o aplicando las actualizaciones a sus monitores.

## ¿Qué hay de nuevo? {#whats-new}

### Events Explorer {#events-explorer}

Events Explorer muestra los eventos más recientes generados por su infraestructura y servicios o por alertas de monitoreo. Reemplaza a Events Stream y proporciona una sintaxis de consulta más amigable e intuitiva. Consulte [Events Explorer][1] para obtener más información.

### Event Analytics {#event-analytics}

{{< img src="events/events-analytics.png" alt="Vista de Events Analytics filtrada por 'source:cloudtrail'" >}}

Además de ver y buscar eventos en el Explorador, ahora puede graficar el número de eventos de una consulta determinada como series temporales, una lista principal o una tabla, y agruparlos. Consulte [Event Analytics][2] para obtener más información.

También puede [generar métricas][3] con una retención de 15 meses a partir de cualquier consulta de búsqueda de eventos para crear monitores y alertas basados en eventos históricos.

{{< img src="events/guides/usage/generate-metrics.png" alt="Imagen de métricas con la consulta de búsqueda de eventos." >}}


### Graficar eventos en paneles {#graph-events-in-dashboards}

{{< img src="events/graph-events.png" alt="Events Analytics">}}

Ahora puede graficar eventos de una consulta determinada en sus paneles como un gráfico de series temporales, un valor de consulta, una lista principal, una tabla y más.

Por ejemplo, consulte el panel [Monitor Notifications Overview][4], que analiza las tendencias de eventos de alerta de monitores para ayudarle a mejorar su configuración y reducir la fatiga por alertas.

### Nueva experiencia de monitores de eventos {#new-event-monitors-experience}

Los monitores de eventos se han adaptado para utilizar el mismo conjunto estandarizado de funciones que otros productos (Logs, RUM, APM) y cuentan con capacidades adicionales.

Cuando crea monitores de eventos, el nuevo campo de búsqueda de consultas utiliza autocompletado, en lugar de la consulta heredada de rellenar espacios en blanco.

{{< img src="events/guides/events-migration-monitor-new.png" alt="Nueva interfaz de usuario para la sintaxis de consulta de monitores" style="width:100%;" >}}

La nueva búsqueda de consultas le permite utilizar consultas complejas en los monitores de eventos con nuevas capacidades, como operadores booleanos o comodines.

### Pipelines {#pipelines}

Datadog analiza automáticamente los eventos con formato JSON. Cuando los eventos no tienen formato JSON, se analizan y enriquecen encadenándolos secuencialmente a través de una canalización de procesamiento. Los procesadores extraen información o atributos significativos de texto semiestructurado para reutilizarlos como facetas. Cada evento que pasa por las canalizaciones se prueba con cada filtro de canalización. Si coincide con un filtro, todos los procesadores se aplican secuencialmente antes de pasar al siguiente pipeline.

## Atributos reservados {#reserved-attributes}

Esta lista describe los atributos reservados ingeridos automáticamente con los eventos.

| Atributo | Descripción                                                                                                                                                                                                                                |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `host`    | El nombre del servidor de origen tal como se define en las métricas. Datadog recupera automáticamente las etiquetas de servidor correspondientes del servidor coincidente en Datadog y las aplica a sus eventos. El Agent establece este valor automáticamente.                          |
| `source`  | Esto corresponde al nombre de la integración o a la tecnología de la que se originó el evento. Cuando coincide con un nombre de integración, Datadog instala automáticamente los analizadores y facetas correspondientes. Por ejemplo: `nginx`, `postgresql` y más. |
| `status`  | Esto corresponde al nivel o la gravedad de un evento.      |
| `service` | El nombre de la aplicación o servicio que genera los eventos. |
| `message` | De forma predeterminada, Datadog ingiere el valor del atributo `message` como el cuerpo de la entrada del evento. |                     

## ¿Qué cambió? {#what-changed}

**Nota:** El proceso para enviar eventos sigue siendo el mismo. Puede seguir enviando eventos mediante la API, el Agent o la función de eventos por correo electrónico como antes.

### Las agregaciones de eventos ya no se realizan ni se muestran en la interfaz de usuario {#event-aggregations-are-no-longer-performed-or-displayed-in-the-ui}
Datadog ya no realiza automáticamente la agregación de eventos y ya no agrupa los eventos por el atributo `aggregation_key`. La interfaz de usuario ya no muestra la agregación de eventos.

### Los comentarios de eventos ya no son compatibles ni se muestran en la interfaz de usuario {#event-comments-are-no-longer-supported-or-displayed-in-the-ui}
Los comentarios creados mediante la API con el tipo de evento `user_update` se mostrarán como eventos normales.

### Reasignación de estado en consultas {#status-remapping-in-queries}
Algunos valores de estado han cambiado:

| Estado heredado | Nuevo estado |
|---------------|------------|
| success       | ok         |
| warning       | warn       |
| info          | info       |
| error         | error      |

### Reasignación de fuentes en consultas {#source-remapping-in-queries}
Muchos nombres de fuentes de eventos han cambiado. Consulte la lista completa de [nombres de fuentes][5] afectados.

### La ventana de evaluación del monitor está limitada a 48 horas. {#the-monitor-evaluation-window-is-limited-to-48-hours}
Sus monitores no se evalúan más allá de una ventana de 48 horas. Si necesita utilizar una ventana de evaluación más larga, puede [generar métricas personalizadas][3] a partir de eventos y utilizar un monitor de métricas, donde la ventana de evaluación puede ser de hasta un mes.

### Solo puede agrupar hasta 4 facetas. {#you-can-group-by-only-up-to-4-facets}
(Anteriormente: Grupos ilimitados) Los valores principales, los valores de mayor frecuencia de un grupo, están limitados según el número total de grupos. Por ejemplo, si un monitor se activa más veces que el límite de facetas, se ordena por grupo principal y muestra solo los N grupos principales. Por ejemplo, N = 30 hosts resultantes si se agrupa por dos facetas y una faceta es `host`.
  * Una faceta resulta en un límite de 1000 valores principales.
  * Dos facetas resultan en un límite de 30 valores principales por faceta (como máximo 900 grupos)
  * Tres facetas resultan en un límite de 10 valores principales por faceta (como máximo 1000 grupos)
  * Cuatro facetas resultan en un límite de 5 valores principales por grupo (como máximo 625 grupos)

## Ejemplos {#examples}

### Ejemplos de sintaxis de consulta de eventos antes y después {#event-query-syntax-examples-before-and-after}

Mostrar eventos de GitHub o Chef
: Sintaxis heredada</br>
`sources:github,chef`
: Nueva sintaxis </br>
`source:(github OR chef)`

Mostrar eventos etiquetados con `env-prod`
: Sintaxis heredada</br>
`tags:env-prod`
: Nueva sintaxis </br>
`tags:env-prod`

Mostrar eventos etiquetados con `#env-prod` o `#db`
: Sintaxis heredada</br>
`tags:env-prod,db`, `tags:env-prod OR db`
: Nueva sintaxis </br>
`tags:(env-prod OR db)`

Mostrar eventos etiquetados con `#security-group:sg-123` y `#role:common-node`
: Sintaxis heredada</br>
`tags:security-group:sg-123 AND role:common-node`
: Nueva sintaxis </br>
`tags:(security-group:sg-123 AND role:common-node)`

Use comodines para buscar prefijos y sufijos
: Sintaxis heredada</br>
No disponible
: Nueva sintaxis </br>
`*web` coincide con todos los mensajes de evento que terminan con `web`</br>
`source:amazon*` coincide con todos los eventos cuya fuente comienza con `amazon`

### Ejemplos de sintaxis de la API de monitores de eventos antes y después {#event-monitors-api-syntax-examples-before-and-after}

La [API de monitores de eventos][7] tiene una nueva sintaxis de consulta para monitores (consulte la sección "Event V2 Alert Query"), con los métodos de rollup Average y Cardinality y menos atributos obligatorios.

No hay eventos de Slack en las últimas 24 horas
: Sintaxis heredada </br>
`events('priority:all sources:slack').rollup('count').last('1d') < 1`
: Nueva sintaxis </br>
`events("source:slack").rollup("count").last("1d") < 1`

Instancia de EC2 marcada para mantenimiento
: Sintaxis heredada </br>
`events('priority:all "Upcoming AWS maintenance event"').by('name,host').rollup('count').last('2d') >= 1`
: Nueva sintaxis </br>
`events("Upcoming AWS maintenance event").rollup("count").by("name,host").last("2d") >= 1`

Zabbix o Prometheus ha activado una alerta para un servicio hoy
: Sintaxis heredada </br>
`events('tags:service priority:all status:error sources:prometheus sources:zabbix).rollup('count').last('1d') > 0`
: Nueva sintaxis </br>
`events("source:(prometheus OR zabbix) status:error tags:service").rollup("count").last("1d") > 0`

No se recibieron eventos en un centro de datos para el servicio `datadog-agent`
: Sintaxis heredada </br>
Los monitores de eventos heredados no admiten la agregación por cardinalidad.
: Nueva sintaxis </br>
`events("service:datadog-agent").rollup("cardinality", "datacenter").by("service").last("15m") < 1`

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /es/events/explorer
[2]: /es/events/explorer/analytics
[3]: /es/events/usage/#custom-metrics
[4]: https://app.datadoghq.com/dash/integration/30532/monitor-notifications-overview
[5]: /es/events/guides/new_events_sources/
[7]: /es/api/latest/monitors/#create-a-monitor