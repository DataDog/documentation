---
algolia:
  tags:
  - bits agent builder
  - agent builder
  - agents
  - agent observability
description: Utilice los seguimientos de Agent Observability para encontrar fallas
  recurrentes, fijar parámetros de herramientas repetidos y mover instrucciones condicionales
  a skills.
disable_toc: false
further_reading:
- link: /actions/agents/
  tag: Documentación
  text: Bits Agent Builder
- link: /llm_observability/guide/agent_monitoring/
  tag: Documentación
  text: Monitoreo de Agent
site_support_id: bits_agent_builder
title: Mejore los agentes utilizando sus seguimientos de ejecución
---
## Descripción general {#overview}

Cuando habilita el seguimiento en un agente, [Agent Observability][1] registra un *seguimiento* cada vez que se ejecuta el agente. Un seguimiento es un registro de una ejecución desde la entrada original hasta la respuesta final, incluyendo cada llamada a LLM y llamada a herramienta. Cada paso de un seguimiento es un *tramo*, que captura detalles como los parámetros de herramienta que pasó el agente y el resultado que recibió. Para obtener más información, consulte [Términos y conceptos de Agent Observability][5].

Esta guía muestra cómo utilizar los seguimientos, junto con las capacidades de mejora propias del agente, para encontrar patrones de falla, llamadas a herramientas innecesarias e instrucciones que consumen contexto sin ayudar en cada ejecución. Solucionar estos problemas hace que sus agentes existentes de Bits Agent Builder sean más confiables y eficientes.

## Antes de comenzar {#before-you-begin}

Habilite el seguimiento en el agente. Agent Observability registra seguimientos solo para las ejecuciones que ocurren después de que se habilita el seguimiento. Para habilitar el seguimiento, abra el agente en [Bits Agent Builder][3] y seleccione **Enable Tracing**. El seguimiento está incluido en Bits Agent Builder sin costo adicional.

Su agente también debe tener:

- Ejecuciones recientes que representen el uso real, con suficiente historial para distinguir el comportamiento recurrente de un problema único.
- Acceso a las [herramientas de seguimiento y tramos][2] de Datadog MCP Server para que pueda inspeccionar sus seguimientos. Si su configuración no habilita todas las herramientas de Datadog MCP Server, confirme que las herramientas de seguimiento y tramos estén habilitadas.
- Permiso de edición para su propia configuración, para que pueda proponer actualizaciones.

## Flujo de trabajo de mejora de agentes {#agent-improvement-workflow}

Datadog recomienda realizar mejoras pequeñas e iterativas en los agentes, centrándose en un patrón a la vez. Los cambios pequeños requieren menos esfuerzo para validarse y es menos probable que introduzcan comportamientos inesperados en otras partes.

Para mejorar los agentes de Bits Agent Builder, repita el siguiente flujo de trabajo regularmente:

1. [Revise los seguimientos e identifique un patrón](#step-1-review-traces-and-identify-a-pattern).
1. [Pídale al agente que proponga una solución](#step-2-ask-the-agent-to-propose-a-fix).
1. [Revise y apruebe el cambio](#step-3-review-and-approve-the-change).
1. [Valide el cambio](#step-4-validate-the-change).

## Paso 1: Revise los seguimientos e identifique un patrón {#step-1-review-traces-and-identify-a-pattern}

Revisar los seguimientos de ejecuciones exitosas y fallidas le ayuda a identificar comportamientos que se repiten en las ejecuciones, en lugar de problemas únicos.

Para revisar los seguimientos e identificar un patrón:

1. En [Bits Agent Builder][3], abra el agente y seleccione **View Agent Traces**. Los seguimientos del agente se abren en Agent Observability.
1. Abra seguimientos individuales tanto de ejecuciones exitosas como fallidas. Para cada seguimiento, inspeccione la entrada, la respuesta y la secuencia de llamadas a herramientas.
1. Identifique un patrón recurrente que abordar. La siguiente tabla enumera los patrones comunes y sus soluciones asociadas:

    | Patrón en los seguimientos | Solución |
    |---|---|
    | Ejecuciones fallidas, ejecuciones detenidas por barreras de seguridad o llamadas repetidas a la misma herramienta | [Corregir fallas recurrentes](#fix-recurring-failures) |
    | Herramientas que devuelven errores constantemente | [Corregir fallas recurrentes](#fix-recurring-failures) |
    | Parámetros que reciben el mismo valor en cada ejecución | [Fijar parámetros que nunca cambian](#pin-parameters-that-never-change) |
    | Rutas de ejecución largas que podrían simplificarse | [Fijar parámetros que nunca cambian](#pin-parameters-that-never-change) o [mover instrucciones condicionales a skills](#move-conditional-instructions-into-skills) |

## Paso 2: Pídale al agente que proponga una solución {#step-2-ask-the-agent-to-propose-a-fix}

Después de identificar un patrón, pídale al agente que examine sus propios seguimientos y proponga una solución. El agente busca en su historial de ejecución, inspecciona los seguimientos afectados e identifica el comportamiento repetido que causó el problema. Luego propone una actualización a su configuración.

Esta sección proporciona prompts de ejemplo para abordar problemas comunes. Utilice el prompt que coincida con el patrón que identificó.

### Corregir fallas recurrentes {#fix-recurring-failures}

Una falla recurrente es un problema que ocurre de la misma manera en múltiples ejecuciones. Entre los ejemplos se incluyen bucles atascados, ejecuciones detenidas por barreras de seguridad y llamadas a herramientas que siempre devuelven errores.

Por ejemplo, un agente podría intentar repetidamente leer un archivo desde una ruta obsoleta. Sus instrucciones le indican que siga reintentando la misma ruta y le prohíben buscar una alternativa. Juntas, esas instrucciones crean un bucle garantizado.

Para encontrar y corregir un bucle como este, pregúntele al agente:

```
Read your Agent Observability traces. Find any runs that ended in a stuck
loop, explain why they happened, and update your instructions to fix them.
```

En este ejemplo, el agente propone una corrección que:

- Corrige la ruta de archivo obsoleta
- Limita los reintentos a un intento adicional
- Indica al agente que busque en el repositorio cuando la ruta esperada falle
- Agrega una alternativa para casos en los que el archivo aún no se puede encontrar

Para otros tipos de fallas recurrentes, actualice el prompt de ejemplo con una descripción del patrón que encontró en sus seguimientos.

### Fijar parámetros que nunca cambian {#pin-parameters-that-never-change}

Fijar un parámetro establece su valor en la configuración de herramientas del agente en lugar de requerir que el agente proporcione el valor en cada ejecución.

Cuando un parámetro está fijado:

- El mismo valor se envía en cada llamada a esa herramienta.
- El agente ya no razona sobre qué pasar, lo que elimina tokens de cada ejecución y acorta la ruta de decisión.
- El agente no puede anular el valor, por lo que un argumento mal formado o incorrecto ya no es posible para ese parámetro.

Los seguimientos le indican qué parámetros vale la pena fijar, porque el historial de ejecución muestra qué valores nunca varían.

Para fijar parámetros, pregúntele al agente:

```
In your traces, which tool parameters do you always pass the same value?
Pin those as default parameters.
```

El agente revisa las llamadas a herramientas recientes, identifica parámetros con valores consistentes, verifica los esquemas de herramientas correspondientes y propone configuraciones de herramientas actualizadas.

También puede fijar parámetros usted mismo codificándolos directamente en el [panel de configuración de herramientas][4].

### Mover instrucciones condicionales a skills {#move-conditional-instructions-into-skills}

Los prompts de sistema extensos a menudo contienen procedimientos detallados que solo son relevantes para un subconjunto de solicitudes. Mantener esa guía en las instrucciones principales consume contexto en cada ejecución.

Para evitar consumir contexto en guías que la mayoría de las ejecuciones no necesitan, mueva los procedimientos especializados a [skills][6]. Las skills son conjuntos reutilizables de instrucciones y conocimiento de dominio que usted adjunta a un agente por separado de sus instrucciones principales. Entre los buenos candidatos para skills se incluyen:

- Procedimientos de investigación de servicios
- Instrucciones de búsqueda de configuración
- Análisis de solicitudes de extracción y pruebas
- Guía de escalamiento
- Conocimientos especializados sobre productos o dominios que se usan con poca frecuencia
- Los propios procedimientos de mantenimiento del agente

Para mover las instrucciones condicionales fuera de las instrucciones principales y llevarlas a skills, pregúntele al agente:

```
Which sections of your instructions are only needed for some questions?
Move them into skills, and replace each with one line saying when to load it.
```

El agente identifica procedimientos especializados, crea skills para ellos y reemplaza las instrucciones completas con reglas de enrutamiento cortas. Por ejemplo:

```
For questions asking why a service is erroring or whether the problem is
caused by a dependency, load the `acme-eng-help-service-erroring` skill
before calling other tools.
```

## Paso 3: Revise y apruebe el cambio {#step-3-review-and-approve-the-change}

Revise la evidencia que cita el agente y los cambios que propone. Seleccione **Accept** para aplicar la actualización o **Reject** para dejar el agente sin cambios.

Antes de aceptar, verifique lo siguiente, dependiendo del tipo de corrección:

- **Actualizaciones de instrucciones**: Confirme que el cambio aborda el comportamiento mostrado en los seguimientos y no es más amplio de lo necesario.
- **Parámetros fijados**: Debido a que un valor fijado se aplica a cada ejecución, verifique que cada uno sea verdaderamente universal. No fije valores que varíen según el entorno, el repositorio, el servicio, el usuario o el tipo de solicitud. Fijar valores no universales hace que el agente dé resultados incorrectos sin que se note en cualquier solicitud que necesite un valor diferente.
- **Skills**: Confirme que la identidad, el objetivo principal, las reglas de seguridad y el comportamiento universalmente aplicable del agente permanezcan en las instrucciones principales.

## Paso 4: Validar el cambio {#step-4-validate-the-change}

Después de aceptar los cambios propuestos, vuelva a ejecutar las solicitudes representativas, incluidas las entradas que fallaron anteriormente. Revise los nuevos traces en Agent Observability para confirmar que la mejora cambió la ruta de ejecución según lo previsto.

Por ejemplo, confirme que el Agent:

- Completa la tarea sin repetir las llamadas fallidas
- Utiliza los parámetros fijados correctamente
- Carga habilidades especializadas solo cuando son relevantes
- Genera una respuesta respaldada por evidencia
- Se detiene después de completar su objetivo
- Recurre a una alternativa o escala el caso cuando no puede verificar una respuesta

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/
[2]: /es/llm_observability/build_with_ai/mcp_server/#trace-and-span-tools
[3]: https://app.datadoghq.com/actions/agents
[4]: /es/actions/agents/#tools
[5]: /es/llm_observability/quickstart/terms/
[6]: /es/actions/agents/#skills