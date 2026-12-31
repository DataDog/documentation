---
description: Mida el efecto combinado de los cambios lanzados con grupos de control.
title: Grupos de control de experimentos
---
## Descripción general {#overview}

Los grupos de control miden el efecto combinado de los cambios lanzados a partir de un conjunto de experimentos.

Un grupo de control es un experimento controlado. Su tratamiento combina los cambios implementados de los experimentos incluidos en el grupo de control. Su control mantiene las experiencias originales. Esta comparación captura **efectos de interacción**, donde un cambio afecta el impacto de otro. También evita el sesgo de exageración debido a la [maldición del ganador][8].

Los sujetos se asignan al azar a dos grupos:

- **Grupo de control** (`status_quo`): Mantiene la experiencia de control de cada experimento, la versión utilizada para la comparación.
- **Grupo de cambios lanzados** (`all_shipped`): Recibe el cambio seleccionado de cada experimento una vez que se completa su despliegue.

Para cada experimento incluido en el grupo de control, los grupos de control y de cambios lanzados reciben el control hasta que se completa el despliegue de ese experimento. Esto mantiene las variantes rechazadas fuera de la comparación. El resultado mide el impacto combinado de los cambios que permanecen en el producto y continúan afectando a los usuarios actuales y futuros.

Las siguientes secciones describen los grupos de control con Datadog Feature Flags.

## Tipos de grupos de control {#holdout-types}

| Tipo | Experimentos incluidos |
| --- | --- |
| Global | Incluye automáticamente los experimentos elegibles con el mismo tipo de sujeto. Deben comenzar durante el período de inclusión y después de que se cree el grupo de control. |
| Selectivo | Incluye experimentos que usted elige y agrega antes de que comiencen. |

Para el mismo tipo de sujeto, los grupos de control globales no pueden superponerse desde el inicio de la inclusión hasta el final del análisis. Un experimento puede pertenecer a múltiples grupos de control selectivos.

Los grupos de control globales y selectivos pueden ejecutarse al mismo tiempo. Cada grupo de control tiene su propia comparación aleatoria.

### Múltiples grupos de control selectivos {#multiple-selective-holdouts}

Adjunte múltiples grupos de control selectivos a un experimento para medir los cambios en diferentes niveles de una organización. El **contexto** de un grupo de control es el conjunto de experimentos que incluye.

Por ejemplo, el mismo experimento puede contribuir a tres mediciones de impacto independientes:

- **Organización**: Un grupo de control global mide el impacto combinado de todos los cambios lanzados elegibles en toda la organización.
- **Departamento**: Un grupo de control selectivo incluye experimentos de un departamento.
- **Equipo**: Otro grupo de control selectivo incluye experimentos de un equipo dentro de ese departamento.

En la página de configuración del experimento, agregue los grupos de control selectivos del departamento y del equipo. El grupo de control global de la organización se aplica automáticamente cuando el experimento es elegible.

## Fases del grupo de control {#holdout-phases}

El grupo de cambios lanzados recibe cada cambio después de que se completa su despliegue. El tratamiento combinado puede cambiar a lo largo de la fase de inclusión. La fase de análisis mide la combinación implementada hasta la fecha de finalización de la fase de inclusión.

Medir todo el periodo como un solo resultado mezclaría el tiempo durante el cual estuvieron disponibles solo algunos cambios con el tiempo durante el cual estuvo disponible la combinación completa. Los grupos de control separan estos periodos para que pueda monitorear los resultados iniciales y luego medir el tratamiento completo.

Por ejemplo, un equipo incluye 10 experimentos en un grupo de control de julio a septiembre. Cinco experimentos producen cambios que se implementan. El primero se implementa el 15 de julio y el último el 30 de septiembre.

El equipo establece una fase de análisis del 1 de octubre al 15 de octubre para medir el efecto combinado de los cinco cambios. Los resultados preliminares permiten al equipo monitorear el rendimiento durante la inclusión sin esperar hasta octubre.

### Fase de inclusión del experimento {#experiment-inclusion-phase}

El **periodo de inclusión** establece la fecha límite para las implementaciones de experimentos.

Durante la fase de inclusión del experimento, los experimentos incluidos en el grupo de control se ejecutan, se seleccionan los ganadores y se implementan los cambios. Estos experimentos deben completar sus implementaciones a más tardar al final de esta fase. Los experimentos que no cumplan con este plazo pueden seguir ejecutándose, pero una implementación posterior no se añade al análisis principal de este grupo de control.

Las fechas de inclusión también determinan qué experimentos pueden unirse a un grupo de control global. Los experimentos elegibles deben comenzar durante este periodo y después de que se cree el grupo de control.

Un análisis preliminar se ejecuta durante la fase de inclusión. Ofrece una indicación preliminar de la tendencia del rendimiento y ayuda a identificar problemas de datos antes de que comience el análisis principal. Sus resultados incluyen datos de un periodo en el que el tratamiento del grupo de control aún está cambiando y no todos los cambios se han implementado. No miden el tratamiento combinado completo.

### Fase de análisis {#analysis-phase}

La fase de análisis comienza cuando termina la fase de inclusión o después de que esta finalice. Los sujetos permanecen en sus grupos de control durante cualquier intervalo entre las dos fases. Durante la fase de análisis, todos los cambios implementados a más tardar en la fecha de finalización de la fase de inclusión están disponibles para el grupo de cambios lanzados. El grupo de control continúa recibiendo las experiencias originales. Cada sujeto sigue viendo solo los componentes que utiliza y cuyas reglas de segmentación cumple.

El análisis principal utiliza datos de métricas de la fase de análisis para medir el efecto combinado de los cambios implementados.

<a id="run-the-experiments"></a>

Mantenga los indicadores y el registro de exposición activos hasta el final del análisis. El grupo de control debe seguir recibiendo las experiencias originales.

Después de que finaliza el análisis de un grupo de control, el tráfico asignado previamente a ese grupo sigue las reglas de evaluación del experimento. Por ejemplo, si el experimento implementó la variante B para el 100 % de los usuarios, el tráfico asignado previamente al grupo de control recibe la variante B. Concluir el grupo de control no mueve el tráfico asignado previamente a este a otros grupos de control activos que aparezcan más adelante en el orden de evaluación del experimento.

## Asignación de sujetos {#subject-assignment}

Los sujetos elegibles cumplen con las reglas de segmentación del experimento y se encuentran dentro de su exposición al tráfico actual.

La **exposición al tráfico del grupo de control** es el porcentaje de sujetos elegibles reservado para un grupo de control. Datadog divide esta parte equitativamente.

Por ejemplo, un grupo de control del 10 % asigna aproximadamente el 5 % de los sujetos elegibles a cada grupo. El 90 % restante sigue las reglas de evaluación del experimento. Los sujetos asignados al grupo de control se excluyen de la comparación del experimento individual.

Una menor exposición al tráfico del grupo de control deja más sujetos disponibles para experimentos individuales y menos sujetos en cada grupo del grupo de control. Elija la exposición al tráfico y la duración del análisis conjuntamente para que el grupo de control tenga suficientes sujetos y tiempo para medir las métricas seleccionadas.

Un sujeto permanece en el mismo grupo al participar en los experimentos incluidos en un grupo de control.

Seleccionar a un ganador por sí solo no cambia la experiencia. El despliegue debe completarse primero. Si el control gana, ambos grupos mantienen el control.

### Orden de evaluación de los grupos de control {#holdout-evaluation-order}

Para cada experimento con un grupo de control, Datadog evalúa los grupos de control en este orden:

1. El grupo de control global elegible, si está presente
1. Grupos de control selectivos, en el orden en que se guardaron
1. La asignación del experimento, para los sujetos no asignados a un grupo de control

El orden de los grupos de control selectivos se guarda por separado para cada experimento.

<div class="alert alert-warning">Para contextos anidados, ordene los grupos de control selectivos del más amplio al más específico. Por ejemplo: <strong>Organización (global) → Departamento (selectivo) → Equipo (selectivo) → Experimento</strong>. Utilice el mismo orden en cada experimento que incluya estos grupos de control.</div>

La asignación a un grupo de control detiene las comprobaciones de los grupos de control posteriores y la asignación del experimento para esa evaluación. Esto se aplica al grupo de control y al grupo de cambios lanzados. No excluye al sujeto de experimentos no relacionados.

La exposición al tráfico de cada grupo de control se aplica al tráfico elegible que llega a ese paso. Por ejemplo, suponga que un experimento pertenece a un grupo de control global del 1 % y a dos grupos de control selectivos del 1 %. Las cuotas esperadas del tráfico elegible original son:

| Paso | Cuota esperada del tráfico elegible original |
| --- | ---: |
| Grupo de control global | 1 % |
| Primer grupo de control selectivo | 0.99 % |
| Segundo grupo de control selectivo | 0.9801 % |
| Tráfico restante | 97.0299% |

Los conteos reales varían según la asignación aleatoria. La proporción de cada grupo de reserva incluye ambos grupos de reserva. La división de variantes del experimento se aplica al tráfico elegible restante.

<a id="holdout-requirements"></a>
<a id="experiment-requirements"></a>

## Requisitos para los Feature Flags de Datadog {#requirements-for-datadog-feature-flags}

Para los grupos de reserva que usan Feature Flags de Datadog, los experimentos incluidos deben:

- Usar Feature Flags de Datadog para asignar sujetos al azar.
- Usar el mismo tipo de sujeto que el grupo de reserva.
- Usar un ID de sujeto consistente en todos los experimentos incluidos en el grupo de reserva. Consulte [Tipos de sujetos][1].
- Ser experimentos A/B.

Adjunte los grupos de reserva selectivos mientras los experimentos sean borradores. El grupo de reserva debe estar a la espera de comenzar o dentro de su período de inclusión.

## Configurar un grupo de reserva {#set-up-a-holdout}

Cree el grupo de reserva antes de comenzar los experimentos:

1. Navegue a {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Holdouts{{< /ui >}} en Product Analytics y haga clic en {{< ui >}}Create Holdout{{< /ui >}}.
1. Ingrese un {{< ui >}}Holdout name{{< /ui >}}. Si se muestra {{< ui >}}Managed by{{< /ui >}}, seleccione {{< ui >}}Datadog (Managed){{< /ui >}}.
1. En {{< ui >}}Type{{< /ui >}}, seleccione {{< ui >}}Global{{< /ui >}} o {{< ui >}}Selective{{< /ui >}}. Si se muestra {{< ui >}}Exposure source{{< /ui >}}, seleccione {{< ui >}}Datadog{{< /ui >}}.
1. Establezca las fechas de inicio y finalización para el {{< ui >}}Experiment inclusion phase{{< /ui >}}. Deje tiempo suficiente para que los experimentos incluidos en el grupo de reserva se ejecuten y completen sus despliegues durante este período.
1. Revise las fechas de inicio y finalización para {{< ui >}}Analysis phase{{< /ui >}} y ajústelas según sea necesario. El análisis comienza cuando finaliza la inclusión o después.
1. Establezca {{< ui >}}Holdout traffic exposure{{< /ui >}}. Esta proporción incluye ambos grupos de reserva.
1. Seleccione el {{< ui >}}Subject type{{< /ui >}} utilizado por los experimentos, un {{< ui >}}Primary metric{{< /ui >}} y un {{< ui >}}Secondary metrics{{< /ui >}} opcional. Revise el [método de análisis][2] en {{< ui >}}Analysis settings{{< /ui >}}.
1. Haga clic en {{< ui >}}Create Holdout{{< /ui >}}, revise la configuración y haga clic en {{< ui >}}Confirm and Create Holdout{{< /ui >}}.
1. Para un grupo de reserva selectivo, asócielo a los experimentos en borrador y establezca su orden. Consulte [Adjuntar y ordenar grupos de reserva selectivos](#attach-and-order-selective-holdouts).

<a id="set-selective-holdout-order"></a>

### Adjuntar y ordenar grupos de reserva selectivos {#attach-and-order-selective-holdouts}

Antes de iniciar el experimento:

1. Abra la página de configuración del borrador del experimento y localice {{< ui >}}Holdout{{< /ui >}} en la sección {{< ui >}}Randomization{{< /ui >}}.
1. Use {{< ui >}}Add Selective Holdout{{< /ui >}} para seleccionar los grupos de reserva para el experimento.
1. Arrastre los grupos de reserva selectivos para establecer su [orden de evaluación](#holdout-evaluation-order). Los cambios se guardan automáticamente.
1. Revise el orden y la proporción del tráfico restante para cada grupo de reserva.

La configuración del grupo de reserva sigue estas reglas:

- Un grupo de reserva global elegible permanece primero. No puede eliminarlo ni reordenarlo desde la configuración del experimento.
- Agregue, elimine y reordene los grupos de reserva selectivos mientras el experimento sea un borrador. Realice estos cambios antes de solicitar la aprobación para iniciarlo.

## Criterios de exposición {#exposure-criteria}

Un **registro de exposición** identifica la experiencia que se le ofrece a un sujeto.

Para el análisis primario, una exposición califica cuando el tratamiento y el control pueden ofrecerle por primera vez experiencias diferentes a un sujeto. Contar a los sujetos antes de ese punto incluye a personas cuyos resultados el cambio aún no podría afectar. Esto puede diluir el efecto medido y hacer que sea más difícil detectar una diferencia.

Una exposición califica para el análisis primario cuando el experimento asociado ha concluido y se ha implementado una variante distinta de la de control. La primera interacción de un sujeto con el componente afectado califica entonces como una exposición del grupo de reserva. Datadog registra esta exposición para ambos grupos. El grupo con cambios implementados recibe el cambio, mientras que el grupo de control recibe la variante de control.

Por ejemplo, un grupo de reserva incluye un experimento que cambia el proceso de pago. Un sujeto puede abrir el proceso de pago mientras el experimento aún se está ejecutando. Ambos grupos de reserva reciben el proceso de pago anterior, por lo que esa exposición no reúne los requisitos para el análisis primario. Después de que se implemente el nuevo proceso de pago, la siguiente exposición al proceso de pago del sujeto califica. Los grupos de reserva pueden recibir experiencias diferentes.

### Registros de exposición preliminares y primarios {#preliminary-and-primary-exposure-records}

Datadog sigue registrando las exposiciones de los grupos de reserva para los experimentos en ejecución. Estos registros ayudan a confirmar que los datos fluyen y respaldan las verificaciones tempranas de problemas de asignación o registro.

La propiedad de exposición `holdout.should_include_in_holdout_analysis` se establece para cada exposición según el estado del experimento asociado en ese momento:

- **`true`**: El experimento asociado había concluido y se había implementado una variante distinta de la de control. Este valor se aplica a ambos grupos, incluidos los sujetos que permanecen en el control.
- **`false`**: El experimento asociado no cumplió con estas condiciones cuando ocurrió la exposición. Ambos grupos recibieron su experiencia de control.

El análisis preliminar utiliza todas las exposiciones de los grupos de reserva durante la inclusión, incluidas las marcadas como `false`.

El análisis primario utiliza solo las exposiciones con `should_include_in_holdout_analysis = true`. Selecciona la primera exposición calificada de cada sujeto y excluye los registros anteriores donde ambos grupos recibieron control. Esto centra la comparación en los sujetos cuyas experiencias podrían diferir y mejora la capacidad de detectar un efecto.

Los períodos de exposición y de métricas son diferentes. Una exposición calificada puede ocurrir durante la inclusión o el análisis. El análisis primario mide **datos de métricas solo de la fase de análisis**. Por lo tanto, un sujeto expuesto por primera vez a un cambio implementado en septiembre puede contribuir con datos de métricas a un análisis de octubre.

### Reducción de varianza {#variance-reduction}

El análisis primario utiliza [CUPED][7] cuando está habilitado en la configuración del análisis. El análisis preliminar no utiliza CUPED.

## Interprete los resultados {#interpret-results}

Utilice el análisis primario para evaluar los cambios combinados durante la fase de análisis. Consulte [Fases de los grupos de reserva](#holdout-phases) para conocer la distinción entre los resultados preliminares y los primarios.

En {{< ui >}}Combined effect of all shipped changes{{< /ui >}}, compare el grupo de cambios implementados con el grupo de control. Interprete los resultados como lo haría con el resultado de un experimento. Consulte [Lectura de resultados de experimentos][5] para obtener información sobre el incremento y los intervalos de confianza, y [Diagnóstico de experimentos][6] para las comprobaciones de datos.

Los resultados primarios están disponibles después de que comienza la fase de análisis y una ejecución de análisis procesa los datos de métricas de esa fase.

## Analizar los grupos de reserva con sus propios datos de exposición {#analyze-holdouts-with-your-own-exposure-data}

Utilice un [modelo SQL de exposición][3] para analizar los grupos de reserva cuando gestione la aleatorización del experimento fuera de Datadog Feature Flags. Esto también se aplica cuando utiliza Datadog Feature Flags con registros en su propio almacén de datos. Las fases de los grupos de reserva y la interpretación de los resultados son las mismas. El modelo proporciona los registros de exposición para el análisis.

Si {{< ui >}}Ignore Datadog-hosted exposure data{{< /ui >}} está habilitado, seleccione {{< ui >}}Your exposure SQL model{{< /ui >}} al crear el grupo de reserva.

Configure el [modelo de exposición del almacén de datos](#warehouse-exposure-model) y luego cree el grupo de reserva:

1. Vaya a {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Holdouts{{< /ui >}} y haga clic en {{< ui >}}Create Holdout{{< /ui >}}.
1. Ingrese un {{< ui >}}Holdout name{{< /ui >}} y seleccione cómo se asignan los sujetos:
   - Para la aleatorización externa, seleccione {{< ui >}}Your flagging system (External){{< /ui >}} en {{< ui >}}Managed by{{< /ui >}}. Ingrese el {{< ui >}}Holdout key{{< /ui >}} utilizado en sus registros de exposición.
   - Para Datadog Feature Flags con registros en el almacén de datos, seleccione {{< ui >}}Datadog (Managed){{< /ui >}}, luego {{< ui >}}Your exposure SQL model{{< /ui >}} en {{< ui >}}Exposure source{{< /ui >}}. Seleccione {{< ui >}}Global{{< /ui >}} o {{< ui >}}Selective{{< /ui >}}.
1. Establezca las fechas de inclusión y análisis. Para la aleatorización externa, ingrese el {{< ui >}}Share of subjects in the holdout{{< /ui >}} y {{< ui >}}Control group share{{< /ui >}} utilizados por su sistema. Para Datadog Feature Flags, establezca {{< ui >}}Holdout traffic exposure{{< /ui >}}.
1. Seleccione {{< ui >}}Subject type{{< /ui >}}, luego {{< ui >}}Exposure SQL model{{< /ui >}} y las métricas a analizar. Revise {{< ui >}}Analysis settings{{< /ui >}}.
1. Haga clic en {{< ui >}}Create Holdout{{< /ui >}}, revise la configuración y haga clic en {{< ui >}}Confirm and Create Holdout{{< /ui >}}.

Con la aleatorización externa, su sistema asigna los sujetos a grupos y les ofrece las experiencias correspondientes.

Con Datadog Feature Flags, registre los campos del holdout con cada exposición. Consulte [Registrar las exposiciones de Feature Flags en su propio almacén de datos][9]. Si seleccionó {{< ui >}}Selective{{< /ui >}}, siga los pasos en [Adjuntar y ordenar holdouts selectivos](#attach-and-order-selective-holdouts).

### Modelo de exposición del almacén de datos {#warehouse-exposure-model}

El modelo debe devolver registros para los grupos de control y de cambios implementados, siguiendo las reglas en [Criterios de exposición](#exposure-criteria). Agregue los campos del holdout a su [modelo SQL de exposición][3].

Use una consulta sin las `{{experiment_key}}`, `{{experiment_keys}}`, or `{{allocation_key}}` variables de plantilla. Datadog selecciona las exposiciones del holdout con los campos del holdout asignados.

Para los Feature Flags de Datadog con registro en almacén, la consulta puede devolver estas columnas:

```sql
SELECT
    user_id,
    exposed_at,
    experiment_id,
    variant_id,
    holdout_key,
    holdout_assignment_group,
    should_include_in_holdout_analysis,
    allocation_key
FROM analytics.holdout_exposures
```

Mantenga las asignaciones de exposición estándar y habilite {{< ui >}}Add holdouts{{< /ui >}}. En {{< ui >}}Where are these experiments randomized?{{< /ui >}}, seleccione:

- {{< ui >}}Datadog Feature Flags{{< /ui >}}: Asigne las cuatro columnas del holdout en la siguiente tabla.
- {{< ui >}}Another provider{{< /ui >}}: Asigne {{< ui >}}Holdout key column{{< /ui >}} y {{< ui >}}Holdout assignment group column{{< /ui >}}. La consulta debe devolver solo [exposiciones que cumplen los criterios](#exposure-criteria).

| Campo | Columna de ejemplo | Valor |
| --- | --- | --- |
| Columna de clave del holdout | `holdout_key` | La clave del holdout registrada en los eventos de exposición. |
| Columna del grupo de asignación del holdout | `holdout_assignment_group` | `status_quo` o `all_shipped`. Convierta los nombres de grupo de su sistema a estos valores en la consulta si es necesario. |
| Columna de inclusión en el análisis del holdout | `should_include_in_holdout_analysis` | Obligatoria para los Feature Flags de Datadog. Un valor booleano: `true` si la exposición se asoció con un experimento concluido que lanzó una variante que no es de control; `false` de lo contrario. Aplique la misma regla a ambos grupos. |
| Columna de clave de asignación | `allocation_key` | Obligatoria para los Feature Flags de Datadog. La clave de asignación del evento de exposición. |

Datadog utiliza la clave del holdout y el grupo de asignación para identificar los registros de exposición de cada grupo del holdout.

[1]: /es/experiments/concepts/subject_types/
[2]: /es/experiments/statistics/analysis_methods/
[3]: /es/experiments/concepts/exposure_sql/
[5]: /es/experiments/reading_results/
[6]: /es/experiments/diagnostics/
[7]: /es/experiments/statistics/cuped/
[8]: /es/experiments/concepts/cumulative_impact/#why-naive-aggregation-overstates-impact
[9]: /es/feature_flags/guide/record_exposures_in_your_own_data_store/