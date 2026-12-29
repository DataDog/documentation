---
description: Omita, etiquete o registre evaluaciones de AI guard en aplicaciones de
  Python con middleware.
title: Controle las evaluaciones con middleware
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

El middleware de AI guard le permite decidir en el código de Python qué solicitudes evalúa AI guard y ejecutar su propia lógica en torno a cada evaluación. Utilice middleware para omitir evaluaciones de tráfico en el que confíe, agregar etiquetas personalizadas a las evaluaciones o registrar los resultados de las evaluaciones. La política de AI guard para el servicio sigue decidiendo qué es inseguro y si AI guard bloquea las solicitudes inseguras.

## Versiones de SDK compatibles {#supported-sdk-versions}

El middleware es compatible con aplicaciones de Python instrumentadas con integraciones automáticas o manuales, o con el SDK. El middleware requiere `dd-trace-py` 4.17.0 o posterior.

Los SDK de Datadog para Node.js, Java y Ruby no admiten middleware.

## Registrar middleware {#register-middleware}

Registre el middleware al iniciar la aplicación, de modo que el middleware se ejecute en torno a cada evaluación posterior de AI guard.

Las clases de middleware se ejecutan en el orden de registro.

Los errores de middleware no interrumpen su aplicación. Si un hook genera una excepción, el SDK ignora la excepción y la registra en el nivel de depuración. Si `should_evaluate` genera una excepción, AI guard evalúa la solicitud.

**Antes de comenzar**: [Configure AI guard][1] para la aplicación.

1. Cree una subclase de `AIGuardMiddleware` y sobrescriba uno o más de sus hooks:

   | Hook | Cuándo se ejecuta | Utilice el hook para |
   | --- | --- | --- |
   | `should_evaluate(context)` | Antes de que comience la evaluación, antes de que AI guard cree el tramo. | Omita la evaluación devolviendo `False`. Cualquier otro valor de retorno, incluido `None`, permite que la evaluación se ejecute. |
   | `pre_evaluate(context)` | Dentro del tramo de AI guard, justo antes de la solicitud a AI guard. | Agregue etiquetas al tramo de AI guard o almacene valores para `post_evaluate`. |
   | `post_evaluate(context)` | Una vez, después de que finaliza la evaluación, ya sea que AI guard permita, deniegue o bloquee la solicitud, o que la solicitud falle. | Registre, cuente o etiquete el resultado. |

   Para conocer los valores que cada hook puede leer de `context`, consulte la sección [Atributos de hook](#hook-attributes).

1. Al iniciar la aplicación, registre una instancia de la clase de middleware con `register_middleware`:

   ```python
   from ddtrace.aiguard.middleware import AIGuardMiddleware, EvaluationDirection, register_middleware


   class InputOnly(AIGuardMiddleware):
       """Evaluate the messages sent to the model, not the model responses."""

       def should_evaluate(self, context):
           return context.request.direction is EvaluationDirection.INPUT


   register_middleware(InputOnly())
   ```

   Si utiliza LiteLLM Proxy, registre el middleware en el proceso del proxy, no en los agentes detrás del proxy. Defina el middleware en su propio módulo de Python que el proxy pueda importar, como un módulo en el `PYTHONPATH` del proxy. Luego, importe ese módulo desde el archivo `guardrails.py` que importa el guardrail de AI Guard. LiteLLM Proxy puede cargar `guardrails.py` más de una vez, pero Python importa su módulo solo una vez, por lo que el middleware se registra una sola vez:

   ```python
   # aiguard_middleware.py, on the proxy's PYTHONPATH
   from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


   class InputOnly(AIGuardMiddleware):
       ...


   register_middleware(InputOnly())
   ```

   ```python
   # guardrails.py
   import aiguard_middleware  # noqa: F401
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

No se puede anular el registro del middleware registrado. Para eliminar el middleware, elimine las llamadas a `register_middleware` de su código.

## Omita las evaluaciones para el tráfico confiable {#skip-evaluations-for-trusted-traffic}

Omita las evaluaciones del tráfico en el que confíe, como las llamadas a través de una integración o las solicitudes a una ruta interna.

<div class="alert alert-warning">Las solicitudes omitidas van al modelo sin una evaluación, y ningún tramo de AI guard registra las solicitudes omitidas. Omita solo las solicitudes en las que confíe.</div>

**Antes de comenzar**: [Registre el middleware](#register-middleware) en una aplicación de Python con `dd-trace-py` 4.17.0 o posterior.

1. Para omitir solicitudes, sobrescriba `should_evaluate` en una clase de middleware de modo que el método devuelva `False` para cada solicitud que se deba omitir y `True` para todas las demás solicitudes.

   Los valores en la sección [Atributos de hook](#hook-attributes) identifican cada solicitud, como `context.request.integration` para la integración o la ruta HTTP en `context.local_root_span`.

Después de que una clase de middleware omite una solicitud:

- Las llamadas del SDK devuelven una acción `ALLOW` con el motivo `skipped by middleware`, sin categorías de ataque ni hallazgos del Sensitive Data Scanner, y con los mensajes originales. Una solicitud omitida nunca llega a AI guard, por lo que no se aplica la ocultación de datos confidenciales. Si reenvía `result.messages` al modelo, este recibe los mensajes sin ocultar.
- Las clases de middleware registradas posteriormente no verifican la solicitud.
- No se ejecutan hooks `post_evaluate` para la solicitud.

Para confirmar qué solicitudes se omiten, consulte la sección [Verificar middleware](#verify-middleware).

Por ejemplo, esta clase de middleware omite las llamadas a través de la integración de LangChain y las solicitudes a la ruta `/internal/summarize`:

```python
from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware


class SkipInternalTraffic(AIGuardMiddleware):
    def should_evaluate(self, context):
        # Skip calls made through the LangChain integration.
        if context.request.integration == "langchain":
            return False
        # Skip requests served by an internal route.
        root = context.local_root_span
        if root is not None and root.get_tag("http.route") == "/internal/summarize":
            return False
        return True


register_middleware(SkipInternalTraffic())
```

## Etiquete y registre las evaluaciones {#tag-and-log-evaluations}

Asigne a las evaluaciones de las integraciones las mismas etiquetas personalizadas que a las llamadas del SDK y mantenga su propio registro de las evaluaciones que fallan o que AI guard no permite.

<div class="alert alert-info">El SDK no filtra las etiquetas que el middleware establece en el tramo de AI guard. Nunca establezca la clave <code>ai_guard</code> o las claves con el <code>ai_guard.</code> prefijo, porque esas claves hacen que la evaluación se presente incorrectamente en Datadog.</div>

**Antes de comenzar**: [Registre el middleware](#register-middleware) en una aplicación de Python con `dd-trace-py` 4.17.0 o posterior.

1. En una clase de middleware, sobrescriba uno o ambos de estos hooks:

   - **Para etiquetar evaluaciones**, sobrescriba `pre_evaluate` y establezca etiquetas en `context.ai_guard_span`. Si el valor de la etiqueta proviene de la solicitud de la aplicación, lea el valor de `context.local_root_span`.
   - **Para registrar resultados de evaluación**, sobrescriba `post_evaluate` y lea `context.result`. Cuando la solicitud falla, `context.result` es `None` y `context.error` contiene la excepción.

Para buscar evaluaciones por una etiqueta personalizada, consulte [Buscar evaluaciones por etiqueta personalizada][2].

Por ejemplo, esta clase de middleware copia una etiqueta de inquilino del tramo de la solicitud de la aplicación al tramo de AI guard y registra cada evaluación que falla o que AI guard no permite:

```python
import logging

from ddtrace.aiguard.middleware import AIGuardMiddleware, register_middleware

log = logging.getLogger(__name__)


class TenantTagging(AIGuardMiddleware):
    def pre_evaluate(self, context):
        root = context.local_root_span
        tenant = root.get_tag("tenant") if root is not None else None
        if tenant:
            context.ai_guard_span.set_tag("tenant", tenant)

    def post_evaluate(self, context):
        if context.result is None:
            log.warning("AI Guard evaluation failed: %s", context.error)
        elif context.result["action"] != "ALLOW":
            log.info(
                "AI Guard %s on %s %s: %s",
                context.result["action"],
                context.request.integration,
                context.request.target.value,
                context.result["reason"],
            )


register_middleware(TenantTagging())
```

## Verifique el middleware {#verify-middleware}

Verifique el middleware para confirmar que AI guard evalúa las solicitudes que espera y omite solo las solicitudes en las que confía. Las solicitudes omitidas no crean un tramo de AI guard, por lo que la verificación de configuración estándar no muestra las solicitudes omitidas.

**Antes de comenzar**: Para verificar las omisiones de integraciones automáticas o manuales, registre o cuente cada omisión en `should_evaluate`, justo antes de que el método devuelva `False`. Las integraciones no devuelven evaluaciones a su código, por lo que su propio registro o contador es el único registro de una omisión.

1. Envíe una solicitud que el middleware no omita y confirme que aparece el tramo de AI guard, como se describe en [Verificar la configuración][3].

   Si el middleware establece etiquetas, las etiquetas aparecen en el tramo de AI guard.

1. Envíe una solicitud que el middleware omita y confirme la omisión:

   - **Para llamadas al SDK**, confirme que el método evaluate devuelve la acción `ALLOW` con el motivo `skipped by middleware`.
   - **Para integraciones automáticas y manuales**, confirme que su registro o contador en `should_evaluate` registra la omisión.

## Atributos de hook {#hook-attributes}

Los atributos de hook describen de dónde proviene una solicitud, qué contiene la solicitud y cómo AI guard evaluó la solicitud, para que el middleware pueda decidir qué hacer con cada solicitud. Todos los hooks de una evaluación comparten el mismo objeto `AIGuardContext`.

| Atributo | Descripción | Disponible en |
| --- | --- | --- |
| `request.source` | `"sdk"` para una llamada de SDK. `"auto"` para una integración automática o una integración manual. | Todos los hooks |
| `request.integration` | La integración que activó la evaluación: `"openai"`, `"anthropic"`, `"langchain"`, `"strands"` o `"litellm"`. `"none"` para llamadas de SDK. | Todos los hooks |
| `request.direction` | `EvaluationDirection.OUTPUT` cuando el último mensaje proviene del asistente, `EvaluationDirection.INPUT` de lo contrario. | Todos los hooks |
| `request.target` | `EvaluationTarget.TOOL` para una llamada a una herramienta o el resultado de una herramienta, `EvaluationTarget.PROMPT` de lo contrario. | Todos los hooks |
| `request.messages` | La lista ordenada de mensajes a evaluar. No modifique la lista. | Todos los hooks |
| `local_root_span` | El tramo raíz local del seguimiento de la aplicación, como el tramo de solicitud HTTP o `None`. | Todos los hooks |
| `ai_guard_span` | El tramo de AI guard. `None` en `should_evaluate`, porque el tramo aún no existe. | `pre_evaluate`, `post_evaluate` |
| `result` | La evaluación que devolvió AI guard, incluso cuando la solicitud está bloqueada. `None` si la solicitud falló. No modifique el resultado. Cambiar el resultado solo modifica la evaluación que las llamadas al SDK devuelven a su código, pero no determina si AI guard bloquea la solicitud. | `post_evaluate` |
| `error` | La excepción que el método evaluate está a punto de lanzar: `AIGuardAbortError` cuando se bloquea la solicitud o `AIGuardClientError` cuando falla la solicitud. `None` de lo contrario. | `post_evaluate` |
| `state` | Un diccionario para compartir valores entre los hooks de una evaluación. | Todos los hooks |

[1]: /es/security/ai_guard/setup/
[2]: /es/security/ai_guard/setup/sdk/?prog_lang=python#find-evaluations-by-custom-tag
[3]: /es/security/ai_guard/setup/#verify