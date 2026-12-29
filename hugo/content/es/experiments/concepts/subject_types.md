---
aliases:
- /es/experiments/subject_types
- /es/experiments/subject_types/
description: Configure los tipos de sujeto para que Datadog pueda aleatorizar experimentos
  y unir exposiciones a métricas.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: Documentación
  text: Planifique y lance experimentos
- link: /experiments/defining_metrics/?tab=warehouse
  tag: Documentación
  text: Crear métricas de experimento a partir de datos de almacén
- link: /experiments/reading_results
  tag: Documentación
  text: Lectura de los resultados del experimento
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: Documentación
  text: Conecte su almacén de datos
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: Blog
  text: Prácticas recomendadas para escalar pruebas A/B con protocolos de experimento
title: Tipos de sujetos
---
## Descripción general {#overview}

Utilice esta página para configurar los tipos de sujeto, es decir, las unidades que Datadog utiliza para aleatorizar el tráfico de los experimentos, como un usuario o una organización.

Los experimentos asignan tráfico a diferentes variaciones de una experiencia y miden los resultados en esos grupos. Los sujetos son usuarios de forma predeterminada, pero puede definir otras unidades de aleatorización.

Para un sujeto determinado, el SDK de Datadog devuelve la misma variante en cada evaluación, lo que mantiene la experiencia uniforme en todas las sesiones y dispositivos.

Los tipos de sujeto también determinan cómo Datadog asocia los eventos de métricas con las exposiciones de experimentos para el análisis estadístico.

## Especifique el identificador de sujeto en el código {#specify-the-subject-identifier-in-code}

Cuando utilice el SDK de Datadog, pase un identificador único para el sujeto del experimento como el `targetingKey`:

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};
```

La aleatorización utiliza una función hash determinista. Cada vez que el usuario regresa a la aplicación, Datadog asigna la misma variante siempre que el usuario siga siendo elegible según las reglas de segmentación.

## Asigne exposiciones de experimento a métricas {#map-experiment-exposures-to-metrics}

Cuando [planifique un experimento][1], seleccione el tipo de sujeto apropiado:

{{< img src="/product_analytics/experiment/subject_types/select_subject_type.png" alt="La página de configuración del experimento con el selector de tipo de sujeto encima de la selección de la métrica principal, donde se muestran las opciones User y Organization." style="width:80%;" >}}

De forma predeterminada, Datadog incluye un tipo de sujeto {{< ui >}}User{{< /ui >}}. Para administrar los tipos de sujeto, navegue a {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Subject Types{{< /ui >}}:

{{< img src="/product_analytics/experiment/subject_types/subject_type_list.png" alt="La página de configuración Subject Types, que enumera los tipos de sujeto User y Organization." style="width:80%;" >}}

### Métricas de almacén {#warehouse-metrics}

Cuando configure [Metric SQL Models][2], asigne las columnas del almacén a los tipos de sujeto en el panel derecho:

{{< img src="/product_analytics/experiment/subject_types/sql_model_setup.png" alt="La página de configuración de Metric SQL Model con las columnas del almacén asignadas a los tipos de sujeto en el panel derecho." style="width:80%;" >}}

<div class="alert alert-info">Si agrega un ID de columna de almacén predeterminado en la página Subject Types (por ejemplo, <code>user_id</code>), Datadog asigna automáticamente las columnas con ese nombre al tipo de sujeto coincidente.</div>

Datadog escribe las exposiciones del experimento en la tabla `g_exposures` en el esquema de salida que configure cuando [conecte su almacén][4]. Datadog combina esa tabla con su Metric SQL mediante la columna de sujeto que asignó anteriormente. Los valores de la columna de sujeto deben coincidir con el `targetingKey` que pase mediante el SDK de Datadog.

Por ejemplo, si un Metric SQL Model utiliza una columna `user_id` para el tipo de sujeto del experimento, Datadog analiza los resultados con SQL similar al siguiente:

```sql
WITH assignments AS (
    -- Assignment deduplication and date filtering omitted for brevity
    SELECT * FROM g_exposures
),
measures AS (
    -- Your Metric SQL Model logic goes here
)
SELECT
    ...
FROM assignments
LEFT JOIN measures
    ON assignments.subject_id = measures.user_id
    AND measures.timestamp BETWEEN assignments.timestamp AND {{experiment_end_timestamp}}
```

### Resolución de identidad {#identity-resolution}

Para los experimentos en el almacén de datos que utilizan diferentes identificadores para las exposiciones y los eventos de métricas, configure un sujeto de aleatorización y un sujeto adicional. Por ejemplo, vincule las exposiciones anónimas con las compras registradas con el ID de un usuario que ha iniciado sesión. Consulte [Resolución de identidad][5] para conocer los requisitos de datos y los pasos de configuración.

### Métricas de Product Analytics y RUM {#product-analytics-and-rum-metrics}

Cada tipo de sujeto tiene un **atributo** asociado. Datadog utiliza este atributo para asociar los datos de Product Analytics y Real User Monitoring (RUM) con las exposiciones del experimento. El valor del atributo debe coincidir con el identificador que pase como `targetingKey`.

Por ejemplo:

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};

datadogRum.setUser({
    id: 'user_1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
});
```

Cuando Datadog calcula los resultados del experimento, une las exposiciones del experimento con los eventos de Product Analytics y RUM mediante el atributo del tipo de sujeto. De forma predeterminada, el análisis incluye los eventos que ocurren entre la primera exposición de un sujeto y el final del experimento. Datadog agrega esos eventos utilizando la definición de métrica que configuró (por ejemplo, recuento o suma) y luego ejecuta un [análisis estadístico][3] para el experimento.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /es/experiments/plan_and_launch_experiments/
[2]: /es/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /es/experiments/statistics/analysis_methods/
[4]: /es/experiments/guide/connecting_a_data_warehouse/
[5]: /es/experiments/concepts/identity_resolution/