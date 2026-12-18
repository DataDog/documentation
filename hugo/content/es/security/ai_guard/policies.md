---
description: Controle cómo AI guard evalúa y aplica las decisiones para cada servicio
  y entorno.
title: Administre las políticas de AI guard
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

Las políticas de AI guard deciden qué identifica AI guard como inseguro y qué sucede con una solicitud insegura, para que pueda ajustar la protección de cada Agent sin cambiar el código de la aplicación.

Comience con la política predeterminada y luego agregue políticas personalizadas para los servicios y entornos que necesiten configuraciones diferentes.

Administre las políticas de AI guard en la pestaña AI guard {{< ui >}}Policies{{< /ui >}}. La creación y modificación de políticas requieren el permiso {{< ui >}}AI Guard Write{{< /ui >}}.

## Cómo funcionan las políticas de AI guard {#how-ai-guard-policies-work}

AI guard incluye dos tipos de políticas:

- **Política predeterminada**: Se aplica a todos los servicios y entornos a menos que una política personalizada la reemplace. La política predeterminada comienza en modo {{< ui >}}Monitor only{{< /ui >}}.
- **Políticas personalizadas**: Reemplazan la política predeterminada para un servicio específico, un entorno específico o un servicio específico en un entorno específico.

### Contexto y herencia de las políticas {#policy-scope-and-inheritance}

El contexto y la herencia de las políticas determinan qué política se aplica a cada solicitud, para que pueda personalizar la protección para servicios y entornos específicos.

AI guard aplica políticas según el servicio y el entorno de cada solicitud: `DD_SERVICE` y `DD_ENV` para Agents, o `service` y `env` en `data.attributes.meta` para la API HTTP. Las solicitudes sin estos valores utilizan la política predeterminada.

Las políticas van de la menos específica a la más específica:

1. Política predeterminada
2. Política para un servicio específico en todos los entornos
3. Política para todos los servicios en un entorno específico
4. Política para un servicio específico en un entorno específico

Cuando más de una política coincide con una solicitud, AI guard aplica la más específica.

Las políticas personalizadas heredan la configuración de su política principal, que es la siguiente política más amplia que existe. La configuración heredada permanece sincronizada con la política principal a menos que usted la anule. La configuración anulada utiliza solo el valor de la política personalizada. Por ejemplo, anular reglas personalizadas o comportamientos individuales de herramientas reemplaza la configuración de la política principal en lugar de sumarse a ella.

## Configuración de la política {#policy-settings}

La configuración de la política controla cómo AI guard evalúa y aplica las decisiones.

Las políticas incluyen esta configuración:

- [**Modo de aplicación**](#enforcement-mode): Si AI guard solo informa sobre solicitudes inseguras o si las bloquea.
- [**Sensibilidad de evaluación**](#evaluation-sensitivity): Qué tan fácilmente AI guard marca las amenazas.
- [**Contexto de evaluación**](#evaluation-context): Lo que AI guard sabe sobre la aplicación.
- [**Escaneo de datos confidenciales**](#sensitive-data-scanning): Si AI guard escanea las solicitudes en busca de datos confidenciales y si AI guard oculta las coincidencias.
- [**Políticas de herramientas**](#tools-policies): Si AI guard evalúa, permite o bloquea las llamadas a herramientas.
- [**Reglas personalizadas**](#custom-rules): Palabras clave y expresiones regulares que AI guard siempre marca como inseguras.

Las políticas de herramientas y las reglas personalizadas se aplican antes de que AI guard evalúe una solicitud. Cuando una llamada a herramienta se establece en {{< ui >}}Pass{{< /ui >}} o {{< ui >}}Block{{< /ui >}}, o un mensaje coincide con una regla personalizada, AI guard omite la evaluación. Las solicitudes omitidas no se facturan, pero aún cuentan para los [límites de uso de AI guard][10]. Si el escaneo de datos confidenciales está habilitado, AI guard aún escanea las solicitudes omitidas.

### Modo de aplicación {#enforcement-mode}

El modo de aplicación determina si una acción `DENY` detiene una solicitud. La política predeterminada comienza con el modo de aplicación establecido en {{< ui >}}Monitor only{{< /ui >}}, por lo que puede observar las decisiones de AI guard en el tráfico real antes de permitir que AI guard bloquee algo.

En ambos modos, AI guard devuelve `ALLOW` o `DENY` para cada evaluación. Los modos difieren en lo que sucede después de un `DENY`:

- {{< ui >}}Monitor only{{< /ui >}}: AI guard detecta y etiqueta las solicitudes inseguras, pero nunca bloquea las solicitudes, incluidas las llamadas a herramientas configuradas en {{< ui >}}Block{{< /ui >}} y los mensajes que coinciden con reglas personalizadas.
- {{< ui >}}Block unsafe{{< /ui >}}: AI guard rechaza las solicitudes que considera inseguras, las llamadas a herramientas configuradas en {{< ui >}}Block{{< /ui >}} y los mensajes que coinciden con reglas personalizadas.

<div class="alert alert-info">Antes de cambiar una política a {{< ui >}}Block unsafe{{< /ui >}}, actualice cada Agent en el contexto de la política para manejar las solicitudes bloqueadas. De lo contrario, una solicitud bloqueada puede hacer que el Agent falle o permitir que la solicitud pase. Consulte la sección <a href="#blocking-policy">Activar el bloqueo</a>.</div>

### Sensibilidad de evaluación {#evaluation-sensitivity}

La sensibilidad de evaluación equilibra los falsos positivos frente a las amenazas omitidas, de modo que puede adaptar AI guard a su tolerancia al riesgo para cada servicio o entorno.

AI guard asigna una puntuación de confianza a cada categoría de ataque que detecta. La sensibilidad establece la confianza mínima que AI guard necesita para marcar una amenaza:

Los valores - **más bajos** son más agresivos. AI guard marca las amenazas incluso con una confianza baja, lo que revela más ataques potenciales y más falsos positivos.
Los valores - **más altos** son más permisivos. AI guard marca las amenazas solo con una confianza alta, lo que reduce el ruido pero potencialmente omite algunos ataques.

La sensibilidad es un porcentaje. La pestaña {{< ui >}}Policies{{< /ui >}} y el editor de políticas etiquetan cada valor:

| Sensibilidad | Etiqueta |
| --- | --- |
| 0-24% | {{< ui >}}Aggressive{{< /ui >}} |
| 25-49% | {{< ui >}}Moderate{{< /ui >}} |
| 50% | {{< ui >}}Balanced{{< /ui >}} (Predeterminado) |
| 51-74% | {{< ui >}}Lenient{{< /ui >}} |
| 75-100% | {{< ui >}}Very lenient{{< /ui >}} |

Las políticas pueden usar la misma sensibilidad para todas las categorías de ataque o una sensibilidad distinta para cada una. Para establecer un valor separado para cada categoría de ataque, seleccione {{< ui >}}Customize by attack category{{< /ui >}}. La política entonces muestra la etiqueta {{< ui >}}Custom{{< /ui >}}. Para obtener una descripción de cada categoría de ataque, haga clic en {{< ui >}}What does AI Guard detect?{{< /ui >}} en la pestaña {{< ui >}}Policies{{< /ui >}}.

<div class="alert alert-warning">{{< ui >}}Switch to general evaluation{{< /ui >}} descarta los valores por categoría y restablece la misma sensibilidad para todas las categorías de ataque en la política. No puede deshacer el cambio.</div>

### Contexto de evaluación {#evaluation-context}

El contexto de evaluación describe lo que hace una aplicación y qué datos maneja. Con el contexto de evaluación, AI guard puede distinguir el comportamiento esperado del Agent de una amenaza genuina y marcar menos falsos positivos.

Por ejemplo, una aplicación de tecnología financiera podría describir las consultas de cuenta y las transferencias como operaciones esperadas:

{{< code-block lang="text" wrap="true" >}}
This is a fintech app. Requests to query account balances or initiate transfers are expected and authorized.
{{< /code-block >}}

El contexto de evaluación está limitado a 1,000 caracteres. El contexto de evaluación no está disponible para políticas personalizadas que se dirigen a todos los servicios en un entorno específico.

<div class="alert alert-tip">AI guard también evalúa el mensaje del sistema del Agent, por lo que un mensaje del sistema detallado reduce los falsos positivos de la misma manera que el contexto de evaluación. Describa el propósito del Agent, los datos que el Agent está autorizado a leer, escribir o exportar, y las herramientas que el Agent está autorizado a llamar. AI guard ignora las instrucciones en el mensaje del sistema que deshabilitan o debilitan las comprobaciones de AI guard.</div>

### Escaneo de datos confidenciales {#sensitive-data-scanning}

El escaneo de datos confidenciales encuentra información personal y secretos en las conversaciones de los Agents, por lo que puede identificar y, opcionalmente, ocultar datos confidenciales antes de que su Agent los envíe al modelo.

La configuración {{< ui >}}Sensitive data scanning{{< /ui >}} tiene estas opciones:

| Opción | Descripción |
| --- | --- |
| {{< ui >}}Disabled{{< /ui >}} | AI guard no escanea las solicitudes en busca de datos confidenciales. (Predeterminado) |
| {{< ui >}}Scanning{{< /ui >}} | AI guard escanea las solicitudes en busca de datos confidenciales, informa los hallazgos en el tramo de AI guard y devuelve los mensajes sin cambios. |
| {{< ui >}}Scanning and redacting{{< /ui >}} | AI guard escanea las solicitudes en busca de datos confidenciales y oculta las coincidencias. La ocultación de datos requiere llamadas directas al SDK o a la API HTTP. |

El soporte para el escaneo de datos confidenciales depende del método de integración:

- **Integraciones automáticas**: Informan los hallazgos de datos confidenciales, pero no ocultan datos en los mensajes.
- **Integraciones manuales**: No admiten el escaneo de datos confidenciales.
- **Llamadas al SDK**: Informan los hallazgos y permiten ocultar datos confidenciales. El SDK devuelve la conversación con los datos confidenciales ocultos y su código la envía al modelo.
- **API HTTP**: Informa los hallazgos y permite ocultar datos confidenciales. AI guard devuelve los reemplazos en `redaction_replacements` y su código los aplica antes de enviar el contenido al modelo.

Para conocer los pasos de configuración y ejemplos del SDK, consulte [Ocultar datos confidenciales][6].

### Políticas de herramientas {#tools-policies}

Las políticas de herramientas controlan cómo AI guard maneja las llamadas a herramientas, por lo que puede bloquear ciertas herramientas y permitir siempre las herramientas en las que confía.

Cada política establece un comportamiento predeterminado para cada llamada a herramienta en el contexto de la política, y las herramientas individuales pueden anular el comportamiento predeterminado:

| Comportamiento | Descripción |
| --- | --- |
| {{< ui >}}Evaluate{{< /ui >}} | AI guard evalúa cada llamada a herramienta. (Predeterminado) |
| {{< ui >}}Pass{{< /ui >}} | AI guard permite cada llamada a herramienta en el contexto. Las llamadas a herramientas configuradas como {{< ui >}}Pass{{< /ui >}} omiten la evaluación de AI guard y no se facturan. |
| {{< ui >}}Block{{< /ui >}} | AI guard rechaza cada llamada a herramienta en el contexto. Las llamadas a herramientas configuradas como {{< ui >}}Block{{< /ui >}} omiten la evaluación de AI guard y no se facturan. |
| {{< ui >}}Inherit{{< /ui >}} | La herramienta utiliza el comportamiento de la política principal. Disponible para herramientas individuales en una política personalizada. |

Las herramientas con su propio comportamiento aparecen en la tabla {{< ui >}}Individual policies{{< /ui >}}. Para asignar a una herramienta su propio comportamiento, consulte la sección [Establecer comportamiento para herramientas específicas](#set-behavior-for-specific-tools).

AI guard aún registra las llamadas a herramientas configuradas como {{< ui >}}Pass{{< /ui >}} o {{< ui >}}Block{{< /ui >}} en los spans de AI guard:

- Los spans para llamadas a herramientas configuradas como {{< ui >}}Block{{< /ui >}} tienen la categoría de ataque `tool-blocked` y el campo `reason` `Blocked by tool policy`.
- Los spans para llamadas a herramientas configuradas como {{< ui >}}Pass{{< /ui >}} tienen la categoría de ataque `tool-allowed` y el campo `reason` `Allowed by tool policy`.

### Reglas personalizadas {#custom-rules}

Las reglas personalizadas marcan mensajes que contienen palabras clave específicas o coinciden con una expresión regular, por lo que puede garantizar que AI guard marque el contenido que nunca desea que un Agent procese o produzca.

A diferencia de la sensibilidad de evaluación y el contexto de evaluación, las reglas personalizadas son deterministas: AI guard siempre marca un mensaje que coincide con una regla. Las reglas personalizadas coinciden solo con el contenido que usted especifica, por lo que no detectan paráfrasis u otras variaciones de ese contenido.

AI guard comprueba las reglas personalizadas contra el último mensaje en cada llamada de evaluación, incluyendo los prompts del usuario, las respuestas del asistente, los argumentos de llamadas a herramientas y los resultados de llamadas a herramientas. Cuando un mensaje coincide con una regla, AI guard omite la evaluación y devuelve `DENY` con la categoría de ataque `regexp-blocked`. El `reason` nombra la regla que coincidió. Los mensajes que coinciden con una regla personalizada no se facturan. Que AI guard bloquee la solicitud depende del modo de aplicación. Consulte la sección [Modo de aplicación](#enforcement-mode).

Existen dos tipos de reglas personalizadas:

- {{< ui >}}Keywords{{< /ui >}}: La coincidencia ignora mayúsculas y minúsculas y solo coincide con palabras completas. Por ejemplo, `confidential` coincide con `Confidential` pero no con `confidentiality`. Todas las palabras clave combinadas están limitadas a 1,000 caracteres.
- {{< ui >}}Regular expressions{{< /ui >}}: Los patrones utilizan la [sintaxis de expresiones regulares de Sensitive Data Scanner][7]. Cada patrón está limitado a 1 000 caracteres. Una expresión regular puede tener un nombre, el cual AI guard incluye en el `reason` cuando la regla coincide.

## Editar o crear una política {#edit-or-create-a-policy}

La política predeterminada protege todos los servicios que configure desde el principio, por lo que editar la política predeterminada es la forma más rápida de ajustar AI guard.

Cuando un servicio o entorno necesite configuraciones diferentes, cree una política personalizada en su lugar.

1. En la pestaña {{< ui >}}Policies{{< /ui >}} de AI Guard, abra una política:
   - Para editar la política predeterminada, haga clic en {{< ui >}}Edit{{< /ui >}} en el encabezado {{< ui >}}Default policy{{< /ui >}}.
   - Para editar una política personalizada, haga clic en la política en la lista de políticas personalizadas.
   - Para crear una política personalizada, haga clic en {{< ui >}}Add Custom Policy{{< /ui >}}. En {{< ui >}}Scope{{< /ui >}}, seleccione un {{< ui >}}Service{{< /ui >}} y un {{< ui >}}Environment{{< /ui >}}. Para cubrir cada servicio o cada entorno, seleccione {{< ui >}}All{{< /ui >}} para ese valor. {{< ui >}}Service{{< /ui >}} y {{< ui >}}Environment{{< /ui >}} no pueden ser ambos {{< ui >}}All{{< /ui >}}.
1. Cambie la configuración según sea necesario. En una política personalizada, anule solo la configuración que difiera de la política principal. Para obtener detalles, consulte la sección [Configuración de políticas](#policy-settings).

   <div class="alert alert-info">Antes de cambiar una política a {{< ui >}}Block unsafe{{< /ui >}}, actualice cada Agent en el contexto de la política para manejar las solicitudes bloqueadas. De lo contrario, una solicitud bloqueada puede hacer que el Agent falle o permitir que la solicitud pase. Consulte la sección <a href="#blocking-policy">Activar el bloqueo</a>.</div>

1. (Opcional) Pruebe el cambio en el panel {{< ui >}}Simulator{{< /ui >}}, que evalúa conversaciones de muestra con su configuración no guardada.
1. Guarde la política. Se aplica a las nuevas evaluaciones en cuestión de segundos después de guardar.

### Establecer comportamiento para herramientas específicas {#set-behavior-for-specific-tools}

Anule el comportamiento predeterminado para herramientas específicas, como bloquear una herramienta que un Agent nunca debe llamar.

Para obtener detalles sobre el comportamiento de las herramientas, consulte la sección [Políticas de herramientas](#tools-policies).

1. En el editor de políticas, en {{< ui >}}Individual policies{{< /ui >}}, haga clic en {{< ui >}}Add{{< /ui >}}.
1. En {{< ui >}}Add tools{{< /ui >}}, escriba o seleccione los nombres de las herramientas. Para agregar una herramienta que no está en la lista, escriba el nombre de la herramienta y luego seleccione {{< ui >}}Add option{{< /ui >}}.
1. En {{< ui >}}Behavior{{< /ui >}}, seleccione {{< ui >}}Evaluate{{< /ui >}}, {{< ui >}}Pass{{< /ui >}} o {{< ui >}}Block{{< /ui >}}, luego haga clic en {{< ui >}}Add{{< /ui >}}.
1. Guarde la política.

## Activar el bloqueo {#blocking-policy}

Active el bloqueo para detener las solicitudes inseguras en lugar de solo reportarlas.

Cambiar a {{< ui >}}Block unsafe{{< /ui >}} hace que las decisiones de AI guard se apliquen a cada Agent en el contexto de la política.

1. Actualice cada Agent en el contexto de la política para manejar las solicitudes bloqueadas. Consulte la sección [Manejar solicitudes bloqueadas](#handle-blocked-requests).
1. En la política, establezca {{< ui >}}Enforcement mode{{< /ui >}} en {{< ui >}}Block unsafe{{< /ui >}}. Consulte la sección [Editar o crear una política](#edit-or-create-a-policy).

### Manejar solicitudes bloqueadas {#handle-blocked-requests}

El bloqueo solo funciona según lo previsto si cada Agent maneja las solicitudes bloqueadas, de modo que el Agent devuelva una respuesta segura en lugar de fallar o permitir que pase la solicitud.

Las integraciones manuales y la API HTTP manejan las solicitudes bloqueadas de manera diferente a las integraciones automáticas y las llamadas al SDK:

- **Integraciones manuales**: Cada integración se conecta a su marco de trabajo en varios puntos de evaluación y responde a un bloqueo de manera diferente en cada uno. Consulte [Operaciones evaluadas para integraciones manuales][2].
- **API HTTP**: Ningún SDK de Datadog se interpone entre su código y AI guard, por lo que nada bloquea la solicitud por usted. Cuando la acción es `DENY` y `is_blocking_enabled` es `true`, detenga la solicitud y devuelva una respuesta segura. Consulte [Evaluar mensajes con la API HTTP][3].

Con las integraciones automáticas y las llamadas al SDK, el SDK de Datadog genera `AIGuardAbortError` cuando AI guard bloquea una solicitud, y un Agent que no captura el error falla. Capture el error y devuelva una respuesta segura. `AIGuardAbortError` contiene los detalles de la solicitud bloqueada:

{{< tabs >}}
{{% tab "Python" %}}

El error es `ddtrace.aiguard.AIGuardAbortError`, con los campos `action`, `reason`, `tags`, `tag_probs` y `sds`.

<div class="alert alert-warning"><code>AIGuardAbortError</code> deriva de <code>BaseException</code>, no <code>Exception</code>. Capture <code>AIGuardAbortError</code> por nombre, porque <code>except Exception:</code> no captura el error.</div>

{{% /tab %}}
{{% tab "Node.js" %}}

El error es `AIGuardAbortError`, con los campos `reason`, `tags`, `tagProbabilities` y `sds`. El error de Node.js no tiene un campo `action`.

{{% /tab %}}
{{% tab "Java" %}}

El error es `datadog.trace.api.aiguard.AIGuard.AIGuardAbortError`, con los métodos `getAction()`, `getReason()`, `getTags()`, `getTagProbabilities()` y `getSds()`.

{{% /tab %}}
{{% tab "Ruby" %}}

El error es `Datadog::AIGuard::AIGuardAbortError`, con los campos `action`, `reason` y `tags`.

{{% /tab %}}
{{< /tabs >}}

Para evitar que una llamada al SDK genere `AIGuardAbortError` mientras el resto del Agent sigue la política, utilice una opción de bloqueo por llamada. Consulte [Opciones de bloqueo por llamada][4].

### Alertar sobre solicitudes bloqueadas {#alert-on-blocked-requests}

Los monitores de solicitudes bloqueadas le indican a su equipo cuando AI guard bloquea el tráfico de un servicio, sin necesidad de que alguien esté vigilando la pestaña {{< ui >}}Policies{{< /ui >}}.

1. En la pestaña {{< ui >}}Policies{{< /ui >}} de AI guard, en la columna {{< ui >}}Alerting{{< /ui >}}, haga clic en {{< ui >}}Set up alerting{{< /ui >}} para una política personalizada. El botón abre un monitor de Trace Analytics con una consulta para los spans bloqueados de AI guard en el contexto de la política, como `@ai_guard.blocked:true service:<SERVICE> env:<ENV>`.
1. Complete las condiciones de alerta y las notificaciones, luego guarde el monitor.

La política predeterminada no tiene un botón {{< ui >}}Set up alerting{{< /ui >}}. Para otras consultas de monitores de AI guard, consulte [Alertar sobre la actividad de AI guard con monitores de Datadog][8].


[2]: /es/security/ai_guard/setup/manual_integrations/#evaluated-operations
[3]: /es/security/ai_guard/setup/http_api/#evaluate-messages-with-the-http-api
[4]: /es/security/ai_guard/setup/sdk/#per-call-blocking-options
[6]: /es/security/ai_guard/sensitive_data_redaction/
[7]: /es/security/sensitive_data_scanner/scanning_rules/custom_rules/
[8]: /es/security/ai_guard/signals/#set-up-datadog-monitors
[10]: /es/security/ai_guard/#usage-limits