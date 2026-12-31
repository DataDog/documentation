---
description: Conecte las exposiciones y métricas de experimentos del almacén de datos
  registradas bajo diferentes identificadores mientras mantiene el sujeto de aleatorización
  original.
further_reading:
- link: /experiments/concepts/subject_types/
  tag: Documentación
  text: Configure los tipos de sujeto
- link: /experiments/concepts/exposure_sql/
  tag: Documentación
  text: Cree Exposure SQL Models
- link: /experiments/reading_results/
  tag: Documentación
  text: Lea los resultados del experimento
title: Resolución de identidad
---
## Descripción general {#overview}

Utilice la resolución de identidad cuando las exposiciones y los eventos de métricas de un experimento utilicen identificadores diferentes. Por ejemplo, un visitante ingresa a un experimento de pago con un ID anónimo, luego inicia sesión y realiza una compra registrada bajo un ID de usuario.

Un Exposure SQL Model proporciona la relación entre esos ID. Datadog conecta la compra al participante anónimo y calcula los resultados utilizando el sujeto de aleatorización original.

| Rol del sujeto | Significado | Ejemplo |
|---|---|---|
| Sujeto de aleatorización | El identificador utilizado para asignar participantes a variantes y la unidad utilizada para analizar los resultados. | ID de navegador anónimo |
| Sujeto adicional | Un identificador relacionado utilizado para conectar eventos de métricas al sujeto de aleatorización. | ID de usuario con sesión iniciada |

Cada experimento admite un sujeto de aleatorización y un sujeto adicional. Agregar un sujeto adicional no cambia la asignación de variantes.

## Requisitos previos y limitaciones {#prerequisites-and-limitations}

Antes de comenzar:

- [Conecte un almacén de datos][1] a Datadog Experiments.
- Configure dos [tipos de sujeto][2] distintos. Los ejemplos en esta página utilizan {{< ui >}}Anonymous user{{< /ui >}} y {{< ui >}}User{{< /ui >}}. Los nombres de sus tipos de sujeto pueden diferir.
- Prepare los datos de exposición con el ID de aleatorización, cualquier ID adicional conocido, la marca de tiempo de exposición, la clave del experimento y la variante.
- Cree [métricas del almacén de datos][3] con columnas de sujeto que coincidan con uno o ambos tipos de sujeto.
- Utilice la misma conexión de almacén de datos para el Exposure SQL Model y los Metric SQL Models.
- No aplique un [protocolo de experimento][7] al experimento. La resolución de identidad no es compatible con experimentos creados a partir de un protocolo.

La resolución de identidad requiere exposiciones de almacén de datos y métricas de almacén de datos. No es compatible con:

- Métricas de Product Analytics o RUM consultadas directamente desde Datadog.
- Experimentos con grupo de reserva, cálculos de tamaño de muestra o análisis de efectos de interacción.
- Desgloses de propiedades de métricas para métricas de proporción cuyo numerador y denominador utilizan distintos Metric SQL Models.

## Configure la resolución de identidad {#set-up-identity-resolution}

### Prepare los datos de exposición {#prepare-exposure-data}

Siga [Cree Exposure SQL Models][4] para crear un modelo que devuelva ambos identificadores. Adapte esta consulta al esquema de su almacén de datos:

```sql
SELECT
  ANONYMOUS_ID,
  USER_ID,
  ASSIGNED_TS,
  EXPERIMENT,
  VARIANT
FROM analytics.experiment_exposures
```

1. Haga clic en {{< ui >}}Run{{< /ui >}} para obtener una vista previa del resultado de la consulta.
1. En {{< ui >}}Subject columns{{< /ui >}}, asigne {{< ui >}}Anonymous user{{< /ui >}} a `ANONYMOUS_ID` y {{< ui >}}User{{< /ui >}} a `USER_ID`.
1. Asigne {{< ui >}}Timestamp column{{< /ui >}} a `ASSIGNED_TS`, {{< ui >}}Experiment key column{{< /ui >}} a `EXPERIMENT` y {{< ui >}}Variant ID column{{< /ui >}} a `VARIANT`.
1. Haga clic en {{< ui >}}Create Exposure SQL Model{{< /ui >}}, o en {{< ui >}}Update Exposure SQL Model{{< /ui >}} si está editando un modelo existente.

Las capturas de pantalla en esta página utilizan datos de muestra del proceso de compra. El ejemplo [conectar una exposición anónima a una compra](#example-connect-an-anonymous-exposure-to-a-purchase) utiliza un conjunto de datos más pequeño con los mismos nombres de columna.

{{< img src="/experiments/concepts/identity_resolution/exposure-model.png" alt="Exposure SQL Model que muestra Anonymous user asignado a ANONYMOUS_ID y User asignado a USER_ID, con asignaciones de marca de tiempo, clave de experimento y variante." caption="El Exposure SQL Model asigna tanto los ID anónimos como los de usuario." style="width:90%;" >}}

Mantenga las filas de exposición donde `USER_ID` sea nulo. Eliminarlas excluye a los participantes que no han iniciado sesión. Si la relación se almacena en otra tabla, utilice un `LEFT JOIN` para conservar las exposiciones no coincidentes.

Conserve la marca de tiempo de exposición original al unir datos de identidad en el modelo. Reemplazarla con una marca de tiempo de inicio de sesión puede excluir la actividad de métricas que ocurrió después de la exposición pero antes del inicio de sesión.

### Seleccione los sujetos del experimento {#select-the-experiment-subjects}

1. [Cree un borrador de experimento][6] y seleccione la clave de experimento del almacén de datos del Exposure SQL Model.
1. En {{< ui >}}Calculate metrics by{{< /ui >}}, haga clic en {{< ui >}}\+{{< /ui >}} si solo aparece un selector de sujeto.
1. Seleccione {{< ui >}}Anonymous user{{< /ui >}} como {{< ui >}}Randomization subject{{< /ui >}} y {{< ui >}}User{{< /ui >}} como {{< ui >}}Additional subject{{< /ui >}}.
1. Verifique que el sujeto de aleatorización coincida con el identificador utilizado para asignar variantes.

**Nota**: Para un borrador sin métricas, Datadog podría completar ambos sujetos por usted. Revíselos antes de comenzar el experimento. Después de que comience el experimento, los roles de los sujetos quedan bloqueados.

Cambiar o eliminar un sujeto puede hacer que las métricas existentes sean incompatibles. Revise la lista en {{< ui >}}Remove incompatible metrics?{{< /ui >}} antes de hacer clic en {{< ui >}}Remove metrics and save{{< /ui >}}.

### Agregue métricas al experimento {#add-metrics-to-the-experiment}

Agregue métricas de almacén al experimento. El Metric SQL Model de compra asigna {{< ui >}}User{{< /ui >}} a `USER_ID`, utiliza `EVENT_TS` como marca de tiempo y registra los montos de compra en `REVENUE`:

{{< img src="/experiments/concepts/identity_resolution/purchase-model.png" alt="Metric SQL Model de ingresos por compra que muestra User asignado a USER_ID, EVENT_TS como marca de tiempo y REVENUE como medida." caption="El modelo de compra asigna User a USER_ID y registra eventos de ingresos." style="width:90%;" >}}

Cada métrica utiliza un sujeto para hacer coincidir los eventos con las exposiciones:

| Tipos de sujeto admitidos por el modelo SQL de una métrica | Sujeto seleccionado para una métrica recién agregada |
|---|---|
| Solo sujeto de aleatorización | Sujeto de aleatorización |
| Solo sujeto adicional | Sujeto adicional |
| Ambos sujetos | Sujeto de aleatorización |
| Ningún sujeto | La métrica no está disponible para su selección. |

Por ejemplo, una métrica de clics que solo admite {{< ui >}}Anonymous user{{< /ui >}} utiliza el sujeto de aleatorización. Una métrica de compra que solo admite {{< ui >}}User{{< /ui >}} utiliza el sujeto adicional. Una métrica que admite ambos utiliza {{< ui >}}Anonymous user{{< /ui >}} cuando se agrega por primera vez. Datadog no lo calcula dos veces.

Las métricas que ya están en el experimento mantienen su sujeto seleccionado si sigue siendo compatible. Para una métrica de proporción, tanto el numerador como el denominador deben admitir ese sujeto.

{{< img src="/experiments/concepts/identity_resolution/experiment-setup.png" alt="Configuración de un experimento en borrador con los roles de sujeto Anonymous user y User, ingresos por compra como métrica principal y clics de pago como métrica secundaria." caption="En este borrador, Anonymous user es el sujeto de aleatorización y User es el sujeto adicional. Los ingresos por compra y los clics de pago se seleccionan como métricas de decisión." style="width:90%;" >}}

### Inicie el experimento {#start-the-experiment}

1. Complete las asignaciones de variantes, la división de tráfico esperada y las fechas del experimento en la [configuración del experimento][6].
1. Haga clic en {{< ui >}}Create Experiment{{< /ui >}}. Datadog inicia el análisis utilizando el Exposure SQL Model y los Metric SQL Models.

Una vez completado el análisis, [revise los resultados del experimento][5]. Los eventos que coinciden a través del ID adicional contribuyen al resultado del sujeto de aleatorización original.

## Ejemplo: conecte una exposición anónima a una compra {#example-connect-an-anonymous-exposure-to-a-purchase}

Suponga que el Exposure SQL Model devuelve estas filas para `checkout_test`. Todas las marcas de tiempo en este ejemplo corresponden al mismo día y utilizan UTC.

| `ANONYMOUS_ID` | `USER_ID` | `ASSIGNED_TS` | `EXPERIMENT` | `VARIANT` |
|---|---|---|---|---|
| `anon_123` | `NULL` | `10:00:00` | `checkout_test` | `control` |
| `anon_123` | `user_456` | `10:05:00` | `checkout_test` | `control` |
| `anon_789` | `NULL` | `10:01:00` | `checkout_test` | `treatment` |

La segunda fila conecta `user_456` con `anon_123`. La primera exposición para `anon_123` sigue siendo `10:00:00`.

Un Metric SQL Model de compra asigna {{< ui >}}User{{< /ui >}} a `USER_ID` y devuelve:

| `USER_ID` | `EVENT_TS` | `REVENUE` |
|---|---|---:|
| `user_456` | `09:55:00` | 10 |
| `user_456` | `10:02:00` | 30 |
| `user_unlinked` | `10:10:00` | 15 |

### Atribución esperada {#expected-attribution}

Para una {{< ui >}}Sum of{{< /ui >}} métrica de compra con una ventana de observación que comienza en la exposición y termina después de `10:10:00`:

- La compra en `09:55:00` no contribuye a la {{< ui >}}Sum of{{< /ui >}} de compra porque precede a la exposición.
- La compra en `10:02:00` contribuye 30 a `anon_123` en el control. La atribución comienza en el momento de la exposición original, aunque el modelo muestra primero la relación de ID en `10:05:00`.
- `user_unlinked` no contribuye con eventos porque el modelo de exposición no contiene ninguna relación coincidente.
- `anon_789` permanece en la población del experimento sin eventos de compra atribuidos. Su {{< ui >}}Sum of{{< /ui >}} de compra es cero.

Este ejemplo ilustra la atribución de eventos, no una conclusión estadística basada en dos participantes.

## Relaciones faltantes o ambiguas {#missing-or-ambiguous-relationships}

Datadog resuelve las relaciones utilizando las exposiciones del experimento seleccionado dentro de su rango de fechas de exposición configurado:

| Relación en el modelo de exposición | Comportamiento |
|---|---|
| Un ID de aleatorización no tiene un ID adicional. | El participante permanece en la población pero no tiene eventos atribuidos para las métricas que requieren el ID adicional. |
| Un ID adicional aparece con varios ID de aleatorización. | Datadog selecciona el ID de aleatorización de la fila de exposición más temprana que contiene ese ID adicional. El ID adicional contribuye a un solo participante. |
| Varias relaciones candidatas tienen la misma marca de tiempo más antigua. | Datadog utiliza el ID de aleatorización para romper el empate de forma determinista. |
| El ID de aleatorización seleccionado estuvo expuesto a varias variantes y se excluye. | Datadog excluye sus relaciones en lugar de moverlas a otro participante. |
| Un ID de aleatorización tiene varios ID adicionales. | Los eventos de métricas de esos ID contribuyen al mismo sujeto de aleatorización. |

Para cuentas o dispositivos compartidos, verifique que estas reglas coincidan con la población que el experimento pretende medir.

Las relaciones actualizadas pueden cambiar la atribución histórica cuando se recalculan los resultados. Después de corregir los datos de exposición, [actualice los resultados del experimento][8] y verifíquelos de nuevo.

## Solución de problemas {#troubleshooting}

| Síntoma | Qué verificar |
|---|---|
| El sujeto adicional falta durante la configuración. | Confirme que el modelo SQL de exposición asigne ambos tipos de sujeto bajo {{< ui >}}Subject columns{{< /ui >}}. En {{< ui >}}Calculate metrics by{{< /ui >}}, haga clic en {{< ui >}}\+{{< /ui >}} para agregar el segundo selector. |
| Una métrica no está disponible o muestra una discrepancia en el tipo de sujeto. | Confirme que el Metric SQL Model admita un sujeto del experimento y utilice la misma conexión al almacén de datos. Para una métrica de razón, verifique los modelos del numerador y del denominador. |
| Faltan los eventos esperados de la métrica. | Obtenga una vista previa de las consultas de exposición y métricas. Verifique los valores de ID, la clave del experimento, las variantes, las fechas de análisis y la ventana de observación de la métrica. Conserve las filas de exposición sin coincidencia y mantenga la marca de tiempo de exposición original. |
| Un ID compartido contribuye a un participante inesperado. | Compare las filas de exposición que contienen ese ID. Verifique la marca de tiempo más antigua, los empates y si el participante seleccionado fue excluido por recibir múltiples variantes. |
| Los resultados no han cambiado después de corregir una relación. | [Actualice los resultados del experimento][8] después de que la salida del modelo incluya la relación corregida y luego revise los resultados completados. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/experiments/guide/connecting_a_data_warehouse/
[2]: /es/experiments/concepts/subject_types/
[3]: /es/experiments/defining_metrics/?tab=warehouse
[4]: /es/experiments/concepts/exposure_sql/
[5]: /es/experiments/reading_results/
[6]: /es/experiments/plan_and_launch_experiments/
[7]: /es/experiments/protocols/
[8]: /es/experiments/concepts/exposure_sql/#update-schedule