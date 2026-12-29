---
description: Aprenda cómo Datadog Feature Flags utiliza el contexto de evaluación
  y la clave de segmentación para evaluar flags para un sujeto.
further_reading:
- link: /feature_flags/concepts/targeting_rules
  tag: Documentación
  text: Reglas y filtros de segmentación
- link: /feature_flags/concepts/traffic_splitting
  tag: Documentación
  text: División de tráfico y aleatorización
- link: /feature_flags/client/
  tag: Documentación
  text: SDK del lado del cliente
- link: /feature_flags/server/
  tag: Documentación
  text: SDK del lado del servidor
title: Contexto de evaluación
---
## Descripción general {#overview}

Un **contexto de evaluación** es el conjunto de atributos que un SDK pasa a Datadog cuando evalúa un flag. Datadog Feature Flags utiliza el contexto de evaluación de [OpenFeature][1]: un mapa plano de atributos que describe al sujeto que se está evaluando, como un usuario, una sesión o un dispositivo. Las [reglas de segmentación][2] y los [despliegues porcentuales][3] leen estos atributos para decidir qué variante recibe un sujeto.

Sin un contexto de evaluación, el SDK aún puede evaluar flags booleanos de encendido/apagado. No puede encontrar coincidencias con las reglas de segmentación que filtran por atributos del sujeto ni producir una asignación de despliegue consistente para ese sujeto.

## La clave de segmentación {#the-targeting-key}

La `targetingKey` es el identificador principal en un contexto de evaluación. Por lo general, es un ID de usuario, ID de sesión o ID de dispositivo. Datadog utiliza la `targetingKey` para la [aleatorización determinista][3], de modo que el mismo sujeto siempre reciba la misma variante para un flag.

Utilice un identificador estable y consistente para el mismo sujeto en todas las sesiones. Para sujetos que no han iniciado sesión o son anónimos, utilice un identificador persistente, como un UUID almacenado en el almacenamiento local o `SharedPreferences`, en lugar de omitir la `targetingKey` o regenerarla en cada sesión.

## Atributos de contexto {#context-attributes}

Además de la `targetingKey`, un contexto de evaluación puede incluir atributos adicionales, como `user_role`, `country` o `tier`. Haga referencia a estos atributos en los [filtros][2] de las reglas de segmentación para controlar quién ve cada variante. Para conocer los límites de tamaño y recuento, consulte [Límites de atributos](#attribute-limits).

<div class="alert alert-warning">Datadog Feature Flags requiere que los atributos del contexto de evaluación sean valores primitivos planos: cadenas, números y booleanos. No se admiten objetos ni matrices anidados. Según el SDK, pueden hacer que fallen las solicitudes de asignación de flags y que los flags devuelvan sus valores predeterminados, o que se descarten los datos de exposición.</div>

### Límites de atributos {#attribute-limits}

Datadog aplica los siguientes límites a los atributos del contexto de evaluación. La evaluación de flags utiliza cada atributo en el contexto; estos límites afectan los datos de exposición y evaluación que Datadog almacena.

| Límite | Valor | Cuando se excede el límite |
|---|---|---|
| Atributos por contexto | 256 | Datadog conserva 256 atributos y descarta los demás de los datos de exposición y evaluación. |
| Longitud del valor del atributo de cadena | 256 caracteres | Datadog descarta el atributo de los datos de evaluación. Los datos de exposición lo mantienen. |
| Tamaño del evento, incluido el contexto de evaluación | 256 KB | El SDK del navegador descarta el evento. El SDK de Android descarta eventos de más de 512 KB y el SDK de iOS descarta eventos de más de 1 MB. Datadog descarta cualquier evento de más de 1 MB. |

Para evitar cadenas largas de formato libre y mantenerse dentro de estos límites, incluya solo los atributos a los que hace referencia en las reglas de segmentación o que necesita para el análisis.

### Ejemplo de contexto de evaluación {#example-evaluation-context}

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: 'user-123',
  user_role: 'admin',
  country: 'US',
  tier: 'premium',
};
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
from openfeature.evaluation_context import EvaluationContext

eval_ctx = EvaluationContext(
    targeting_key="user-123",
    attributes={
        "user_id": "user-123",
        "user_role": "admin",
        "country": "US",
        "tier": "premium",
    },
)
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
evalCtx := openfeature.NewEvaluationContext(
    "user-123",
    map[string]interface{}{
        "user_id":   "user-123",
        "user_role": "admin",
        "country":   "US",
        "tier":      "premium",
    },
)
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

## Contexto del lado del cliente frente al del servidor {#client-side-vs-server-side-context}

Los SDK del lado del cliente y del servidor establecen el contexto de evaluación de manera diferente:

- **Los SDK del lado del cliente** mantienen un único contexto de evaluación global para la instancia del SDK. Establézcalo una vez durante la inicialización, luego llame a `OpenFeature.setContext()` para actualizarlo cuando los atributos del sujeto cambien, como después de que un usuario inicie sesión. Todas las evaluaciones de flags posteriores utilizan el contexto actualizado.
- **Los SDK del lado del servidor** no mantienen un contexto global. Cree un contexto de evaluación para cada solicitud entrante, basado en el usuario o la sesión actual, y páselo explícitamente a cada llamada de evaluación de un flag para esa solicitud. Reutilice el mismo objeto de contexto en las evaluaciones dentro de una solicitud y solo vuelva a crearlo si los atributos del sujeto cambian.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/evaluation-context
[2]: /es/feature_flags/concepts/targeting_rules/
[3]: /es/feature_flags/concepts/traffic_splitting/