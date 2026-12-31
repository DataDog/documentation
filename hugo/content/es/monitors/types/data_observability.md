---
description: Supervise la frescura, el recuento de filas, las métricas a nivel de
  columna y las consultas SQL personalizadas en sus almacenes de datos, así como los
  trabajos de datos fallidos o de larga duración.
further_reading:
- link: /data_observability/
  tag: Documentación
  text: Descripción general de Data Observability
- link: /data_observability/quality_monitoring/
  tag: Documentación
  text: Quality Monitoring
- link: /data_observability/jobs_monitoring/
  tag: Documentación
  text: Jobs Monitoring
- link: /monitors/notify/
  tag: Documentación
  text: Configure las notificaciones de seguimiento
- link: /monitors/downtimes/
  tag: Documentación
  text: Programe un tiempo de inactividad para silenciar un seguimiento
- link: /monitors/status/
  tag: Documentación
  text: Consulte el estado de su seguimiento
title: Seguimiento de Data Observability
---
## Descripción general {#overview}

Los seguimientos de [Data Observability][1] utilizan detección de anomalías que aprende de la estacionalidad, las tendencias y los comentarios de los usuarios para detectar datos retrasados, cargas incompletas y cambios de valor inesperados antes de que afecten a los paneles, las aplicaciones de IA o las decisiones comerciales posteriores. Combinados con el linaje de datos y código de extremo a extremo, estos seguimientos ayudan a los equipos a detectar problemas de manera temprana, evaluar el impacto posterior y dirigir el problema al propietario correcto.

Data Observability también incluye [monitores de trabajos](#job-monitors), que alertan cuando los trabajos de datos, como los DAG de Airflow, los trabajos de Databricks o los modelos de dbt, fallan o se ejecutan durante más tiempo de lo esperado.

Los monitores de calidad de datos admiten los siguientes tipos de métricas:

**Tipos de métricas a nivel de tabla:**
| Tipo de métrica | Descripción |
|---|---|
| Frescura | Realiza un seguimiento del tiempo transcurrido desde la última actualización de una tabla. |
| Recuento de filas | Realiza un seguimiento del número de filas en una tabla o vista. |
| Custom SQL | Realiza un seguimiento de un valor de métrica personalizado devuelto por una consulta SQL. |

<!-- vale Datadog.words_case_insensitive = NO -->

**Tipos de métricas a nivel de columna:**
| Tipo de métrica | Descripción |
|---|---|
| Frescura | Realiza un seguimiento de la fecha más reciente observada en una columna de fecha y hora. |
| Unicidad | Realiza un seguimiento del porcentaje de valores únicos. |
| Nulidad | Realiza un seguimiento del porcentaje de valores nulos. |
| Cardinalidad | Realiza un seguimiento del número de valores distintos. |
| Porcentaje de cero | Realiza un seguimiento del porcentaje de valores iguales a cero. |
| Porcentaje de negativos | Realiza un seguimiento del porcentaje de valores negativos. |
| Mín. / Máx. / Promedio / Suma / Desviación estándar | Realiza un seguimiento de las medidas estadísticas en los valores de las columnas. |

<!-- vale Datadog.words_case_insensitive = YES -->

Datadog recopila métricas como el recuento de filas y la frescura a partir de los metadatos del sistema de los almacenes de datos (por ejemplo, `INFORMATION_SCHEMA`) cuando están disponibles. Esto evita ejecutar una consulta en su almacén y reduce los costos de cómputo. No todos los almacenes exponen metadatos del sistema. Para las métricas que no se pueden recopilar de los metadatos del sistema, el seguimiento ejecuta una consulta directamente en su almacén para calcular el valor.

Los monitores de calidad de datos, de origen a destino y de cambios de esquema requieren que [Quality Monitoring][2] esté configurado con al menos un almacén de datos compatible (por ejemplo, [Snowflake][3], [Databricks][4] o [BigQuery][5]). Los monitores de trabajos requieren que [Jobs Monitoring][14] esté configurado para al menos una tecnología compatible.

Data Observability ofrece cuatro tipos de seguimiento, seleccionados en el primer paso del [flujo de creación de monitor][13]:

| Tipo de seguimiento | Lo que hace seguimiento |
|---|---|
| Calidad de datos | Frescura, recuento de filas y métricas a nivel de columna en tablas y columnas. |
| [De origen a destino](#source-to-target-monitors) | La diferencia en la misma métrica entre un activo de origen y un activo de destino. |
| [Cambio de esquema](#schema-change-monitors) | Campos agregados, eliminados, renombrados o con tipo de dato modificado en su almacén. |
| [Trabajo](#job-monitors) | Ejecuciones de trabajo fallidas y ejecuciones de trabajo que tardan demasiado. |

A menos que se indique lo contrario, las siguientes secciones describen el tipo de monitor de calidad de datos.

## Creación de un seguimiento {#monitor-creation}

Para crear un seguimiento de Data Observability en Datadog, navegue a [{{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] o [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Data Observability{{< /ui >}}][6]. Para visualizar todos los seguimientos de Data Observability existentes, consulte la [página de monitores de Data Observability][7].

## Elegir datos para hacer un seguimiento {#choose-data-to-monitor}

Primero, seleccione si desea hacer un seguimiento del nivel {{< ui >}}Table{{< /ui >}} o {{< ui >}}Column{{< /ui >}}:

{{< img src="monitors/monitor_types/data_observability/entity_type_selection_and_aastra.png" alt="Elija los datos para hacer un seguimiento: selector de tipo de entidad, entrada de consulta y filtro de relación de linaje" style="width:60%;" >}}

Luego, use la pestaña {{< ui >}}Edit{{< /ui >}} para buscar tablas, vistas o columnas escribiendo filtros `key:value` en el campo de búsqueda.

**Filtrar por nombre o ubicación:**

| Filtro | Ejemplo | Descripción |
|---|---|---|
| Nombre | `name:USERS*` | Coincidir por nombre. Admite comodines `*`. |
| Esquema | `schema:PROD` | Coincidir por esquema. |
| Base de datos | `database:ANALYTICS_DB` | Coincidir por base de datos. |
| Cuenta | `account:my_account` | Coincidir por cuenta. |

**Filtrar por etiqueta:**

Filtre por cualquier etiqueta aplicada a sus activos de datos usando la clave de etiqueta como clave de filtro. Por ejemplo, si sus activos están etiquetados con `owner`, `platform` o `environment`, busque directamente en esas etiquetas:

| Ejemplo | Descripción |
|---|---|
| `owner:data-platform-team` | Coincidir con activos con la etiqueta `owner:data-platform-team`. |
| `platform:snowflake` | Coincidir con activos con la etiqueta `platform:snowflake`. |
| `environment:production` | Haga coincidir los activos etiquetados con `environment:production`. |

Los filtros de etiqueta admiten los mismos comodines `*` y comillas que los filtros de nombre, por ejemplo, `owner:data-*` o `platform:"Snowflake Prod"`.

**Filtrar por atributo calculado:**

Además de sus propias etiquetas, Datadog calcula atributos para sus activos de datos sobre los cuales puede filtrar. El atributo calculado disponible es:

| Atributo | Valores | Descripción |
|---|---|---|
| `lineage_score` | `0.00`, `0.10`, `0.30`, `0.50`, `0.70`, `0.90` o `1.00` | Una medida relativa de qué tan conectado está un activo en su gráfico de linaje, basada en cuántos activos descendentes dependen de él en comparación con otros activos del mismo tipo. Los valores más altos identifican las tablas, vistas y columnas de las que dependen los consumidores descendentes. |

`lineage_score` se clasifica en los niveles discretos enumerados anteriormente en lugar de tomar un valor continuo, así que filtre por uno de esos valores exactos. Coincida con un solo nivel, o combine niveles con `OR`. Por ejemplo, `lineage_score:1.00` devuelve sus activos con más dependencias, y `lineage_score:(0.90 OR 1.00)` devuelve los dos niveles superiores.

Combine cualquiera de estos filtros con `AND` o `OR`, use paréntesis para agrupar condiciones y añada el prefijo `-` para excluir.

Los valores de filtro no distinguen entre mayúsculas y minúsculas. Por ejemplo, `name:users*` y `name:USERS*` coinciden con las mismas tablas.

**Ejemplos:**

| Objetivo | Consulta |
|---|---|
| Todas las tablas en el esquema PROD, excluyendo tablas temporales | `schema:PROD AND -name:TEMP*` |
| Todas las tablas en el esquema PROD excepto una tabla | `schema:PROD AND -name:ORDERS_BACKUP` |
| Todas las tablas en el esquema PROD excepto las tablas con la etiqueta `monitoring:skip` | `schema:PROD AND -monitoring:skip` |
| Todas las columnas de marca de tiempo | `name:*_AT OR name:*_TIMESTAMP` |
| Tablas en PROD o STAGING para una base de datos específica | `database:ANALYTICS_DB AND (schema:PROD OR schema:STAGING)` |
| Tablas propiedad de un equipo específico | `owner:data-platform-team` |
| Las tablas con más dependencias en una base de datos | `database:ANALYTICS_DB AND lineage_score:1.00` |

**Filtrar por relación de linaje:**

Para limitar su selección a activos que están conectados a otro activo en su gráfico de linaje, haga clic en {{< ui >}}Add Relation Filter{{< /ui >}}. Elija {{< ui >}}Upstream of{{< /ui >}} o {{< ui >}}Downstream of{{< /ui >}}, luego seleccione un activo específico o use los mismos filtros `key:value` para coincidir con un conjunto de activos. Por ejemplo, haga un seguimiento de cada tabla que esté aguas arriba de un panel crítico, o cada columna aguas abajo de una tabla de fuente específica.

**Filtrar por relación de jerarquía:**

Para limitar su selección a activos que sean padres o hijos de otro activo en su gráfico de linaje, haga clic en {{< ui >}}Add Relation Filter{{< /ui >}}. Elija {{< ui >}}Parent of{{< /ui >}} o {{< ui >}}Child of{{< /ui >}}, luego seleccione un activo específico o use los mismos filtros `key:value` para coincidir con un conjunto de activos. Por ejemplo, haga un seguimiento de cada tabla que tenga una columna `revenue`, o de cada tabla que esté dentro de un esquema crítico.

Un solo seguimiento puede rastrear hasta 5,000 tablas, vistas o columnas. Este límite no se puede aumentar. Si su consulta coincide con más, divídalos en varios seguimientos.

El monitor también cubre los activos creados en el futuro que coincidan con la consulta. Si no hay activos que coincidan, no evalúa nada hasta que se cree un activo coincidente.

## Seleccione su tipo de métrica {#select-your-metric-type}

Elija un tipo de métrica según la señal de calidad de datos que desee rastrear. Cada seguimiento rastrea un tipo de métrica.

{{< tabs >}}
{{% tab "Frescura" %}}

El tipo de métrica {{< ui >}}Freshness{{< /ui >}} detecta cuando los datos no se han actualizado dentro de una ventana de tiempo esperada. Úselo para detectar datos obsoletos antes de que afecten a los informes o modelos aguas abajo.

- **La frescura de la tabla** rastrea el tiempo transcurrido desde la última actualización de la tabla, utilizando la definición de actualización del almacén de datos. Por ejemplo, Snowflake usa `LAST_ALTERED` y Databricks usa el commit más reciente del historial de la tabla. La actualidad de la tabla no está disponible para vistas o para almacenes de datos que no proporcionan marcas de tiempo actualizadas para las tablas en los metadatos del sistema. Utilice la actualidad a nivel de columna en su lugar.
- **Actualidad de la columna** rastrea la fecha más reciente vista en una columna de fecha y hora.

{{% /tab %}}
{{% tab "Recuento de filas" %}}

El tipo de métrica {{< ui >}}Row Count{{< /ui >}} rastrea los cambios en el recuento de filas en sus tablas. Úsela para detectar caídas o picos inesperados en los datos que podrían indicar fallas en la canalización o problemas en los procesos ascendentes.

{{% /tab %}}
{{% tab "Métrica de columna" %}}

{{< ui >}}Column{{< /ui >}} Los tipos de métricas rastrean métricas a nivel de columna para detectar la desviación de datos o la degradación de la calidad. Seleccione de lo siguiente:

<!-- vale Datadog.words_case_insensitive = NO -->

| Métrica | Descripción |
|---|---|
| {{< ui >}}Uniqueness{{< /ui >}} | El porcentaje de valores en una columna que son únicos. |
| {{< ui >}}Nullness{{< /ui >}} | El porcentaje de valores en una columna que son nulos. |
| {{< ui >}}Cardinality{{< /ui >}} | La cantidad de valores distintos en una columna. |
| {{< ui >}}Percent Zero{{< /ui >}} | El porcentaje de valores en una columna que son iguales a cero. |
| {{< ui >}}Percent Negative{{< /ui >}} | El porcentaje de valores en una columna que son negativos. |
| {{< ui >}}Min{{< /ui >}} | El valor mínimo de todos los valores en una columna. |
| {{< ui >}}Max{{< /ui >}} | El valor máximo de todos los valores en una columna. |
| {{< ui >}}Mean{{< /ui >}} | El promedio de todos los valores en una columna. |
| {{< ui >}}Standard Deviation{{< /ui >}} | La medida de variación dentro de los valores en una columna. |
| {{< ui >}}Sum{{< /ui >}} | La suma de todos los valores en una columna. |

<div class="alert alert-info">Algunas métricas de columna solo están disponibles para tipos de columna específicos. Las métricas numéricas (Porcentaje de cero, Porcentaje de negativos, Mínimo, Máximo, Promedio, Desviación estándar, Suma) requieren columnas numéricas.</div>

<!-- vale Datadog.words_case_insensitive = YES -->

{{% /tab %}}
{{% tab "SQL personalizado" %}}

El tipo de métrica {{< ui >}}Custom SQL{{< /ui >}} rastrea un valor de métrica personalizado devuelto por una consulta SQL que usted define. Úselo cuando los tipos de métricas integrados no cubran su caso de uso, como el monitoreo de reglas de calidad de datos específicas del negocio.

1. Seleccione un tipo de modelo que describa el valor devuelto por su consulta:
    - {{< ui >}}Default{{< /ui >}}: La consulta devuelve un valor escalar. Utilice esto en la mayoría de los casos.
    - {{< ui >}}Freshness{{< /ui >}}: La consulta devuelve la diferencia (en segundos) entre la hora actual y la última vez que ocurrió un evento.
    - {{< ui >}}Percentage{{< /ui >}}: La consulta devuelve un valor porcentual entre 0 y 100.
2. Escriba una consulta SQL que devuelva un valor numérico, por ejemplo: `SELECT COUNT(*) as dd_value FROM ANALYTICS_DB.PROD.ORDERS WHERE STATUS = 'FAILED'`. Si la consulta devuelve varias columnas, asigne un alias a la columna de valor como `dd_value`.
3. Haga clic en {{< ui >}}Validate{{< /ui >}}. Para los almacenes de datos, Datadog ejecuta la consulta en su almacén y verifica el resultado. Para las bases de datos que se conectan a través de Datadog Agent, como [PostgreSQL][24], Datadog verifica la sintaxis de la consulta sin ejecutarla.

Para rastrear un valor para cada grupo, devuelva las columnas de grupo junto con `dd_value`, por ejemplo, con una cláusula `GROUP BY`. Cada fila devuelta se evalúa como un grupo independiente. Cuando la validación ejecuta la consulta y devuelve filas, Datadog detecta las columnas de grupo. Para las bases de datos que se conectan a través de Datadog Agent, o si Datadog no detecta las columnas de grupo, ingréselas en el campo {{< ui >}}Group by{{< /ui >}}, separadas por comas (por ejemplo, `column_a, column_b`).

Cuando la validación ejecuta la consulta en un almacén de datos, puede informar los siguientes errores:

| Error | Causa |
|---|---|
| `The query must alias its result as "dd_value"` | La consulta devuelve más de una columna sin una columna de valor reconocida. |
| `The query result must be numeric` | La columna de valor contiene un valor que no se puede leer como un número. |
| `No rows were returned` | La consulta no devolvió filas. |
| `Custom SQL monitors can't group by timestamp values` | Una columna de grupo contiene valores de marca de tiempo. |
| `More groups were returned than are allowed` | La consulta devolvió más grupos de los que permite el límite de grupos. Para conocer el límite, consulte la sección [Group by](#group-by). |

<div class="alert alert-warning">Datadog almacena el <code>dd_value</code> resultado y el valor de cada columna agrupada. Evite agrupar por columnas que contengan datos confidenciales. Para obtener más detalles, consulte <a href="/data_observability/quality_monitoring/#data-sent-to-datadog">Datos enviados a Datadog</a>.</div>

**Nota**: Cada monitor de SQL personalizado cuenta como una tabla monitoreada individual para fines de facturación.

{{< img src="monitors/monitor_types/data_observability/custom_sql_example.png" alt="Campo de entrada para la creación de monitores de SQL personalizados." style="width:60%;" >}}

[24]: /es/data_observability/quality_monitoring/transactional_databases/postgres/
{{% /tab %}}
{{< /tabs >}}

## Configurar monitor {#configure-monitor}

### Método de detección {#detection-method}

Seleccione un método de detección:

- {{< ui >}}Anomalies{{< /ui >}}: Alerta cuando la métrica se desvía de un patrón esperado. No se requieren valores de umbral. Antes de que pueda alertar, el modelo de anomalías se entrena, normalmente durante 3 a 7 días para un monitor que se ejecuta más de una vez al día, o 9 días para un monitor que se ejecuta una vez al día. Algunas métricas, como Freshness y Job duration, siguen reglas diferentes. Consulte [Período de entrenamiento en la guía de Anomaly Detection][17]. Durante el período de entrenamiento, el monitor no activa alertas y se visualiza en azul. Una vez completado el entrenamiento, el monitor se muestra en verde cuando está en un estado normal y en rojo cuando está en un valor anómalo.
- {{< ui >}}Thresholds{{< /ui >}}: Alerta cuando la métrica cruza un valor fijo. Establezca el operador de comparación ({{< ui >}}more than{{< /ui >}}, {{< ui >}}more than or equal to{{< /ui >}}, {{< ui >}}less than{{< /ui >}}, {{< ui >}}less than or equal to{{< /ui >}}, {{< ui >}}equal to{{< /ui >}} o {{< ui >}}not equal to{{< /ui >}}) y defina un {{< ui >}}Alert threshold{{< /ui >}} (obligatorio) y, opcionalmente, un {{< ui >}}Warning threshold{{< /ui >}}. Para obtener más detalles, consulte [Configure Monitors][8].

<!-- vale Datadog.headings = NO -->

### Cláusula WHERE {#where-clause}

<!-- vale Datadog.headings = YES -->

Agregue una cláusula {{< ui >}}WHERE{{< /ui >}} para filtrar los datos evaluados por el monitor. Esto es útil para monitorear segmentos específicos de datos o solo registros recientes. Por ejemplo:

- `created_at >= DATEADD(day, -7, CURRENT_TIMESTAMP())`: Supervise solo las filas de la última semana.
- `region = 'US'`: Supervise solo los datos de una región específica.

### Agrupar por {#group-by}

Puede agregar una cláusula {{< ui >}}Group by{{< /ui >}} para dividir un solo monitor en varios grupos, cada uno evaluado de forma independiente. Por ejemplo, agrupar un monitor de recuento de filas por una columna `REGION` genera una alerta independiente para cada geografía.

{{< img src="monitors/monitor_types/data_observability/group_by_column_selection.png" alt="Campo de entrada para seleccionar dimensiones de GROUP BY." style="width:80%;" >}}

El límite es de 500 grupos por monitor.

### Datos faltantes {#missing-data}

En el menú desplegable {{< ui >}}If data is missing to evaluate{{< /ui >}}, seleccione lo que informa el monitor cuando no hay datos disponibles para una evaluación.

### Configuración del modelo {#model-configuration}

Para monitores que utilizan el método de detección {{< ui >}}Anomalies{{< /ui >}}, expanda la sección colapsada {{< ui >}}Model configuration{{< /ui >}} para refinar cómo se comporta el modelo. La configuración del modelo es parte de la definición del monitor, por lo que para cambiarla en un monitor existente, edite el monitor. La configuración del modelo es independiente de las anotaciones vinculadas, las cuales se agregan desde la página de estado del monitor. Consulte la sección [Anotar límites](#annotate-bounds).

| Configuración | Descripción |
|---|---|
| {{< ui >}}Alert direction{{< /ui >}} | Si el monitor alerta por encima del límite superior, por debajo del límite inferior o en ambos casos. El valor predeterminado es {{< ui >}}Above or below{{< /ui >}}. |
| {{< ui >}}Alert after N consecutive anomalies{{< /ui >}} | La cantidad de evaluaciones fallidas consecutivas antes de que el monitor envíe una alerta. Configure este ajuste para suprimir picos aislados. |
| {{< ui >}}Minimum upper bound size{{< /ui >}} | La distancia mínima entre el valor predicho y el límite superior, en las unidades de la métrica. Freshness utiliza segundos, Job duration utiliza nanosegundos y las métricas de porcentaje, como Nullness, utilizan puntos porcentuales. Todas las demás métricas utilizan el valor de la métrica, como filas para Row Count, valores distintos para Cardinality o el valor devuelto para Custom SQL. Por ejemplo, un valor de `1000` en un monitor de Row Count mantiene el límite superior al menos 1000 filas por encima del valor predicho. Un valor de `3600` en un monitor de Freshness lo mantiene al menos una hora por encima, y un valor de `60000000000` en un monitor de Job duration lo mantiene al menos un minuto por encima. El modelo aún puede establecer un límite más amplio. |
| {{< ui >}}Minimum lower bound size{{< /ui >}} | La distancia mínima entre el valor predicho y el límite inferior, en las mismas unidades que {{< ui >}}Minimum upper bound size{{< /ui >}}. Por ejemplo, un valor de `1000` en un monitor de Row Count mantiene el límite inferior al menos 1 000 filas por debajo del valor predicho. El modelo aún puede establecer un límite más amplio. Para los monitores de Freshness, esta configuración no controla el límite inferior. |
| {{< ui >}}Sensitivity{{< /ui >}} | Controla el ancho de los límites esperados, en relación con la variación normal de la métrica. Mueva el control deslizante hacia {{< ui >}}Fewer alerts{{< /ui >}} para límites más anchos, o hacia {{< ui >}}More alerts{{< /ui >}} para límites más estrechos. El control deslizante establece un multiplicador de ancho de límite cuyos valores corresponden aproximadamente a números de desviaciones estándar. El valor predeterminado es `3`, y el rango es de `0.1` (límites más estrechos) a `6` (límites más amplios). En la API, establezca este valor con la opción `sensitivity`. Los tamaños mínimos de los límites configurados aún se aplican. |
| {{< ui >}}Model Instructions{{< /ui >}} | Proporciona contexto en lenguaje sencillo, de hasta 500 caracteres, sobre el comportamiento de la métrica que espera y para el cual no desea recibir alertas. Por ejemplo: `Don't alert on large increases during US holidays`. Un revisor de IA lee estas instrucciones cuando un valor cae fuera de los límites. Consulte [Instrucciones del modelo en la guía de detección de anomalías][18]. |

Utilice las siguientes pautas para ajustar un monitor:

- Para obtener más o menos alertas en toda la serie, ajuste {{< ui >}}Sensitivity{{< /ui >}}. Los límites se ajustan según cuánto varía normalmente la métrica.
- Para evitar alertas por desviaciones menores que una cantidad fija, como menos de 1 000 filas respecto del valor predicho, establezca un tamaño mínimo para los límites.
- Para corregir cómo el modelo manejó puntos específicos, como una alerta perdida o una alerta falsa, anote los límites. Consulte la sección [Anotar los límites](#annotate-bounds).
- Para recibir alertas solo en un lado de los límites esperados, seleccione un {{< ui >}}Alert direction{{< /ui >}}. Para los monitores definidos con la [API de monitores][19] o Terraform, establezca `model_bounds_override` en `monitor_options.model_configuration` como `UPPER_ONLY` o `LOWER_ONLY`. Déjelo sin establecer para recibir alertas en ambos lados.

### Programación del monitor {#monitor-schedule}

Establezca con qué frecuencia el monitor evalúa sus datos:

- {{< ui >}}Scheduled{{< /ui >}}: El monitor se ejecuta con una cadencia fija. En {{< ui >}}Run this monitor{{< /ui >}}, seleccione {{< ui >}}Default schedule{{< /ui >}}, {{< ui >}}Hourly{{< /ui >}}, {{< ui >}}Every 3 hours{{< /ui >}}, {{< ui >}}Every 6 hours{{< /ui >}}, {{< ui >}}Every 12 hours{{< /ui >}}, {{< ui >}}Daily{{< /ui >}} o {{< ui >}}Custom schedule{{< /ui >}}.
- {{< ui >}}Manual{{< /ui >}} (Preview): El monitor se ejecuta solo cuando se activa mediante programación con la [Data Observability API][10]. Para generar un historial para la detección de anomalías, actívelo según un horario.
    - En la interfaz de usuario, utilice una métrica de Custom SQL o de nivel de columna. Row Count y Freshness no son compatibles.
    - Los monitores manuales no se ejecutan en bases de datos que se conectan a través del Datadog Agent, como [PostgreSQL][24].
    - Un monitor nuevo no muestra valores hasta su primera ejecución. Los cambios en sus datos aparecen después de la siguiente ejecución.

{{< ui >}}Default schedule{{< /ui >}} está seleccionado para los nuevos monitores de calidad de datos. Sigue la cadencia de recolección de métricas para los activos seleccionados, normalmente cada hora, y la opción muestra la cadencia resultante. Los monitores de fuente a destino no ofrecen {{< ui >}}Default schedule{{< /ui >}} y comienzan con {{< ui >}}Hourly{{< /ui >}}.

Para definir su propia cadencia, seleccione {{< ui >}}Custom schedule{{< /ui >}} e ingrese una expresión cron en el campo {{< ui >}}Cron tab{{< /ui >}}. Las expresiones cron se evalúan en UTC. Un horario personalizado puede ejecutarse con una frecuencia de hasta cada 15 minutos. {{< ui >}}Next 3 Runs{{< /ui >}} enumera las próximas ejecuciones en su zona horaria de Datadog, para que pueda confirmar la expresión antes de guardarla.

Para los intervalos preestablecidos, {{< ui >}}Starting from{{< /ui >}} establece la hora del día de las ejecuciones en su zona horaria de Datadog. Datadog convierte esa hora a UTC con el desfase actual de su zona horaria. Los horarios se guardan en UTC y no se ajustan al horario de verano. Si su zona horaria observa el horario de verano, la hora local de cada ejecución cambia una hora cuando se ajustan los relojes.

Si edita un monitor y cambia entre {{< ui >}}Scheduled{{< /ui >}} y {{< ui >}}Manual{{< /ui >}}, el monitor deja de mostrar valores del horario anterior después de guardar los cambios. Datadog conserva esos valores y los muestra de nuevo si vuelve a cambiar.

### Establezca condiciones de alerta {#set-alert-conditions}

Elija un tipo de agregación:

<!-- vale Datadog.words_case_insensitive = NO -->

- {{< ui >}}Simple Alert{{< /ui >}}: Enviar una única notificación cuando cualquier tabla o columna monitorizada cumpla la condición.
- {{< ui >}}Multi Alert{{< /ui >}}: Enviar una notificación por cada grupo que cumpla la condición. Personalice las dimensiones por las que agrupar (por ejemplo, `table`, `schema`, `database`) para controlar la granularidad de la alerta. Por ejemplo, agrupar por `schema` solo envía una alerta por esquema, agrupando todas las tablas afectadas para reducir el ruido.

<!-- vale Datadog.words_case_insensitive = YES -->

### Ejemplo de notificación {#example-notification}

{{< tabs >}}
{{% tab "Umbral" %}}

{{< code-block lang="text" >}}
{{#is_alert}}
Data quality issue detected on {{database.name}}.{{schema.name}}.{{table.name}}:
current value {{value}} has breached the threshold of {{threshold}}.
{{/is_alert}}

{{#is_recovery}}
Data quality issue on {{database.name}}.{{schema.name}}.{{table.name}} has recovered.
Current value {{value}} is within the threshold of {{threshold}}.
{{/is_recovery}}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Anomalía" %}}

{{< code-block lang="text" >}}
{{#is_alert}}
Anomaly detected on {{database.name}}.{{schema.name}}.{{table.name}}:
observed value {{observed}} is outside the expected range of {{lower_bound}} to {{upper_bound}}
(predicted: {{predicted}}).
{{/is_alert}}

{{#is_recovery}}
{{database.name}}.{{schema.name}}.{{table.name}} has recovered.
Observed value {{observed}} is within the expected range.
{{/is_recovery}}
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Monitores de fuente a destino {#source-to-target-monitors}

Un monitor de fuente a destino compara la misma métrica en dos activos de datos y alerta cuando los dos valores divergen. Otros monitores de Data Observability hacen un seguimiento de si un solo activo está actualizado o completo. Un monitor de origen a destino rastrea si la copia que llegó a un destino coincide con lo que salió del origen.

Cuando una canalización mueve datos entre sistemas, las fallas parciales rara vez parecen fallas. Si 100,000 filas salen de una tabla de fuente y 99,850 filas llegan al destino, un monitor de recuento de filas solo en el destino ve un valor plausible. Comparar los dos activos revela la brecha.

Utilice un monitor de origen a destino para:

- Validar la replicación de Postgres a Databricks.
- Conciliar dos bases de datos dentro de la misma cuenta de Snowflake, por ejemplo, una base de datos de calidad frente a la de producción.
- Verificar una migración de Redshift a BigQuery antes del cambio, ejecutando ambos sistemas simultáneamente y confirmando que coincidan.
- Confirmar que una transformación no elimine filas entre su entrada y su salida.

Los monitores de fuente a destino están disponibles en todas las regiones excepto en GovCloud.

### Crear un seguimiento de fuente a destino {#create-a-source-to-target-monitor}

<!-- vale Datadog.words_case_insensitive = NO -->

1. Navegue a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6] y seleccione {{< ui >}}Source to Target{{< /ui >}}.
2. En {{< ui >}}Define the pair{{< /ui >}}, configure {{< ui >}}Compare at{{< /ui >}} como {{< ui >}}Table level{{< /ui >}} o {{< ui >}}Column level{{< /ui >}}.
3. En {{< ui >}}Source{{< /ui >}}, seleccione la fuente de datos y el activo para comparar.
4. En {{< ui >}}Target{{< /ui >}}, seleccione la fuente de datos y el activo para monitorear. La fuente y el destino pueden estar en diferentes fuentes de datos o en la misma.
5. En {{< ui >}}Select your metric type{{< /ui >}}, elija la métrica para comparar. Los seguimientos de fuente a destino admiten los mismos tipos de métricas que otros seguimientos de Data Observability, incluidos el recuento de filas, la frescura, la nulidad, la unicidad, la cardinalidad y {{< ui >}}Custom SQL{{< /ui >}}.
6. Configure {{< ui >}}Format{{< /ui >}} para controlar cómo se expresa la comparación:
    - {{< ui >}}Difference{{< /ui >}}: el valor de destino menos el valor de fuente. Un valor negativo significa que el destino tiene menos que la fuente.
    - {{< ui >}}Percent Difference{{< /ui >}}: la misma diferencia como un porcentaje del valor de la fuente.
7. Configure el método de detección, el horario y las notificaciones como se describe en [Configurar monitor](#configure-monitor).

<!-- vale Datadog.words_case_insensitive = YES -->

La fuente y el destino tienen cada uno su propia cláusula {{< ui >}}WHERE{{< /ui >}} opcional bajo {{< ui >}}Filter & group{{< /ui >}}. Si filtra por fecha, utilice el mismo filtro de fecha en ambos lados para que los dos valores cubran el mismo período.

El {{< ui >}}Preview Monitor Evaluation{{< /ui >}} panel muestra la fuente y el destino identificados, junto con una vista previa de la métrica seleccionada.

El activo monitoreado es el destino, por lo que el seguimiento aparece en la página de estado del destino.

### Comparar una métrica personalizada {#compare-a-custom-metric}

Cuando el tipo de métrica sea {{< ui >}}Custom SQL{{< /ui >}}, proporcione una consulta para la fuente y una consulta para el destino. Cada consulta se ejecuta en el almacén del activo que seleccionó para ese lado. Una consulta puede leer de más de una tabla, por ejemplo, mediante una combinación de tablas. Cada consulta debe devolver un valor numérico. Si una consulta devuelve varias columnas, asigne un alias a la columna de valor como `dd_value`, como se describe en la pestaña Custom SQL de la sección [Seleccione su tipo de métrica](#select-your-metric-type). Ambas consultas deben devolver la misma forma, como una fila con una columna numérica.

No se acepta una cláusula {{< ui >}}WHERE{{< /ui >}} para este tipo de métrica. Incluya cualquier filtrado en cada consulta y aplique el mismo filtro de fecha en ambas consultas.

### Evaluación {#evaluation}

La diferencia entre la fuente y el destino se registra como su propia métrica, por lo que un seguimiento de fuente a destino se evalúa mediante los mismos métodos de detección que cualquier otro seguimiento de Data Observability, incluida la detección de anomalías. Ambos lados se miden según el horario del monitor en lugar de seguir la cadencia de recolección predeterminada de cada almacén.

El método de detección {{< ui >}}Anomalies{{< /ui >}} aprende la diferencia habitual entre la fuente y el destino a partir del historial del monitor. Una diferencia que ya existe cuando crea el monitor se convierte en parte del rango esperado, por lo que el monitor no genera una alerta al respecto. Para requerir que ambos lados coincidan, seleccione {{< ui >}}Thresholds{{< /ui >}}, establezca la comparación en {{< ui >}}not equal to{{< /ui >}} y establezca {{< ui >}}Alert threshold{{< /ui >}} en `0`.

## Seguimientos de cambio de esquema {#schema-change-monitors}

Un seguimiento de cambio de esquema alerta cuando la estructura de sus datos cambia, en lugar de cuando cambia su contenido. Úselo para detectar un cambio ascendente antes de que interrumpa una canalización o un panel descendente. Por ejemplo, el monitor puede alertar sobre una columna eliminada, una tabla renombrada o una columna que cambia a un tipo de datos diferente.

Los seguimientos de cambios de esquema detectan cuatro tipos de cambios en bases de datos, esquemas, tablas y columnas:

| Tipo de cambio | `change_type` valor | Descripción |
|---|---|---|
| Added | `added` | Se creó un esquema, una tabla o una columna. Las bases de datos nuevas no se informan como agregadas. |
| Removed | `removed` | Se eliminó una base de datos, un esquema, una tabla o una columna. Cuando se elimina una base de datos, un esquema o una tabla, cada objeto que haya en su interior también se reporta como eliminado. |
| Renamed | `renamed` | Se cambió el nombre de una tabla. Datadog detecta un cambio de nombre cuando una tabla nueva con las mismas columnas y tipos de datos reemplaza a la tabla antigua en el mismo esquema. De lo contrario, el cambio de nombre aparece como una tabla eliminada y una tabla agregada. Una columna renombrada aparece como una columna eliminada y una columna agregada. |
| Type changed | `type_changed` | El tipo de datos de una columna cambió, por ejemplo, de `INTEGER` a `STRING`, o el tipo de una tabla cambió, por ejemplo, de una tabla a una vista. |

Los cambios de esquema se detectan para Snowflake, BigQuery, Databricks, Redshift y ClickHouse Cloud. Data Observability para [ClickHouse Cloud][25] está en Preview.

### Crear un seguimiento de cambios de esquema {#create-a-schema-change-monitor}

1. Navegue a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Schema Change{{< /ui >}}][11].
2. En {{< ui >}}Warehouse{{< /ui >}}, seleccione el almacén que desea incluir en el seguimiento.
3. En {{< ui >}}Watch at{{< /ui >}}, seleccione el nivel de esquema, tabla o columna.
4. Opcionalmente, ingrese una búsqueda para limitar los cambios sobre los que alerta el monitor. Consulte la sección [Filtrar cambios de esquema](#filter-schema-changes).
5. Elija si desea realizar el seguimiento de todos los activos coincidentes o solo de los activos que seleccione.
6. Configure las notificaciones como se describe en [Configurar monitor](#configure-monitor).

Un seguimiento de cambios de esquema no requiere un tipo de métrica ni un método de detección, ya que alerta sobre un cambio estructural en lugar de un valor medido que supera un límite.

### Filtrar cambios de esquema {#filter-schema-changes}

La búsqueda de cambios de esquema acepta los siguientes campos:

| Campo | Coincidencias |
|---|---|
| `database` | El nombre de la base de datos. |
| `schema` | El nombre del esquema. |
| `table` | El nombre de la tabla. |
| `column` | El nombre de la columna. |
| `change_type` | El tipo de cambio: `added`, `removed`, `renamed` o `type_changed`. |

Los campos disponibles dependen del nivel seleccionado. Por ejemplo, `column` está disponible a nivel de columna, y `table` está disponible a nivel de tabla y columna. Para elegir el nivel de cambio que desea supervisar, utilice el ajuste {{< ui >}}Watch at{{< /ui >}}.

Combine campos con `AND` o `OR`, y añada el prefijo `-` a un término para excluir los cambios que coincidan con él. Para buscar por nombre, utilice el campo `table` o `column`. Utilice `*` como comodín, por ejemplo `table:orders*`.

<div class="alert alert-warning">Una búsqueda con sintaxis no válida, un campo no admitido o texto sin nombre de campo no coincide con ningún cambio, por lo que el monitor nunca alerta.</div>

Para recibir alertas sobre un solo tipo de cambio, filtre por `change_type`. Por ejemplo:

| Objetivo | Búsqueda |
|---|---|
| Alertar solo cuando se elimine un objeto | `change_type:removed` |
| Alertar sobre cambios en tablas cuyos nombres comienzan con `orders` | `table:orders*` |
| Alertar sobre cada cambio excepto las adiciones | `-change_type:added` |

### Explorar cambios de esquema detectados {#browse-detected-schema-changes}

Para ver los cambios que Datadog ha detectado sin crear un seguimiento, vaya a [{{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Schema Changes{{< /ui >}}][12]. Filtre por plataforma, cuenta, base de datos, esquema o tipo de cambio, y expanda una entrada para ver las columnas afectadas y sus tipos de datos.

Los cambios se detectan cuando Datadog recopila los metadatos del esquema de su almacén la próxima vez y compara la estructura actual con la recopilada anteriormente.

## Monitores de trabajos {#job-monitors}

Un monitor de trabajo evalúa cada ejecución de los trabajos que seleccione y alerta cuando una ejecución falla o tarda demasiado. Los monitores de trabajos requieren que [Jobs Monitoring][14] esté configurado para al menos una tecnología compatible.

Los monitores de trabajos admiten dos comprobaciones:

| Comprobación | Alerta cuando |
|---|---|
| [Fallo de trabajo](#job-failure) | Un número determinado de ejecuciones consecutivas de un trabajo fallan. |
| [Duración del trabajo](#job-duration) | Una ejecución tarda más que un umbral fijo, o más de lo normal cuando se utiliza el método de detección {{< ui >}}Anomalies{{< /ui >}}. |

Puede agregar ambas comprobaciones en una definición de monitor. Datadog crea entonces dos monitores, uno para fallos y otro para la duración, que comparten los mismos trabajos y configuraciones de notificación.

### Crear un monitor de trabajo {#create-a-job-monitor}

1. Navegue a la [página de creación de monitores de trabajo][15].
2. En {{< ui >}}Select jobs{{< /ui >}}, elija los trabajos que desea monitorear:
    - En {{< ui >}}Technology{{< /ui >}}, seleccione el tipo de trabajo. No puede cambiar la tecnología después de crear el monitor.
    - En {{< ui >}}Filter to jobs{{< /ui >}}, busque trabajos por nombre o filtre con `key:value` etiquetas o atributos para encontrar un conjunto de trabajos.
    - En {{< ui >}}Filter runs{{< /ui >}}, filtre las ejecuciones monitoreadas por etiquetas o atributos que cambian en cada ejecución del mismo trabajo. Esta opción solo está disponible para DAG y tareas de Airflow, trabajos de Databricks y trabajos personalizados de OpenLineage.

    {{< img src="monitors/monitor_types/data_observability/job_monitor_select_jobs.png" alt="El paso Seleccionar trabajos con DAG seleccionado como tecnología, un filtro de nombre aplicado y dos trabajos coincidentes enumerados." style="width:100%;" >}}

3. En {{< ui >}}Add checks{{< /ui >}}, seleccione {{< ui >}}Job failure{{< /ui >}}, {{< ui >}}Job duration{{< /ui >}} o ambos. Configure cada comprobación como se describe en [Fallo de trabajo](#job-failure) y [Duración del trabajo](#job-duration).
4. En {{< ui >}}Notify & schedule{{< /ui >}}, ingrese un nombre de monitor y un mensaje. Las alertas de fallas de trabajos ya incluyen el nombre del trabajo, el número de fallas, el error y enlaces al trabajo y a la ejecución fallida. Utilice el mensaje para el enrutamiento, las menciones con @ y el contexto del equipo.
5. En {{< ui >}}Permissions{{< /ui >}}, opcionalmente restrinja quién puede editar el monitor.
6. Revise la configuración del monitor y cree el monitor.

### Group by para monitores de trabajo {#group-by-for-job-monitors}

Cada comprobación se agrupa por los atributos que identifican un trabajo en la tecnología seleccionada, por lo que cada trabajo alerta por separado. La siguiente tabla enumera las etiquetas {{< ui >}}Group by{{< /ui >}} requeridas para cada tecnología. Puede agregar etiquetas para recibir alertas por separado sobre diferentes ejecuciones del mismo trabajo, pero no puede eliminar las etiquetas requeridas:

| Tecnología | Tipos de trabajo | Group by requerido |
|---|---|---|
| Airflow | DAG | `name`, `env` |
| Airflow | Task | `name`, `dag_name`, `env` |
| AWS Glue | Trabajo | `name`, `env`, `account`, `region` |
| Azure Data Factory | Canalización | `name`, `tenant`, `subscription`, `factory` |
| Databricks | Trabajo | `job_name`, `workspace_name` |
| dbt | Trabajo, Model, Prueba | `name`, `project`, `env` |
| Spark | Trabajo Batch | `job_name`, `env` |
| [Custom OpenLineage][16] | Cada trabajo que envía eventos de OpenLineage personalizados | `integration`, `name`, `env` |

### Fallo de trabajo {#job-failure}

La comprobación {{< ui >}}Job failure{{< /ui >}} alerta cuando ejecuciones consecutivas de un trabajo fallan.

1. Establezca {{< ui >}}Trigger when{{< /ui >}} en el número de ejecuciones fallidas consecutivas que activa una alerta. Por ejemplo, ingrese `1` para alertar después de cualquier falla y `2` para alertar solo después de dos ejecuciones fallidas seguidas.
2. Opcionalmente, establezca {{< ui >}}Warn when{{< /ui >}} en un recuento menor.

El monitor se recupera automáticamente cuando una ejecución posterior tiene éxito.

{{< img src="monitors/monitor_types/data_observability/job_monitor_failure.png" alt="Una comprobación de fallo de trabajo con umbrales de alerta y advertencia para ejecuciones fallidas consecutivas y un gráfico de ejecuciones fallidas." style="width:100%;" >}}

### Duración del trabajo {#job-duration}

La comprobación {{< ui >}}Job duration{{< /ui >}} alerta cuando una ejecución tarda demasiado. Para algunas tecnologías, la comprobación también evalúa las ejecuciones que aún están en curso, por lo que se puede activar una alerta antes de que finalice la ejecución. Consulte la sección [Cómo se evalúa la duración del trabajo](#how-job-duration-is-evaluated). Utilice la comprobación para detectar canalizaciones bloqueadas o retrasadas, incluso si una ejecución finalmente tiene éxito.

Elija un {{< ui >}}Detection method{{< /ui >}}:

{{< tabs >}}
{{% tab "Anomalías" %}}

{{< ui >}}Anomalies{{< /ui >}} es el método predeterminado y recomendado porque reduce los falsos positivos y la sobrecarga de configuración de estos monitores. El monitor aprende cuánto tiempo suele tardar cada trabajo a partir de sus ejecuciones exitosas recientes y alerta cuando una ejecución tarda inusualmente mucho para ese trabajo. Usted no establece un umbral, por lo que este método es adecuado para un monitor que cubre muchos trabajos con diferentes tiempos de ejecución.

- Cada trabajo comienza en un período de entrenamiento y no se evalúa hasta que tenga al menos cinco ejecuciones completadas durante al menos 1 día. También necesita ejecuciones que cubran un día laborable completo (cualquier día de lunes a viernes), o más de 7 días de historial. Los monitores de duración del trabajo no esperan a un fin de semana. Consulte la sección [Período de entrenamiento][20] de la guía de detección de anomalías para monitores de Data Observability.
- Para dar retroalimentación al modelo sobre sus límites, consulte [Annotate bounds](#annotate-bounds).

{{< img src="monitors/monitor_types/data_observability/job_monitor_duration_anomalies.png" alt="Una comprobación de duración del trabajo mediante el método de detección Anomalies, con un gráfico de las duraciones de ejecución recientes." style="width:100%;" >}}

[20]: /es/data_observability/quality_monitoring/guides/anomaly_detection/#training-period
{{% /tab %}}
{{% tab "Umbrales" %}}

El método {{< ui >}}Thresholds{{< /ui >}} alerta cuando una ejecución supera una duración fija.

1. En {{< ui >}}Alert threshold{{< /ui >}}, establezca {{< ui >}}Trigger when a run exceeds{{< /ui >}} en una duración en minutos u horas.
2. Opcionalmente, establezca {{< ui >}}Warning threshold{{< /ui >}} en una duración más corta. El umbral de advertencia debe ser menor que el umbral de alerta.

Un umbral se aplica a cada trabajo que coincide con el monitor. Si los trabajos seleccionados tienen tiempos de ejecución típicos diferentes, cree un monitor para cada grupo de trabajos similares o utilice {{< ui >}}Anomalies{{< /ui >}}.

{{< img src="monitors/monitor_types/data_observability/job_monitor_duration_thresholds.png" alt="Una comprobación de duración del trabajo mediante el método de detección Thresholds, con umbrales de alerta y advertencia mostrados en el gráfico de duración de ejecución." style="width:100%;" >}}

{{% /tab %}}
{{< /tabs >}}

El gráfico de vista previa muestra las duraciones de las ejecuciones completadas recientemente para los trabajos seleccionados. Úselo para comparar un umbral con los tiempos de ejecución reales antes de guardar el monitor.

#### Cómo se evalúa la duración del trabajo {#how-job-duration-is-evaluated}

- **Ejecuciones en curso**: El monitor puede evaluar una ejecución después de que la plataforma de trabajos informe que ha comenzado. Compara el tiempo transcurrido con el umbral o el límite aprendido. Si una alerta se activa durante una ejecución, la página de estado del monitor muestra cuánto tiempo lleva en curso la ejecución. Los siguientes trabajos pueden evaluarse mientras se ejecutan:
    - DAGs de Airflow y tareas no diferibles
    - Trabajos de AWS Glue
    - Trabajos de dbt Cloud, si el webhook de dbt Cloud envía el evento {{< ui >}}Run started{{< /ui >}}. Consulte la sección [Configurar webhooks][21] de la página de dbt.
    - Trabajos de dbt Core que envían eventos de OpenLineage
    - Trabajos personalizados de OpenLineage que envían un evento `START` cuando comienza cada ejecución
- **Ejecuciones completadas**: El monitor evalúa la duración final cuando una ejecución termina. Esto incluye tareas diferibles de Airflow, canalizaciones de Azure Data Factory, trabajos de Databricks, modelos y pruebas de dbt Cloud, y trabajos batch de Spark. Los trabajos de dbt Cloud sin un evento {{< ui >}}Run started{{< /ui >}} se evalúan al finalizar si el webhook envía el evento {{< ui >}}Run completed{{< /ui >}}.
- **Recuperación**: El monitor puede recuperarse cuando una ejecución posterior finaliza dentro del umbral o el límite aprendido.

## Ejemplos de seguimientos {#example-monitors}

{{< tabs >}}
{{% tab "Disminución del recuento de filas" %}}

Detecte una disminución significativa en el recuento de filas que podría indicar un error en la canalización o falta de datos.

1. Seleccione {{< ui >}}Table{{< /ui >}} > {{< ui >}}Row Count{{< /ui >}} y elija la tabla de destino (por ejemplo, `ANALYTICS_DB.PROD.EVENTS`).
2. Seleccione {{< ui >}}Anomalies{{< /ui >}} como el método de detección. El seguimiento se activa cuando el recuento de filas se desvía de su línea base histórica.

{{% /tab %}}
{{% tab "Tabla obsoleta" %}}

Alerta cuando una tabla crítica no se ha actualizado dentro del intervalo de tiempo esperado.

1. Seleccione {{< ui >}}Table{{< /ui >}} > {{< ui >}}Freshness{{< /ui >}} y elija la tabla de destino (por ejemplo, `ANALYTICS_DB.PROD.ORDERS`).
2. Seleccione {{< ui >}}Thresholds{{< /ui >}} como el método de detección.
3. Establezca el {{< ui >}}Alert threshold{{< /ui >}} en **6 horas** y opcionalmente un {{< ui >}}Warning threshold{{< /ui >}} en **4 horas**.

{{% /tab %}}
{{% tab "Pico de porcentaje nulo" %}}

Detecte cuando el porcentaje de nulos de una columna supera los niveles normales, lo que puede indicar problemas de ingesta de datos.

1. Seleccione {{< ui >}}Column{{< /ui >}} > {{< ui >}}Nullness{{< /ui >}} y elija la columna de destino (por ejemplo, `ANALYTICS_DB.PROD.USERS.EMAIL`).
2. Seleccione {{< ui >}}Anomalies{{< /ui >}} como el método de detección.

{{% /tab %}}
{{% tab "Filas perdidas entre la fuente y el destino" %}}

Detecte las filas perdidas entre una tabla de fuente y su destino después de una replicación o migración.

1. Seleccione {{< ui >}}Source to Target{{< /ui >}}, luego elija la tabla de fuente (por ejemplo, `POSTGRES_DB.PUBLIC.ORDERS`) y la tabla de destino (por ejemplo, `ANALYTICS_DB.PROD.ORDERS`).
2. Seleccione {{< ui >}}Row Count{{< /ui >}} como el tipo de métrica y establezca {{< ui >}}Format{{< /ui >}} en {{< ui >}}Difference{{< /ui >}}.
3. Seleccione {{< ui >}}Thresholds{{< /ui >}} como método de detección, establezca la comparación en {{< ui >}}less than{{< /ui >}} y establezca {{< ui >}}Alert threshold{{< /ui >}} en `0`. El monitor envía una alerta cuando el destino tiene menos filas que la fuente.

{{% /tab %}}
{{% tab "Trabajo de larga duración" %}}

Alerte cuando un trabajo nocturno supere su ventana prevista mientras aún está en ejecución.

1. Seleccione {{< ui >}}Jobs{{< /ui >}}, establezca {{< ui >}}Technology{{< /ui >}} en {{< ui >}}DAG{{< /ui >}} en Airflow y filtre por el DAG a observar (por ejemplo, `name:nightly_orders_load`).
2. En {{< ui >}}Add checks{{< /ui >}}, seleccione {{< ui >}}Job duration{{< /ui >}} y elija {{< ui >}}Thresholds{{< /ui >}}.
3. Establezca {{< ui >}}Alert threshold{{< /ui >}} en `2 hours` y, opcionalmente, un {{< ui >}}Warning threshold{{< /ui >}} en `90 minutes`.
4. Opcionalmente, seleccione también {{< ui >}}Job failure{{< /ui >}} para recibir una alerta cuando el DAG falle.

{{% /tab %}}
{{< /tabs >}}

## Anotar límites {#annotate-bounds}

Para los monitores que utilizan el método de detección {{< ui >}}Anomalies{{< /ui >}}, puede anotar rangos de límites para proporcionar comentarios y mejorar el modelo con el tiempo. A diferencia de las métricas de infraestructura, las métricas de calidad de datos suelen ser específicas del negocio, así que utilice anotaciones para enseñar al modelo qué comportamiento es normal para sus datos. Para los monitores de Job duration, utilice anotaciones para enseñar al modelo qué duraciones de ejecución de los trabajos se esperan.

{{< img src="/monitors/monitor_types/data_observability/annotate_bounds.png" alt="Menú flotante para anotar un límite de seguimiento." style="width:90%;" >}}

En la página de estado de un seguimiento, haga clic en {{< ui >}}Annotate Bounds{{< /ui >}}, seleccione un rango de tiempo en el gráfico y elija una de las siguientes anotaciones:

<!-- vale Datadog.tense = NO -->

| Anotación | Descripción |
|---|---|
| {{< ui >}}Expected{{< /ui >}} | Ampliar los límites para incluir el comportamiento marcado de forma permanente. |
| {{< ui >}}Reset for now{{< /ui >}} | Marcar comportamiento como correcto, pero alertar si vuelve a ocurrir. |
| {{< ui >}}Missed alert{{< /ui >}} | Limitar los límites para alertar sobre este comportamiento. |
| {{< ui >}}Ignore{{< /ui >}} | Excluya los datos anotados al modelar los límites. |

<!-- vale Datadog.tense = YES -->

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/data_observability/
[2]: /es/data_observability/quality_monitoring/
[3]: /es/data_observability/quality_monitoring/data_warehouses/snowflake/
[4]: /es/data_observability/quality_monitoring/data_warehouses/databricks/
[5]: /es/data_observability/quality_monitoring/data_warehouses/bigquery/
[6]: https://app.datadoghq.com/monitors/create/data-quality
[7]: https://app.datadoghq.com/data-obs/monitors
[8]: /es/monitors/configuration/?tab=thresholdalert#thresholds
[10]: /es/api/latest/data-observability/
[11]: https://app.datadoghq.com/monitors/create/schema-change
[12]: https://app.datadoghq.com/data-obs/schema-changes
[13]: https://app.datadoghq.com/monitors/create/data-quality
[14]: /es/data_observability/jobs_monitoring/
[15]: https://app.datadoghq.com/data-obs/monitors/create/data-jobs
[16]: /es/data_observability/jobs_monitoring/openlineage/
[17]: /es/data_observability/quality_monitoring/guides/anomaly_detection/#training-period
[18]: /es/data_observability/quality_monitoring/guides/anomaly_detection/#model-instructions
[19]: /es/api/latest/monitors/
[21]: /es/data_observability/jobs_monitoring/dbt/#configure-webhooks
[24]: /es/data_observability/quality_monitoring/transactional_databases/postgres/
[25]: /es/data_observability/quality_monitoring/data_warehouses/clickhouse/