---
aliases:
- /es/guides/composite_monitors
- /es/monitors/monitor_types/composite
- /es/monitors/create/types/composite/
- /es/monitors/guide/create-monitor-dependencies/
- /es/monitors/faq/can-i-create-monitor-dependencies
description: Alertar sobre una expresión que combina varios monitores
further_reading:
- link: /monitors/guide/composite_use_cases
  tag: Documentación
  text: Casos de uso de monitores composite
- link: /monitors/notify/
  tag: Documentación
  text: Configure las notificaciones de seguimiento
- link: /monitors/downtimes/
  tag: Documentación
  text: Programe un tiempo de inactividad para silenciar un seguimiento
- link: /monitors/status/
  tag: Documentación
  text: Verifique el estado de su seguimiento.
title: Monitor composite
---
## Descripción general {#overview}

Los monitores composite combinan monitores individuales en un solo monitor para definir condiciones de alerta más específicas.

Elija monitores existentes para crear un monitor composite, por ejemplo: monitor `A` y monitor `B`. Luego, establezca una condición de activación mediante operadores booleanos, como `A && B`. El monitor composite se activa cuando los monitores individuales tienen simultáneamente valores que hacen que la condición de activación del monitor composite sea verdadera.

{{< img src="monitors/monitor_types/composite/overview.jpg" alt="ejemplo de composite" style="width:80%;">}}

Para fines de configuración, un monitor composite es independiente de sus monitores constituyentes. La política de notificaciones de un monitor composite puede modificarse sin afectar a las políticas de sus monitores constituyentes, y viceversa. Además, eliminar un monitor composite no elimina los monitores constituyentes. Un monitor composite no es propietario de otros monitores; solo utiliza sus resultados. Asimismo, muchos monitores composite pueden hacer referencia al mismo monitor individual.

**Notas**

- Los términos `individual monitors`, `constituent monitors` y `non-composite monitors` se refieren a los monitores utilizados por un monitor composite para calcular su estado.
- Los resultados composite requieren agrupaciones comunes. Si elige monitores que no tienen agrupaciones comunes, es posible que los monitores seleccionados en la expresión no generen un resultado composite.
- Los monitores composite no pueden basarse en otros monitores composite.

## Creación de un seguimiento {#monitor-creation}

Para crear un [monitor composite][1] en Datadog, utilice la navegación principal: {{< ui >}}Monitors{{< /ui >}} --> {{< ui >}}New Monitor{{< /ui >}} --> {{< ui >}}Composite{{< /ui >}}.

### Seleccione los monitores y establezca las condiciones de activación {#select-monitors-and-set-triggering-conditions}

#### Seleccione los monitores {#select-monitors}

Elija hasta **10** monitores individuales para usar en un monitor composite. Los monitores pueden ser de diferentes tipos de alerta (alertas simples, alertas múltiples o una combinación de ambas). Ningún monitor individual puede ser, por sí mismo, un monitor composite. Después de elegir su primer monitor, la interfaz de usuario muestra su tipo de alerta y su estado actual.

Si elige un monitor de alerta múltiple, la interfaz de usuario muestra la cláusula de agrupación del monitor y cuántas fuentes únicas están informando actualmente, por ejemplo: `Returns 5 host groups`. Cuando combina monitores de alerta múltiple, esta información le ayuda a elegir monitores que se emparejan naturalmente.

{{< img src="monitors/monitor_types/composite/composite_example.jpg" alt="ejemplo de composite"style="width:80%;">}}

Debe elegir monitores que tengan los mismos grupos. De lo contrario, la interfaz de usuario le advierte que dicho monitor composite podría no activarse nunca:

{{< img src="monitors/monitor_types/composite/composite_common_group.jpg" alt="grupos comunes del monitor composite" style="width:80%;">}}


Incluso si elige monitores de alerta múltiple con los mismos grupos, es posible que aún vea un `Group Matching Error` si los monitores no tienen fuentes que proporcionen datos en común (también llamadas agrupaciones comunes). Si no hay fuentes que proporcionen datos en común, Datadog no puede calcular un estado para el monitor composite y este nunca se activa. Sin embargo, usted _puede_ ignorar la advertencia y crear el monitor de todos modos. Para obtener más detalles, consulte [Cómo seleccionan los monitores composite las fuentes que proporcionan datos en común](#select-monitors-and-set-triggering-conditions).

Cuando selecciona un segundo monitor que no causa una advertencia, la interfaz de usuario completa el campo {{< ui >}}Trigger when{{< /ui >}} con la condición de activación predeterminada `a && b` y muestra el estado del monitor composite propuesto.

#### Establezca las condiciones de activación {#set-triggering-conditions}

En el campo {{< ui >}}Trigger when{{< /ui >}}, escriba la condición de activación deseada utilizando operadores booleanos, haciendo referencia a los monitores individuales por sus etiquetas en la forma `a`, `b`, `c`, etc. Utilice paréntesis para controlar la precedencia de los operadores y crear condiciones más complejas.

Las siguientes son todas condiciones de activación válidas:

```text
!(a && b)
a || b && !c
(a || b) && (c || d)
```

#### Condiciones de alerta avanzadas {#advanced-alert-conditions}

##### Sin datos {#no-data}

Elija qué sucede cuando el monitor composite está en un estado sin datos:

- {{< ui >}}Show last known status{{< /ui >}}: El monitor composite mantiene su último estado conocido.
- {{< ui >}}Show NO DATA{{< /ui >}}: El estado del monitor composite se establece en `No Data`.
- {{< ui >}}Show NO DATA and notify{{< /ui >}}: El estado del monitor composite se establece en `No Data` y se envía una notificación.

Estas opciones solo se aplican cuando la condición de activación se evalúa como `No Data`. Para obtener más información, consulte la sección [Cálculo de condiciones de activación](#computing-trigger-conditions).

Para que un monitor composite detecte la falta de datos de un monitor individual, la [opción de falta de datos][5] del monitor individual debe establecerse en {{< ui >}}Show NO DATA{{< /ui >}} o {{< ui >}}Show NO DATA and notify{{< /ui >}}. Seleccione {{< ui >}}Show NO DATA{{< /ui >}} si no desea que el monitor individual envíe su propia notificación.

<div class="alert alert-info">Si el monitor individual utiliza la opción heredada <code>notify_no_data</code> en lugar de <code>on_missing_data</code>, establezca <code>notify_no_data</code> a <code>true</code>.</div>

##### Otras opciones {#other-options}

Para obtener instrucciones detalladas sobre las opciones de alerta avanzadas (resolución automática, etc.), consulte la página de [Configuración de monitores][2].

### Notifications {#notifications}

Para obtener instrucciones sobre el uso de variables de plantilla de los monitores que componen un monitor composite en sus notificaciones, consulte [variables del monitor composite][4]. Para obtener instrucciones detalladas sobre la sección {{< ui >}}Configure notifications and automations{{< /ui >}}, consulte la página de [Notifications][3].

### API {#api}

Al usar la API, la consulta de un monitor composite se define en términos de sus submonitores mediante IDs de monitor.

Por ejemplo, dos monitores no composite tienen las siguientes consultas e IDs:

```text
"avg(last_1m):avg:system.mem.free{role:database} < 2147483648" # Monitor ID: 1234
"avg(last_1m):avg:system.cpu.system{role:database} > 50" # Monitor ID: 5678
```

La consulta de un monitor composite que combina los monitores anteriores podría ser `"1234 && 5678"`, `"!1234 || 5678"`, etc.

## Cómo funcionan los monitores composite {#how-composite-monitors-work}

Esta sección utiliza ejemplos para mostrar cómo se calculan las condiciones de activación y la cantidad de alertas que puede recibir en diferentes escenarios.

### Cálculo de condiciones de activación {#computing-trigger-conditions}

Existen 4 estados diferentes que puede tener un monitor composite y 3 de ellos se consideran dignos de alerta:

| Estado    | Digno de alerta         |Gravedad           |
|-----------|----------------------|-------------------|
| `Alert`   | Verdadero                 |4 (más grave)    |
| `Warn`    | Verdadero                 |3                  |
| `No Data` | Verdadero                 |2                  |
| `Ok`      | Falso                |1 (menos grave)   |

Los operadores booleanos utilizados (`&&`, `||`, `!`) operan sobre la condición de alerta del estado del monitor composite.

* Si `A && B` requiere una alerta, el resultado es el estado **menos** grave entre A y B.
* Si `A || B` requiere una alerta, el resultado es el estado **más** grave entre A y B.
* Si `A` es `No Data`, `!A` es `No Data`
* Si `A` requiere una alerta, `!A` es `OK`
* Si `A` no requiere una alerta, `!A` es `Alert`

Considere un monitor composite que utiliza dos monitores individuales: `A` y `B`. La siguiente tabla muestra el estado resultante del monitor composite dada la condición de activación (`&&` o `||`), y los diferentes estados de sus monitores individuales (se indica con T o F si requieren una alerta):

| Monitor A   | Monitor B   | Condición   | Notify No Data   | Estado del composite | ¿Alerta activada? |
|-------------|-------------|-------------|------------------|------------------|------------------|
| Alerta (T)   | Warn (T)    | `A && B`    |                  | Warn (T)         | {{< X >}}        |
| Alerta (T)   | Warn (T)    | `A \|\| B`  |                  | Alerta (T)        | {{< X >}}        |
| Alerta (T)   | Ok (F)      | `A && B`    |                  | OK (F)           |                  |
| Alerta (T)   | Ok (F)      | `A \|\| B`  |                  | Alerta (T)        | {{< X >}}        |
| Warn (T)    | Ok (F)      | `A && B`    |                  | OK (F)           |                  |
| Warn (T)    | Ok (F)      | `A \|\| B`  |                  | Warn (T)         | {{< X >}}        |
| No Data (T) | Warn (T)    | `A && B`    | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | Warn (T)    | `A \|\| B`  | True             | Warn (T)         | {{< X >}}        |
| No Data (T) | Warn (T)    | `A && B`    | False            | Last known       |                  |
| No Data (T) | Warn (T)    | `A \|\| B`  | False            | Warn (T)         | {{< X >}}        |
| No Data (T) | OK (F)      | `A && B`    | False            | OK (F)           |                  |
| No Data (T) | OK (F)      | `A \|\| B`  | False            | Last known       |                  |
| No Data (T) | OK (F)      | `A && B`    | True             | OK (F)           |                  |
| No Data (T) | OK (F)      | `A \|\| B`  | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | No Data (T) | `A && B`    | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | No Data (T) | `A \|\| B`  | True             | No Data (T)      | {{< X >}}        |

**Nota**: Cuando el composite tiene `notify_no_data` establecido en false y el resultado de la evaluación de los submonitores debería dar lugar a un estado `No Data` para el composite, este utiliza en su lugar el último estado conocido.

### Composites y tiempos de inactividad {#composites-and-downtimes}

Un monitor composite y sus monitores individuales son independientes entre sí.

#### Tiempo de inactividad en un monitor composite {#downtime-on-a-composite-monitor}

Considere un monitor composite `C` que consta de dos monitores individuales con la condición `A || B`. Crear un tiempo de inactividad en el monitor composite suprimirá las notificaciones solo de `C`.

Si el monitor `A` o el monitor `B` notifican a servicios o equipos en sus respectivas configuraciones de monitor, el tiempo de inactividad en el composite `C` no silencia ninguna notificación causada por `A` o `B`. Para silenciar las notificaciones de `A` o `B`, establezca un tiempo de inactividad en esos monitores.

#### Tiempo de inactividad en un monitor individual utilizado en un monitor composite {#downtime-on-an-individual-monitor-used-in-a-composite-monitor}

Crear un tiempo de inactividad en un monitor individual `A`, que se utiliza dentro de un monitor composite, no silencia el monitor composite.

Por ejemplo, un tiempo de inactividad silencia el monitor `A`, específicamente su grupo `env:staging`. Una vez que el grupo `env:staging` alcanza un estado que merece una alerta, la notificación proveniente del monitor individual se suprime mientras el monitor composite envía una notificación de alerta.

### Cantidad de alertas {#number-of-alerts}

La cantidad de alertas que recibe depende del tipo de alerta del monitor individual.
Si todos los monitores individuales son de alerta simple, el monitor composite también tiene un tipo de alerta simple. El monitor composite activa una única notificación cuando las consultas para `A` y `B` están todas `true` al mismo tiempo.

Si incluso un monitor individual es de alerta múltiple, entonces el monitor composite también es de alerta múltiple. _Cuántas_ alertas puede enviar a la vez depende de si el monitor composite utiliza uno o varios monitores de alerta múltiple.


### Fuentes de informes comunes {#common-reporting-sources}

Los monitores composite que utilizan muchos monitores de alerta múltiple solo consideran las *fuentes de informes comunes* de los monitores individuales.

**Ejemplo de alerta múltiple**

Considere un escenario donde el monitor `A` y el `B` son de alerta múltiple y están agrupados por servidor.

* Los servidores desde `host:web01` hasta `host:web05` están informando para el monitor `A`.
* Los servidores desde `host:web04` hasta `host:web09` están informando para el monitor `B`.

El monitor composite _solo_ considera las fuentes comunes (`web04` y `web05`). Se pueden recibir hasta dos alertas en un ciclo de evaluación.

**Valor de grupo común con diferentes nombres de grupo**

Los monitores composite solo observan los *valores* de las etiquetas (`web04`), no las *claves* de las etiquetas (`host`).
Si el ejemplo anterior incluyera un monitor de alerta múltiple `C` agrupado por `service` con una única fuente de informes, `service:web04`, entonces el monitor composite consideraría que `web04` es la única fuente de informes común entre `A`, `B` y `C`.

**Agrupación de un monitor por dos o más dimensiones**

En el caso de un monitor de alerta múltiple dividido por dos o más etiquetas, un grupo del monitor corresponde a la combinación completa de etiquetas.
Por ejemplo, si el monitor `1` es de alerta múltiple por `device,host` y el monitor `2` es de alerta múltiple por `host`, un monitor composite puede combinar el monitor `1` y el monitor `2`.

{{< img src="monitors/monitor_types/composite/multi-alert-1.png" alt="redacción de notificación" style="width:80%;">}}

Sin embargo, considere el monitor `3`, de alerta múltiple por `host,url`. Es posible que el monitor `1` y el monitor `3` no creen un resultado composite porque las agrupaciones son demasiado diferentes:
{{< img src="monitors/monitor_types/composite/multi-alert-2.png" alt="redacción de notificación" style="width:80%;">}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/create/composite
[2]: /es/monitors/configuration/#advanced-alert-conditions
[3]: /es/monitors/notify/
[4]: /es/monitors/notify/variables/?tab=is_alert#composite-monitor-variables
[5]: /es/monitors/configuration/#no-data