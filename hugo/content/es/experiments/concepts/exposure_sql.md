---
aliases:
- /es/experiments/exposure_sql
- /es/experiments/exposure_sql/
description: Utilice Exposure SQL Models para analizar experimentos aleatorizados
  fuera de Datadog Feature Flags.
further_reading:
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: Documentación
  text: Conexión de un almacén de datos
- link: /experiments/defining_metrics/?tab=warehouse
  tag: Documentación
  text: Creación de métricas de experimento a partir de datos de almacén
- link: https://www.datadoghq.com/blog/experiments/
  tag: Blog
  text: Mida el impacto comercial de cada cambio de producto con Datadog Experiments
title: Modelos SQL de exposición
---
## Descripción general {#overview}

Datadog Experiments analiza los experimentos ejecutados con [Datadog Feature Flags][1] o un sistema de aleatorización independiente. **Los Exposure SQL Models** le indican a Datadog quién estuvo expuesto a su experimento y cuándo, mediante la lectura de registros de exposición de su almacén. Si aleatoriza sujetos fuera de Datadog Feature Flags, cree un Exposure SQL Model para la aleatorización con un sistema propio. Para un experimento de Datadog Feature Flag cuyas métricas de decisión utilizan datos del almacén, un Exposure SQL Model puede proporcionar registros de exposición como alternativa a los registros de exposición que Datadog exporta de forma predeterminada. Para registrar las exposiciones de Datadog Feature Flags en su almacén, consulte [Registro de exposiciones de Feature Flags en su propio almacén de datos][7].


Al igual que los [Metric SQL Models][2], los Exposure SQL Models son consultas SQL que describen los datos de exposición en su almacén. Los Exposure SQL Models devuelven las siguientes columnas:

| Columna | Requerida | Descripción |
|--------|----------|-------------|
| Subject Key | Sí | Un identificador único para el sujeto aleatorizado en el experimento. El modelo debe asignar el tipo de sujeto del experimento y cada tipo de sujeto requerido por el análisis para que Datadog pueda unir las exposiciones con los datos de métricas. |
| Timestamp | Sí | La marca de tiempo en la que el usuario estuvo expuesto al experimento. |
| Experiment ID | Sí | El experimento al que estuvo expuesto el usuario. Un Exposure SQL Model puede realizar un seguimiento de muchos experimentos; esta columna filtra los registros para un experimento específico. |
| Variant ID | Sí | La variante a la que se asignó el usuario (por ejemplo, `treatment` o `control`). |
| Split-by properties | No | Datos categóricos utilizados para crear gráficos dimensionales de división, como el nivel de cliente, el tipo de dispositivo o la región. |

Cuando crea un experimento, los Datadog Feature Flags y las exposiciones del almacén de datos aparecen durante la selección de marcadores:

{{< img src="/product_analytics/experiment/exposure-sql/whn-flag-selection.png" alt="La interfaz de selección de marcadores durante la creación de experimentos, con una fuente de exposición de almacén de datos seleccionada en la lista." style="width:80%;" >}}

<div class="alert alert-info">Las métricas basadas en eventos del SDK de Datadog no son compatibles cuando las exposiciones provienen de su almacén de datos en lugar de los Datadog Feature Flags.</div>

Datadog elimina automáticamente los duplicados de los datos de exposición. No necesita desduplicar en el origen:

- Si existen varios registros para el mismo par usuario-experimento, Datadog utiliza el primer registro.
- Si un usuario estuvo expuesto a varias variantes en el mismo experimento, Datadog excluye a ese usuario del análisis.

## Requisitos previos {#prerequisites}

Antes de crear Exposure SQL Models:

- [Conecte su almacén de datos a Datadog][3]. Datadog es compatible con BigQuery, Databricks, Redshift y Snowflake.
- Cree al menos un [Metric SQL Model][2] y una métrica de almacén de datos para medir los resultados del experimento.
- Almacene los registros de exposición en su almacén de datos con las columnas enumeradas anteriormente.

## Crear Exposure SQL Models {#create-exposure-sql-models}

### Escriba su SQL {#write-your-sql}

Los Exposure SQL Models consultan los datos de exposición en su almacén de datos. Por ejemplo:

```sql
SELECT
  user_id,
  exposed_at,
  experiment_id,
  variant_id,
  customer_tier
FROM analytics.experiment_exposures
```

Para crear un Exposure SQL Model:

1. Navegue a {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Exposure SQL Models{{< /ui >}} en Datadog Product Analytics.
1. Haga clic en {{< ui >}}Create Exposure SQL Model{{< /ui >}}.
1. Introduzca una consulta SQL que devuelva las columnas requeridas. Los nombres de las columnas en su consulta no necesitan coincidir con los nombres de los campos de Datadog.
1. Haga clic en {{< ui >}}Run{{< /ui >}} para obtener una vista previa de sus datos.

### Asigne columnas a Datadog {#map-columns-to-datadog}

1. En el panel de asignación a la derecha, asigne cada columna de la consulta al campo de Datadog correspondiente (Subject Key, Timestamp, Experiment ID, Variant ID y las propiedades opcionales de división).
1. Haga clic en {{< ui >}}Create Exposure SQL Model{{< /ui >}} para guardar el modelo.

{{< img src="/product_analytics/experiment/exposure-sql/create-exposure-sql-model.png" alt="La página Create Exposure SQL Model muestra un editor SQL con una consulta de exposición de ejemplo y un panel de asignación que vincula las columnas de la consulta con los campos de Datadog." style="width:80%;" >}}

Para experimentos con [resolución de identidad][6], incluya ambos identificadores en la salida del modelo y asígnelos bajo {{< ui >}}Subject columns{{< /ui >}}. Conserve las filas donde el identificador adicional sea desconocido para que esos participantes permanezcan en la población del experimento.

Para tablas de exposición grandes, utilice [variables de plantilla SQL][5] para aplicar los filtros de fecha de Datadog en su consulta y reducir la cantidad de datos que su almacén escanea en cada ejecución.

## Crear experimentos con Exposure SQL Models {#create-experiments-using-exposure-sql-models}

Después de guardar un Exposure SQL Model, Datadog analiza el modelo en busca de valores distintos de experimento y variante. Para [crear un experimento][4] con exposiciones de almacén:

1. En la página de configuración del experimento, abra el selector de marcadores.
1. Seleccione un ID de experimento de almacén de la lista o introduzca un ID de experimento manualmente si no aparece en el análisis más reciente.

{{< img src="/product_analytics/experiment/exposure-sql/manually-add-flag.png" alt="El cuadro de diálogo de selección de marcadores con un campo de texto para introducir manualmente un ID de experimento que no se encontró en el análisis de almacén más reciente." style="width:80%;" >}}

3. Seleccione el Exposure SQL Model que rastrea el marcador.

{{< img src="/product_analytics/experiment/exposure-sql/select-exposure-sql.png" alt="La página de configuración del experimento con un menú desplegable para seleccionar qué Exposure SQL Model rastrea un ID de experimento introducido manualmente." style="width:80%;" >}}

## Cómo calcula Datadog los resultados {#how-datadog-computes-results}

Después de crear un experimento a partir de un Exposure SQL Model, Datadog ejecuta una canalización de datos que:

1. Filtra las exposiciones al experimento y al marco temporal relevantes.
1. Elimina duplicados por sujeto (usuario) y elimina a los usuarios expuestos a múltiples variantes.
1. Une las exposiciones a los eventos de métricas que ocurrieron después de la exposición, por usuario y marca de tiempo.
1. Agrega al nivel de usuario y aplica winsorización (limita los valores extremos de las métricas para reducir la varianza).
1. Agrega al nivel de variante y calcula estadísticas resumidas, incluyendo la media y la varianza.

### Horario de actualización {#update-schedule}

Datadog actualiza los resultados del experimento cada noche. Para actualizar los resultados de inmediato, abra la página de resumen del experimento y haga clic en {{< ui >}}Run an update now{{< /ui >}}.

{{< img src="/product_analytics/experiment/exposure-sql/manual-trigger.png" alt="La página de resumen de resultados del experimento con el botón Run an update now resaltado." style="width:80%;" >}}

Para ver una versión simplificada de la lógica de la canalización, haga clic en {{< ui >}}Copy SQL{{< /ui >}} en cualquier métrica de almacén.

{{< img src="/product_analytics/experiment/exposure-sql/copy-sql.png" alt="La página de resultados del experimento con el botón Copiar SQL resaltado en una métrica de almacén." style="width:80%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/feature_flags/
[2]: /es/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /es/experiments/guide/connecting_a_data_warehouse/
[4]: /es/experiments/plan_and_launch_experiments/
[5]: /es/experiments/concepts/sql_template_variables/
[6]: /es/experiments/concepts/identity_resolution/
[7]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/