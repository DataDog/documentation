---
aliases:
- /es/security/ai_guard/setup/sensitive_data_redaction/
description: Oculte la información personal y los secretos de los mensajes que evalúa
  AI guard antes de que lleguen al modelo.
further_reading:
- link: /security/ai_guard/setup/
  tag: Documentación
  text: Configurar AI Guard
- link: /security/ai_guard/setup/sdk/
  tag: Documentación
  text: SDK de AI Guard
- link: /security/sensitive_data_scanner/scanning_rules/
  tag: Documentación
  text: Reglas de escaneo de datos confidenciales
title: Ocultar datos confidenciales
---
{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

AI Guard utiliza Sensitive Data Scanner para identificar datos confidenciales, como información de identificación personal (PII), credenciales y secretos, en los mensajes evaluados por AI Guard. Los datos coincidentes pueden ser hasheados, reemplazados con texto personalizado o redactados parcialmente antes de ser enviados al modelo. Para reemplazar cada coincidencia con una etiqueta o `****`, utilice la acción **Redact** e ingrese el valor como el texto de reemplazo.

<div class="alert alert-warning">La ocultación de datos confidenciales solo funciona con llamadas directas al SDK y a la API HTTP. Las integraciones automáticas, como OpenAI o Anthropic, informan sobre los hallazgos de Sensitive Data Scanner, pero no ocultan los mensajes que su aplicación envía al modelo. Las integraciones manuales no admiten el escaneo de datos confidenciales. Para ocultar datos confidenciales, llame al SDK directamente o utilice la API HTTP; luego, envíe el contenido con los datos ocultos al modelo. Consulte <a href="/security/ai_guard/setup/sdk/">SDK de AI guard</a> y <a href="/security/ai_guard/setup/http_api/">API HTTP</a>.</div>

## Versiones de SDK compatibles {#supported-sdk-versions}

| Lenguaje   | Versión mínima     |
|------------|---------------------|
| Python     | dd-trace-py 4.14.0  |
| JavaScript | dd-trace-js 6.13.0  |
| Java       | dd-trace-java 1.67.0 |
| Ruby       | dd-trace-rb 2.44.0  |

## Configuración {#setup}

Para habilitar la redacción de datos confidenciales, configure las reglas de redacción para AI Guard, habilite el escaneo de datos confidenciales para su servicio y aplique los reemplazos devueltos por AI Guard.

### 1. Configurar reglas de redacción {#1-configure-redaction-rules}

Las reglas de Sensitive Data Scanner para AI Guard se configuran a nivel de organización. Para elegir qué datos redacta AI Guard y cómo se reemplazan:

1. Vaya a {{< ui >}}Security{{< /ui >}} > {{< ui >}}Sensitive Data Scanner{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > [{{< ui >}}AI Guard{{< /ui >}}][1].
1. Cree o edite un grupo de escaneo de AI Guard y habilite las reglas para los datos confidenciales que desea detectar.

{{< img src="security/ai_guard/ai_guard_sds_configuration.png" alt="La pestaña AI Guard en la página de configuración de Sensitive Data Scanner" style="width:100%;" >}}

En {{< ui >}}Action on Match{{< /ui >}}, seleccione qué sucede cuando la regla coincide con datos confidenciales:

{{< img src="security/ai_guard/ai_guard_action_on_match_options.png" alt="Opciones de acción de Sensitive Data Scanner al encontrar coincidencias: Hash, Redact, Partially Redact, Mask y No Action" style="width:100%;" >}}

- **Hash**: Reemplaza permanentemente todo el valor coincidente con un token hash.
- **Redact**: Reemplaza permanentemente todo el valor coincidente con el texto de reemplazo que usted especifique.
- **Partially Redact**: Oculta permanentemente solo una parte del valor coincidente.
- **Mask**: Oculta el valor coincidente en Datadog, pero conserva el valor subyacente para que los usuarios con permiso puedan revelarlo.
- **No Action**: Deja el valor coincidente sin cambios.

Para reemplazar datos confidenciales antes de que se envíen al modelo con un valor exacto, seleccione **Redact** e ingrese un texto de reemplazo como `[sensitive_data]` o `****`.

{{< img src="security/ai_guard/ai_guard_redact_replacement_text.png" alt="La acción Redact seleccionada con un campo de texto de reemplazo personalizado" style="width:100%;" >}}

Las etiquetas categorizan el hallazgo pero no cambian el contenido coincidente.

<div class="alert alert-info">Esta configuración se aplica en toda su organización. Las reglas se aplican solo a los servicios para los cuales está habilitado el escaneo de datos confidenciales.</div>

### 2. Habilite el escaneo de datos confidenciales para un servicio {#2-enable-sensitive-data-scanning-for-a-service}

Habilitar las reglas de Sensitive Data Scanner para AI Guard no es suficiente por sí solo. Después de habilitar las reglas, también debe habilitar el escaneo de datos confidenciales en el servicio de AI Guard que desea proteger:

1. Vaya a {{< ui >}}Security{{< /ui >}} > {{< ui >}}AI Guard{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Services{{< /ui >}}][2].
1. Edite la política predeterminada o la política para el servicio y el entorno que desea proteger.
1. En {{< ui >}}Sensitive data scanning{{< /ui >}}, seleccione una de las siguientes opciones y luego guarde la política:
   - {{< ui >}}Disabled{{< /ui >}}: AI Guard no analiza las solicitudes en busca de datos confidenciales.
   - {{< ui >}}Scanning{{< /ui >}}: AI Guard analiza las solicitudes en busca de datos confidenciales e informa los hallazgos en AI Guard span, pero devuelve los mensajes sin cambios.
   - {{< ui >}}Scanning and redacting{{< /ui >}}: AI Guard analiza las solicitudes en busca de datos confidenciales y redacta las coincidencias, siguiendo la acción configurada para cada regla.

{{< img src="security/ai_guard/ai_guard_sensitive_data_scanning.png" alt="Una política de servicio de AI Guard con las opciones Disabled, Scanning y Scanning and redacting para el escaneo de datos confidenciales" style="width:100%;" >}}

La política de servicio habilita o deshabilita la configuración completa de Sensitive Data Scanner para ese servicio. Configure qué datos se detectan y redactan en la [página de configuración de AI Guard en Sensitive Data Scanner][1].

Cuando {{< ui >}}Scanning and redacting{{< /ui >}} está habilitado, AI Guard redacta el último mensaje de la conversación evaluada.

<div class="alert alert-info">Debido a que el contexto de la conversación se construye de forma incremental, AI Guard no vuelve a analizar el historial de la conversación. Reemplazar los mensajes en su aplicación con sus versiones redactadas es responsabilidad de su implementación del SDK. Consulte <a href="/security/ai_guard/setup/sdk/">AI Guard SDK</a>.</div>

### 3. Aplique los reemplazos de redacción con el SDK {#3-apply-redaction-replacements-with-the-sdk}

Cuando el SDK evalúa los mensajes, la respuesta de evaluación incluye un reemplazo totalmente redactado y su ruta para cada valor que una regla configurada modifica. El SDK aplica estos reemplazos a una copia de la conversación evaluada y la devuelve con el resultado de la evaluación. Reenvíe esa conversación al modelo y manténgala en el estado de su aplicación, de modo que los datos confidenciales no salgan de su aplicación y no se vuelvan a introducir en el siguiente turno.

AI Guard analiza solo el último mensaje en cada llamada de evaluación y utiliza los mensajes anteriores como contexto. Esto incluye un mensaje del usuario, una respuesta del asistente, argumentos de llamada de herramienta o el resultado de una llamada de herramienta cuando es el último mensaje que se está evaluando. Los mensajes anteriores en la conversación no se vuelven a analizar, por lo que el resultado contiene la conversación completa que usted envió con solo el último mensaje redactado. La aplicación de reemplazos no modifica los objetos de mensaje que pertenecen a su aplicación.

La forma en que usted lee la conversación redactada depende del lenguaje del SDK:

{{< tabs >}}
{{% tab "Python" %}}
<div class="alert alert-info">La ocultación de datos confidenciales requiere dd-trace-py v4.14.0 o posterior.</div>

Cuando el escaneo y la ocultación de datos confidenciales están habilitados para su servicio, el resultado de la evaluación contiene la conversación completa que usted envió, con los datos confidenciales del último mensaje sustituidos. Léalo desde la clave `messages`:

from ddtrace.aiguard import Message, new_ai_guard_client

client = new_ai_guard_client()

messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# La conversación completa, con los datos confidenciales del último mensaje sustituidos {#the-full-conversation-with-the-sensitive-data-in-the-last-message-replaced}
redacted_messages = result.messages

```

The `evaluate` method never modifies the messages you pass to it. When a replacement applies, it returns a redacted copy of the conversation; otherwise, it returns the same list object.

To inspect what Sensitive Data Scanner matched, read the `sds` key. Each finding reports the rule that matched, its category, and the location of the match in the messages you sent:

```py
for finding in result.sds:
    print(finding["rule_display_name"])  # for example, Social Security Number
    print(finding["rule_tag"])           # for example, social_security_number
    print(finding["category"])           # for example, pii
    print(finding["location"]["path"])   # for example, messages[1].content
```

Cada hallazgo también incluye `matched_text`, junto con los desplazamientos `start_index` y `end_index_exclusive` de la coincidencia dentro del valor en `location.path`. Como `matched_text` puede contener datos confidenciales, no registre su contenido.

AI guard no vuelve a analizar los mensajes de turnos anteriores, así que sustituya la conversación en su aplicación por la versión con los datos ocultos antes de enviarla al modelo y antes de crear el siguiente turno:

```py
messages = [
    Message(role="system", content="You are an AI Assistant"),
    Message(role="user", content="My SSN is 123-45-6789"),
]

result = client.evaluate(messages=messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages

answer = call_model(messages)
messages.append(Message(role="assistant", content=answer))
```

En la ruta de bloqueo, una decisión `DENY` genera `AIGuardAbortError`, la cual no contiene mensajes. En ese caso, la conversación con los datos ocultos se informa solo en el tramo de AI guard.
{{% /tab %}}
{{% tab "Node.js" %}}
<div class="alert alert-info">La ocultación de datos confidenciales requiere dd-trace-js v6.13.0 o posterior.</div>

Cuando el escaneo y la ocultación de datos confidenciales están habilitados para su servicio, el resultado de la evaluación contiene la conversación completa que usted envió, con los datos confidenciales del último mensaje reemplazados. Léalo desde `messages`:

```javascript
import tracer from 'dd-trace';

const messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// The full conversation, with the sensitive data in the last message replaced
const redactedMessages = result.messages
```

El método `evaluate` aplica los reemplazos a una copia de la conversación, por lo que sus propios objetos de mensaje nunca se modifican.

Para inspeccionar lo que Sensitive Data Scanner encontró, lea `sds`. Cada hallazgo informa la regla que coincidió, su categoría y la ubicación de la coincidencia en los mensajes que envió:

```javascript
for (const finding of result.sds) {
  console.log(finding.rule_display_name) // for example, Social Security Number
  console.log(finding.rule_tag)          // for example, social_security_number
  console.log(finding.category)          // for example, pii
  console.log(finding.location.path)     // for example, messages[1].content
}
```

Cada hallazgo también incluye `matched_text`, junto con los desplazamientos `start_index` y `end_index_exclusive` de la coincidencia dentro del valor en `location.path`. Debido a que `matched_text` puede contener datos confidenciales, no registre su contenido.

AI guard no vuelve a analizar los mensajes de turnos anteriores, así que sustituya la conversación en su aplicación por su versión con los datos ocultos antes de enviarla al modelo y antes de crear el siguiente turno:

```javascript
import tracer from 'dd-trace';

let messages = [
  { role: 'system', content: 'You are an AI Assistant' },
  { role: 'user', content: 'My SSN is 123-45-6789' }
]

const result = await tracer.aiguard.evaluate(messages)

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = result.messages

const answer = await callModel(messages)
messages.push({ role: 'assistant', content: answer })
```

Cuando el bloqueo está habilitado, una decisión `DENY` rechaza la promesa con `AIGuardAbortError`, la cual no contiene mensajes. En ese caso, AI guard informa la conversación con los datos confidenciales ocultos solo en el tramo de AI guard.
{{% /tab %}}
{{% tab "Java" %}}
<div class="alert alert-info">La ocultación de datos confidenciales requiere dd-trace-java v1.67.0 o posterior.</div>

Cuando el escaneo y la ocultación de datos confidenciales están habilitados para su servicio, el resultado de la evaluación contiene la conversación completa que usted envió, con los datos confidenciales del último mensaje reemplazados. Léalo con `getMessages()`:

```java
import datadog.trace.api.aiguard.AIGuard;

final List<AIGuard.Message> messages = Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
);

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// The full conversation, with the sensitive data in the last message replaced
final List<AIGuard.Message> redactedMessages = evaluation.getMessages();
```

El método `evaluate` aplica los reemplazos a una copia de la conversación, por lo que ni su lista ni sus objetos de mensaje se modifican. Cuando no se aplica ningún reemplazo, devuelve la misma lista que usted proporcionó.

Para inspeccionar lo que Sensitive Data Scanner encontró, use `getSds()`. Cada hallazgo informa la regla que coincidió, su categoría y la ubicación de la coincidencia en los mensajes que envió:

```java
for (final Object entry : evaluation.getSds()) {
    final Map<String, Object> finding = (Map<String, Object>) entry;
    final Map<String, Object> location = (Map<String, Object>) finding.get("location");

    System.out.println(finding.get("rule_display_name")); // for example, Social Security Number
    System.out.println(finding.get("rule_tag"));          // for example, social_security_number
    System.out.println(finding.get("category"));          // for example, pii
    System.out.println(location.get("path"));             // for example, messages[1].content
}
```

Cada hallazgo también incluye `matched_text`, junto con los desplazamientos `start_index` y `end_index_exclusive` de la coincidencia dentro del valor en `location.path`. Debido a que `matched_text` puede contener datos confidenciales, no registre su contenido.

AI guard no vuelve a analizar los mensajes de turnos anteriores, así que sustituya la conversación en su aplicación por su versión con los datos ocultos antes de enviarla al modelo y antes de crear el siguiente turno:

```java
import datadog.trace.api.aiguard.AIGuard;

List<AIGuard.Message> messages = new ArrayList<>(Arrays.asList(
    AIGuard.Message.message("system", "You are an AI Assistant"),
    AIGuard.Message.message("user", "My SSN is 123-45-6789")
));

final AIGuard.Evaluation evaluation = AIGuard.evaluate(messages);

// Replace the conversation with its redacted version, so the sensitive data
// neither reaches the model nor is carried into the next evaluation
messages = new ArrayList<>(evaluation.getMessages());

final String answer = callModel(messages);
messages.add(AIGuard.Message.message("assistant", answer));
```

Cuando el bloqueo está habilitado, una decisión `DENY` lanza `AIGuard.AIGuardAbortError`, la cual no contiene mensajes. En ese caso, AI guard informa la conversación con los datos ocultos solo en el tramo de AI guard.
{{% /tab %}}
{{% tab "Ruby" %}}
<div class="alert alert-info">La ocultación de datos confidenciales requiere dd-trace-rb v2.44.0 o posterior.</div>

Cuando el escaneo y la ocultación de datos confidenciales están habilitados para su servicio, el resultado de la evaluación contiene la conversación completa que usted envió, con los datos confidenciales del último mensaje reemplazados. Léalo con `messages`:

```ruby
result = Datadog::AIGuard.evaluate(
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
)

# The full conversation, with the sensitive data in the last message replaced
redacted_messages = result.messages
```

Para inspeccionar lo que Sensitive Data Scanner detectó, lea `sds_findings`. Cada hallazgo informa la regla que coincidió, su categoría y la ubicación de la coincidencia en los mensajes que envió. El campo `redaction_replacements` enumera cada reemplazo que aplicó AI guard, con su `path` y `replacement`. Como los hallazgos pueden contener datos confidenciales, no los registre.

AI guard no vuelve a analizar los mensajes de turnos anteriores, así que sustituya la conversación en su aplicación por su versión con los datos ocultos antes de enviarla al modelo y antes de crear el siguiente turno:

```ruby
messages = [
  Datadog::AIGuard.message(role: :system, content: "You are an AI Assistant"),
  Datadog::AIGuard.message(role: :user, content: "My SSN is 123-45-6789")
]

result = Datadog::AIGuard.evaluate(*messages)

# Replace the conversation with its redacted version, so the sensitive data
# neither reaches the model nor is carried into the next evaluation
messages = result.messages.dup

answer = call_model(messages)
messages << Datadog::AIGuard.message(role: :assistant, content: answer)
```

Cuando el bloqueo está habilitado, una decisión `DENY` lanza `Datadog::AIGuard::AIGuardAbortError`, que no contiene mensajes. En ese caso, AI guard informa la conversación con los datos ocultos solo en el tramo de AI guard.
{{% /tab %}}
{{< /tabs >}}

Para desactivar la redacción en el tracer mientras mantiene la detección y la generación de informes, configure `DD_AI_GUARD_REDACTION_ENABLED=false` en el entorno de su aplicación. La evaluación sigue ejecutándose y los hallazgos se siguen reportando, pero el SDK devuelve los mensajes sin cambios.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/configuration/ai-guard
[2]: https://app.datadoghq.com/security/ai-guard/settings/services