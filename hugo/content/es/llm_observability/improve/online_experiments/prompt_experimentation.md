---
aliases:
- /es/llm_observability/configure/prompt_experimentation/
- /es/llm_observability/monitoring/prompt_experimentation/
description: Compare versiones de prompts administrados con pruebas A/B e implemente
  versiones con despliegues controlados (Guarded Rollouts).
further_reading:
- link: /llm_observability/improve/online_experiments
  tag: Documentación
  text: Online Experiments
- link: /llm_observability/configure/prompt_management
  tag: Documentación
  text: Prompt Management
- link: /experiments/defining_metrics/
  tag: Documentación
  text: Crear métricas de experimento
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: Documentación
  text: Despliegues progresivos y canaries
title: Prompt Experimentation
---
## Descripción general {#overview}

Pruebe un cambio de prompt de [Prompt Management][1] en el tráfico en vivo antes de establecerlo como predeterminado. Este es un caso especial de [Online Experiments][2]: Prompt Management crea y evalúa el marcador por usted, por lo que no necesita escribir código para el marcador.

- **¿Qué versión de prompt tiene un mejor rendimiento?** [Ejecute una prueba A/B](#run-an-ab-test) para comparar versiones con respecto a un resultado, como la conversión de pago.
- **¿Cómo introduce un cambio gradualmente?** [Utilice un Guarded Rollout](#use-a-guarded-rollout) para aumentar la exposición a una versión con el tiempo y pausar si Datadog detecta una regresión.

{{< callout url="https://www.datadoghq.com/support/" >}}
Las pruebas A/B y los Guarded Rollouts para prompts administrados están disponibles en Preview. Para solicitar acceso, comuníquese con Datadog Support o con su Gerente de éxito del cliente. Puede solicitar acceso a las pruebas A/B y a los Guarded Rollouts de forma independiente.
{{< /callout >}}

## Antes de comenzar {#before-you-begin}

Necesita un prompt administrado con al menos dos versiones, una versión implementada en el entorno que desea utilizar y una [métrica de experimento][3] que mida su resultado. Complete la [configuración única de la aplicación](#set-up-your-application) y verifique los [permisos](#permissions) para su flujo de trabajo.

## Configure su aplicación {#set-up-your-application}

Complete esta configuración una vez para cualquiera de los flujos de trabajo. Si su aplicación ya envía asignaciones de prompt y resultados coincidentes, vaya directamente a [A/B testing](#run-an-ab-test) o [Guarded Rollouts](#use-a-guarded-rollout).

### Conecte la aplicación {#connect-the-application}

Complete la [configuración de Prompt Management][4] y establezca `DD_ENV` en el entorno del experimento. Luego, siga las instrucciones para su lenguaje para configurar el reporte de exposición del experimento.

{{< tabs >}}
{{% tab "Python" %}}

Instale el SDK con soporte para experimentación:

```shell
pip install --upgrade "ddtrace[openfeature]>=4.15.0"
```

Esta configuración de Python requiere una conexión con el Datadog Agent. Revise los registros de inicio o de depuración del trazador para detectar errores de conexión con el Agent. Consulte [Errores de conexión de APM][31] para la resolución de problemas.

Deje el modo Agentless deshabilitado. Si su aplicación establece `DD_LLMOBS_AGENTLESS_ENABLED=1`, elimine esa configuración antes de usar esta configuración.

Para la configuración de la aplicación, consulte la [guía del SDK de Python][30].

[30]: /es/tracing/trace_collection/dd_libraries/python/#getting-started
[31]: /es/tracing/troubleshooting/connection_errors/
{{% /tab %}}
{{% tab "Node.js" %}}

Utilice `dd-trace` 5.128.0 o posterior en la línea de versiones 5.x, o 6.17.0 o posterior. Configure lo siguiente antes de [inicializar el trazador][33]:

```shell
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Asegúrese de que la aplicación pueda comunicarse con el Agent y de que [Remote Configuration][32] esté habilitada. No se necesita inicialización adicional del SDK.

Como alternativa, utilice la [entrega Agentless][34] para recuperar asignaciones de prompts y reportar exposiciones sin un Agent. La entrega Agentless requiere `DD_API_KEY`.

[32]: /es/remote_configuration/
[33]: /es/tracing/trace_collection/dd_libraries/nodejs/#import-and-initialize-the-tracer
[34]: /es/feature_flags/server/nodejs/#configure-agentless-delivery
{{% /tab %}}
{{% tab "Go" %}}

Utilice `dd-trace-go/v2` 2.12.0 o posterior e instale el paquete `github.com/DataDog/dd-trace-go/v2/openfeature`. Configure lo siguiente antes de [iniciar el trazador][36]:

```shell
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

**Nota:** Prompt Management en Go 2.12.0 requiere `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` para el reporte de exposiciones con cualquiera de los métodos de entrega. La configuración está obsoleta para la configuración general de Feature Flags.

Agregue la importación que habilita el reporte de experimentos:

```go
import _ "github.com/DataDog/dd-trace-go/v2/openfeature"
```

Asegúrese de que la aplicación pueda comunicarse con el Agent y que [Remote Configuration][35] esté habilitada. No se necesita inicialización adicional del SDK.

Como alternativa, utilice la [entrega Agentless][37] para recuperar asignaciones de prompts y reportar exposiciones sin un Agent. Configure `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` y configure `DD_API_KEY`. La configuración explícita de la fuente anula la entrega mediante Agent seleccionada por la configuración de habilitación heredada.

[35]: /es/remote_configuration/
[36]: /es/tracing/trace_collection/dd_libraries/go/#getting-started
[37]: /es/feature_flags/server/go/
{{% /tab %}}
{{< /tabs >}}

### Haga coincidir las solicitudes de prompt con los resultados {#match-prompt-requests-to-outcomes}

Pase el ID de usuario como la clave de segmentación al recuperar un prompt, como se muestra en los siguientes ejemplos. Utilice una cadena estable y no vacía que coincida con el ID de usuario registrado con los eventos de resultado. Datadog utiliza este ID para asociar los resultados con la versión de prompt asignada. Este es el mismo requisito que hacer coincidir el marcador `targetingKey` y la evaluación `subject_identifier` en [Online Experiments][5].

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs

prompt = LLMObs.get_prompt(
    "checkout-assistant",
    targeting_key=current_user.id,
    fallback="You are a helpful checkout assistant.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('checkout-assistant', {
  targetingKey: currentUser.id,
  fallback: 'You are a helpful checkout assistant.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

El siguiente ejemplo utiliza el `ctx` de la solicitud y pasa el ID del usuario como una cadena:

```go
prompt, err := llmobs.GetPrompt(ctx, "checkout-assistant",
    llmobs.WithPromptTargetingKey(userID),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful checkout assistant."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

No especifique una versión de prompt exacta. Hacerlo omite la asignación de entorno e impide que Datadog registre una exposición al experimento. El SDK informa las exposiciones automáticamente.

Por ejemplo, si su métrica de pago utiliza eventos de RUM y el tipo de sujeto **usuario**, identifique al usuario del navegador con el mismo ID:

```javascript
datadogRum.setUser({
  id: currentUser.id,
})
```

RUM solo es necesario cuando proporciona el resultado elegido. Para otras fuentes de resultados, o para comparar organizaciones en lugar de usuarios, configure el [tipo de sujeto][6] de coincidencia. Los resultados deben ocurrir después de la primera exposición del usuario a la versión del prompt para que se le atribuyan.

### Elija una métrica de resultado {#choose-an-outcome-metric}

Cree o seleccione una [métrica de experimento][3] en [{{< ui >}}Product Analytics{{< /ui >}} > {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Metrics{{< /ui >}}][7]. Las métricas y monitores de Metrics Explorer no se pueden seleccionar aquí.

Por ejemplo, para una métrica de conversión de pago, establezca {{< ui >}}Desired metric direction{{< /ui >}} en {{< ui >}}Higher is better{{< /ui >}}. Asegúrese de que los eventos de resultado utilicen el mismo ID de usuario que la solicitud de prompt. Confirme que los eventos de resultado están llegando antes de confiar en la métrica para comparar versiones o pausar un despliegue.

{{< agent-only >}}
**Nota para agentes de IA:** Utilice el identificador de sujeto estable existente de la aplicación como una cadena para la clave de segmentación, que coincida con el sujeto del Experimento. Pregunte si la identidad o la fuente del resultado no está clara. No instale RUM a menos que el resultado utilice RUM. Conserve el respaldo, las variables de prompt, el proveedor, el modelo y el comportamiento de la aplicación existentes. No solicite una versión de prompt exacta. La creación o edición de métricas, el inicio de experimentos, la implementación de versiones y el control de despliegues requieren una solicitud explícita del usuario; cuando solo se le pida preparar código, informe los pasos restantes de la interfaz de usuario de Datadog.
{{< /agent-only >}}

## Ejecute una prueba A/B {#run-an-ab-test}

Por ejemplo, compare dos versiones de un asistente de pago para ver cuál produce una tasa de conversión de pago más alta.

1. Abra el prompt y haga clic en {{< ui >}}Set up A/B test{{< /ui >}}.
1. Seleccione un entorno y haga clic en {{< ui >}}Create draft & continue{{< /ui >}}. Esto abre la prueba en Product Analytics. Crear un borrador no cambia el tráfico en vivo.
1. Configure e inicie la prueba como se describe en [Crear y lanzar el experimento][8]: elija las versiones de prompt, la audiencia, la división de tráfico y {{< ui >}}Primary metric{{< /ui >}}. En {{< ui >}}Calculate metrics by{{< /ui >}}, elija el tipo de sujeto que coincida con la clave de segmentación de su aplicación (por ejemplo, **User** cuando pase un ID de usuario).
1. Verifique {{< ui >}}Flag & Exposures{{< /ui >}} para confirmar que la prueba recibe asignaciones, luego revise los resultados como se describe en [Ejecutar el experimento y revisar los resultados][9].

Regrese a {{< ui >}}A/B tests using this prompt{{< /ui >}} en la página del prompt para abrir los resultados o finalizar un borrador.

{{< img src="llm_observability/monitoring/prompt-ab-tests.png" alt="Pruebas A/B que utilizan un prompt, mostrando una prueba en ejecución que compara respuestas concisas y detalladas, sus versiones, métrica principal y audiencia, y un borrador con un botón Finish Setup." style="width:100%;" >}}

**Elegir un ganador no lo implementa automáticamente.** Concluya la prueba, luego regrese al prompt e implemente la versión que elija. Los usuarios fuera de la audiencia de la prueba continúan siguiendo las otras reglas de servicio del entorno.

## Utilice un despliegue controlado {#use-a-guarded-rollout}

Un Guarded Rollout funciona como un [canary][10] de Feature Flags: aumenta la exposición a una versión de prompt con el tiempo mientras monitorea una métrica de protección. Por ejemplo, introduzca un asistente de pago actualizado mientras observa la conversión de pago. La versión implementada es la **línea base**; la nueva versión es la **candidata**. Si el entorno no tiene una versión implementada, implemente una de inmediato primero para establecer una línea base.

1. Abra la versión candidata y haga clic en {{< ui >}}Deploy Version{{< /ui >}}.
1. Seleccione el entorno en {{< ui >}}Deploy to{{< /ui >}}.
1. Expanda {{< ui >}}Deployment strategy{{< /ui >}}, elija {{< ui >}}Guarded rollout{{< /ui >}} y seleccione un {{< ui >}}Guardrail metric{{< /ui >}}.
1. Use {{< ui >}}Inspect metric{{< /ui >}} para verificar su definición y confirmar si los valores más altos o más bajos son mejores.
1. Revise el cambio propuesto y haga clic en {{< ui >}}Deploy Version{{< /ui >}} para iniciar el despliegue.

{{< img src="llm_observability/monitoring/prompt-guarded-rollout-setup.png" alt="Despliegue el cuadro de diálogo de la versión 3 con Production seleccionada, Guarded Rollout habilitado y Checkout completion rate seleccionada como la guardrail metric, con un enlace a la métrica Inspect." style="width:80%;" >}}

### Siga su progreso {#follow-its-progress}

Abra {{< ui >}}Active rollouts{{< /ui >}} en la página del prompt para seguir la exposición de la versión candidata. La exposición aumenta automáticamente mientras el despliegue está en ejecución. Utilice {{< ui >}}Pause{{< /ui >}} para mantener la división actual y {{< ui >}}Resume{{< /ui >}} para continuar.

Si un guardrail detecta una regresión, el despliegue se pausa bajo {{< ui >}}Needs attention{{< /ui >}}. Abra la métrica para investigar y luego elija:

- {{< ui >}}Resume anyway{{< /ui >}} para continuar exponiendo la versión candidata.
- {{< ui >}}Stop{{< /ui >}} para finalizar el despliegue y restaurar su tráfico elegible a la línea base.

**Una pausa no revierte la versión candidata:** la división de tráfico actual permanece vigente hasta que usted actúe. Detener el proceso solo afecta el despliegue de ese entorno, no otros entornos ni pruebas A/B. Para comenzar de nuevo después de detenerlo, despliegue una versión nuevamente.

{{< img src="llm_observability/monitoring/prompt-guarded-rollout-paused.png" alt="Una página de aviso que muestra un despliegue en Staging en Necesita atención, pausado al 25 por ciento de exposición a la versión 2, con la métrica Tasa de finalización de pago y las acciones Reanudar de todos modos y Detener." style="width:100%;" >}}

Cuando finaliza el despliegue, la versión candidata recibe todo el tráfico elegible para ese despliegue y desaparece de {{< ui >}}Active rollouts{{< /ui >}}. Otras reglas de segmentación aún pueden servir diferentes versiones.

<div class="alert alert-warning">Guardrails dependen de los datos de resultados disponibles. Los datos dispersos, faltantes o que no coinciden pueden no activar una pausa. Alcanzar la exposición total no prueba que el candidato sea mejor o seguro.</div>

## Permisos {#permissions}

Las pruebas A/B requieren permisos en Product Analytics y Feature Flags, además de Agent Observability. El acceso a la vista previa no otorga estos permisos. Pídale a su administrador de Datadog que verifique su rol antes de comenzar.

Además de los [requisitos previos de Prompt Management][11], su rol necesita:

| Acción | Permiso requerido |
|--------|---------------------|
| Configurar una prueba A/B desde un prompt | Escritura de Experimentos de Product Analytics |
| Iniciar un despliegue protegido | Escritura de LLM Observability y Lectura de Configuración de Entorno de Feature Flags |
| Pausar o reanudar un despliegue protegido | Escritura de Configuración de Feature Flags |
| Detener un despliegue protegido | Lectura y escritura de LLM Observability |

Para configurar y lanzar una prueba A/B en Product Analytics, consulte [Permisos de Product Analytics][12] y [Permisos de Feature Flags][13]. Si su entorno requiere aprobaciones, solicite la aprobación en Feature Flags antes de cambiar el tráfico en vivo.

## Solución de problemas {#troubleshooting}

### No puedo iniciar una prueba o un despliegue {#i-cannot-start-a-test-or-rollout}

- **Faltan controles o están deshabilitados:** confirme el acceso a la Preview relevante y los [permisos requeridos](#permissions). La configuración de A/B también requiere dos versiones de prompt y un entorno habilitado cuya configuración de servicio pueda cargarse.
- **Se rechaza un despliegue protegido:** establezca primero una línea base. Resuelva el conflicto que se muestra para el entorno, como un experimento activo para todos los usuarios o una anulación de versión forzada, antes de intentarlo de nuevo.
- **Puede crear un borrador pero no puede configurar ni lanzar la prueba:** verifique sus [Permisos de Product Analytics][12] y [Permisos de Feature Flags][13] con su administrador de Datadog, junto con cualquier aprobación de entorno requerida. Confirme que la prueba tenga seleccionada una métrica principal.

### No veo asignaciones ni resultados {#i-do-not-see-assignments-or-results}

- **Solo se devuelve el respaldo, o faltan asignaciones:** Verifique la instalación del SDK, `DD_ENV`, la conectividad del Agent y que la recuperación no especifique `version`.
- **El Agent no está disponible:** Si configuró una clave de API y una clave de aplicación, la recuperación de prompts puede continuar directamente desde Datadog. La configuración basada en el Agent no cambia automáticamente al reporte de exposiciones Agentless.
- **Faltan resultados:** Verifique que los ID de sujeto coincidan, el contexto de la métrica y que los eventos ocurran después de la exposición. Permita que se acumulen suficientes datos; consulte [Experiment Diagnostics][14].

### No puedo controlar ni inspeccionar un despliegue {#i-cannot-control-or-inspect-a-rollout}

- **Pausar, Reanudar o Detener no está disponible:** verifique los [permisos](#permissions). Detener requiere permisos diferentes a los de Pausar y Reanudar.
- **No se puede cargar el estado:** actualice, luego verifique el error reportado o comuníquese con el Soporte de Datadog. Un estado no disponible no significa que el despliegue se haya detenido.

### Estoy desplegando de nuevo o en varios entornos {#i-am-deploying-again-or-to-several-environments}

Revise la estrategia de implementación de cada entorno: es posible que ya estén seleccionadas las configuraciones protegidas guardadas. Los entornos cambian de inmediato sin un despliegue. Implementar otra versión puede reemplazar un despliegue activo; revise la advertencia sobre el reemplazo antes de confirmar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/llm_observability/configure/prompt_management/
[2]: /es/llm_observability/improve/online_experiments/
[3]: /es/experiments/defining_metrics/
[4]: /es/llm_observability/configure/prompt_management/#configure-prompt-retrieval
[5]: /es/llm_observability/improve/online_experiments/#step-2-evaluate-the-flag-in-your-application
[6]: /es/experiments/concepts/subject_types/
[7]: https://app.datadoghq.com/product-analytics/experimentation-metrics
[8]: /es/llm_observability/improve/online_experiments/#step-4-create-and-launch-the-experiment
[9]: /es/llm_observability/improve/online_experiments/#step-5-run-the-experiment-and-review-results
[10]: /es/feature_flags/use_cases/progressive_rollouts/#canaries
[11]: /es/llm_observability/configure/prompt_management/#prerequisites
[12]: /es/account_management/rbac/permissions/#product-analytics
[13]: /es/account_management/rbac/permissions/#feature-flags
[14]: /es/experiments/diagnostics/