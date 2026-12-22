---
description: Agregue señales relacionadas a un caso existente en lugar de abrir un
  caso nuevo para cada señal.
further_reading:
- link: /security/notifications/#cases
  tag: Documentación
  text: Cree casos automáticamente con Notification Rules
- link: /security/cloud_siem/triage_and_investigate/investigate_security_signals/
  tag: Documentación
  text: Investigue las señales de seguridad
- link: /incident_response/work_management/settings/
  tag: Documentación
  text: Configuración de Case Management
private: true
title: Agrupar señales en casos
---
<div class="alert alert-info">La agrupación de señales está en vista previa.</div>

## Descripción general {#overview}

Cuando una [Regla de notificación][1] envía señales de seguridad a un proyecto de casos, Datadog crea un caso para cada señal. Si la misma detección se activa varias veces para el mismo usuario o dirección IP, usted obtiene casos duplicados sobre la misma actividad.

Con la agrupación de señales, Datadog primero busca señales relacionadas que ya estén asociadas a un caso. Si encuentra una, agrega la señal nueva a ese caso en lugar de crear uno nuevo.

La agrupación de señales tiene dos partes:

- **Las estrategias de agrupación** definen cuándo dos señales están relacionadas con la misma actividad. Usted configura las estrategias de agrupación una vez para su organización.
- **La creación automática de casos** utiliza las estrategias de agrupación que configuró para decidir con qué caso asociar una señal nueva.

Por ejemplo, una regla de detección agrupada por `@usr.id` se activa tres veces en una hora para el mismo usuario. Sin agrupación, usted obtiene tres casos. Con agrupación, usted obtiene un caso con tres señales asociadas a él.

## Estrategias de agrupación {#grouping-strategies}

Una estrategia de agrupación define cuándo las señales están relacionadas con la misma actividad.

### Detección repetida {#repeated-detection}

De forma predeterminada, Datadog proporciona la estrategia de detección repetida, que agrupa las señales que comparten todos los siguientes elementos:

- Regla de detección
- Versión de la regla
- Valores de agrupación (por ejemplo, el mismo `@usr.id` o `@network.client.ip`)

Datadog busca señales relacionadas en una ventana de tiempo, llamada lookback, antes de la nueva señal. Puede establecer el lookback en 1, 6, 24 o 48 horas. El valor predeterminado es 24 horas.

<div class="alert alert-info">
  <ul>
    <li>La detección repetida solo se aplica a las señales de detección de registros de Cloud SIEM que tienen valores de agrupación. Las señales sin valores de agrupación siempre obtienen su propio caso.</li>
    <li>Una nueva versión de una regla cuenta como una detección diferente porque puede coincidir con condiciones distintas. Las señales de antes y después de un cambio de regla no se agrupan juntas.</li>
  </ul>
</div>

## Activar la agrupación de señales {#turn-on-signal-grouping}

### Permisos {#permissions}

| Acción                                                | Permisos requeridos                       |
|-------------------------------------------------------|--------------------------------------------|
| Ver estrategias de agrupación                              | `Security Signals Read`                    |
| Cambiar la configuración de una estrategia de agrupación       | `Signal Grouping Strategies Write`         |
| Ver las estrategias utilizadas por la creación automática de casos   | `Cases Read` y `Security Signals Read`   |
| Seleccionar las estrategias utilizadas por la creación automática de casos | `Cases Write` y `Security Signals Write` |

Consulte [Role Based Access Control][3] para obtener más información.

### Configurar una estrategia de agrupación {#configure-a-grouping-strategy}

1. En Datadog, vaya a {{< ui >}}Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Grouping Strategies{{< /ui >}}.
1. Abra {{< ui >}}Repeated detection{{< /ui >}} y seleccione el lookback que desee.

### Seleccionar estrategias para la creación automática de casos {#select-strategies-for-automatic-case-creation}

1. En Datadog, vaya a la página de [Security cases settings][2] de Cloud SIEM.
1. Seleccione las estrategias de agrupación que utiliza la creación automática de casos y haga clic en {{< ui >}}Save{{< /ui >}}.

<div class="alert alert-info">
  <ul>
    <li>Si no tiene seleccionada una estrategia de agrupación, la creación automática de casos crea un caso para cada señal.</li>
    <li>Las estrategias seleccionadas se aplican a todos los proyectos de casos de su organización.</li>
    <li>Los cambios solo se aplican a las señales nuevas. Los casos existentes no cambian.</li>
  </ul>
</div>

## Cómo elige Datadog un caso {#how-datadog-picks-a-case}

Cuando se envía una señal nueva a un proyecto de casos, Datadog:

1. Ejecuta cada estrategia de agrupación seleccionada para encontrar señales relacionadas.
1. Observa los casos de esas señales relacionadas y mantiene los elegibles. Un caso elegible:
   - está en el mismo proyecto de casos,
   - tiene el estado {{< ui >}}Open{{< /ui >}} o {{< ui >}}In Progress{{< /ui >}},
   - no está archivado, eliminado ni fusionado en otro caso.
1. Agrega la nueva señal al caso elegible actualizado más recientemente. Si no existe ninguno, Datadog crea un caso nuevo.

Datadog también agrega las señales relacionadas que aún no están en un caso elegible. Las señales relacionadas que ya están en un caso elegible permanecen donde están.

Datadog sigue estas reglas:

- Los casos cerrados nunca se vuelven a abrir. Si el único caso relacionado está cerrado, Datadog crea un caso nuevo.
- Si la nueva señal ya está en un caso {{< ui >}}Open{{< /ui >}} o {{< ui >}}In Progress{{< /ui >}}, permanece en ese caso.
- Cuando un caso está lleno, Datadog crea un nuevo caso de continuación. Consulte [Límites](#limits).
- Agregar una señal no cambia el título, la prioridad ni el responsable del caso.
- [Signal Attachment Settings][4] sigue aplicándose a las señales agregadas a un caso.

## Límites {#limits}

| Límite | Valor |
| --- | --- |
| Lookback para detecciones repetidas | 1, 6, 24 o 48 horas. |
| Señales relacionadas por estrategia | Cada estrategia conserva las 100 señales relacionadas más recientes que encuentra en el lookback. |
| Señales por caso | La agrupación de señales agrega hasta 100 señales a un caso. Cuando un caso está lleno, Datadog crea un nuevo caso de continuación para las señales relacionadas restantes. |

El límite de señales por caso solo se aplica a la agrupación de señales. Todavía puede agregar más señales al caso de otras maneras.

## Vea por qué se agrupó una señal {#see-why-a-signal-was-grouped}

Cada caso que la creación automática de casos crea o actualiza tiene una entrada en su línea de tiempo. La entrada muestra la señal que activó la actualización, las estrategias de agrupación que se ejecutaron y lo que encontraron, y el resultado. Si una estrategia encontró más señales relacionadas que su límite, la entrada lo indica.

El resultado es uno de los siguientes:

| Resultado | Significado |
| --- | --- |
| No se seleccionó ninguna estrategia de agrupación | Datadog creó un caso para la señal. |
| La estrategia no aplica | A la señal le falta un valor que la estrategia necesita, como valores de agrupación o una versión de regla. Datadog creó un caso nuevo. |
| No se encontraron señales relacionadas | No se encontró ninguna señal relacionada en el lookback. Datadog creó un caso nuevo. |
| Caso nuevo con señales relacionadas | Se encontraron señales relacionadas, pero ninguna estaba en un caso elegible. Datadog creó un caso nuevo y las agregó. |
| Caso existente actualizado | Una señal relacionada estaba en un caso elegible. Datadog agregó la señal a ese caso. |
| El caso anterior está lleno | El caso elegible estaba lleno. Datadog creó un nuevo caso de continuación para las señales relacionadas restantes que encontró. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/notifications/rules/
[2]: https://app.datadoghq.com/security/configuration/siem/case-management
[3]: /es/account_management/rbac/
[4]: /es/security/cloud_siem/triage_and_investigate/investigate_security_signals/#manage-default-behavior-for-signals-and-security-cases