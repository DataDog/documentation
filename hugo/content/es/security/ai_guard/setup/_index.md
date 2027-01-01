---
aliases:
- /es/security/ai_guard/onboarding/
description: Configure AI guard para evaluar y bloquear prompts inseguros, respuestas
  inseguras y llamadas a herramientas inseguras en sus agentes de IA.
further_reading:
- link: https://www.datadoghq.com/blog/detect-when-your-ai-agent-copies-a-self-replicating-prompt-injection/
  tag: Blog
  text: Detecte cuando su agente de IA copie una inyección de prompt autorreplicante.
title: Configurar AI Guard
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard no está disponible en el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

Configure AI guard para comenzar a evaluar los prompts, las respuestas y las llamadas a herramientas de los agentes en busca de amenazas. Después de la configuración, la política predeterminada monitorea cada evaluación, y puede [comenzar a bloquear solicitudes inseguras][1] cuando esté listo.

AI guard se conecta a los agentes de IA a través de integraciones automáticas, integraciones manuales, el SDK o la API HTTP. La configuración varía según el método de integración:

- **Integraciones automáticas, integraciones manuales y el SDK**: Complete todos los pasos. En el paso 3, elija el método que se ajuste al lenguaje y las bibliotecas de su agente.
- **HTTP API**: Confirme los permisos en el paso 1 y cree las claves en el paso 2, y luego siga las instrucciones de la [HTTP API][8]. Los pasos restantes no se aplican a la HTTP API.

AI guard protege a cada agente como un servicio independiente. Complete estos pasos para cada servicio que desee proteger.

## 1. Verifique los requisitos previos {#prerequisites}

Confirme que tiene los permisos de Datadog, el Datadog Agent y la versión del SDK de Datadog que AI guard necesita. La HTTP API solo necesita los permisos.

### Permisos {#permissions}

Ciertos pasos de configuración requieren permisos específicos de Datadog. Es posible que un administrador deba crear un rol con estos permisos y asignárselo:

| Permiso | ID | Tipo | Descripción |
| --- | --- | --- | --- |
| {{< ui >}}AI Guard Evaluate{{< /ui >}} | `ai_guard_evaluate` | Escritura | Necesario para llamar a la API de evaluación de AI guard y para crear una clave de aplicación con el contexto `ai_guard_evaluate`. |
| {{< ui >}}AI Guard View{{< /ui >}} | `ai_guard_view` | Lectura | Necesario para ver la interfaz de usuario de AI guard, incluyendo señales, spans y configuraciones de solo lectura. |
| {{< ui >}}AI Guard Write{{< /ui >}} | `ai_guard_write` | Escritura | Necesario para cambiar la configuración de AI guard, como políticas, reglas personalizadas y escaneo de datos confidenciales. |
| {{< ui >}}Security Notification Rules Read{{< /ui >}} | `security_monitoring_notification_profiles_read` | Lectura | Necesario para ver las reglas de notificación para las señales de seguridad de AI guard. |
| {{< ui >}}Security Notification Rules Write{{< /ui >}} | `security_monitoring_notification_profiles_write` | Escritura | Necesario para crear y editar reglas de notificación para las señales de seguridad de AI guard. |
| {{< ui >}}Security Rules Read{{< /ui >}} | `security_monitoring_rules_read` | Lectura | Necesario para ver las reglas de detección de AI guard. |
| {{< ui >}}Security Rules Write{{< /ui >}} | `security_monitoring_rules_write` | Escritura | Necesario para crear y editar las reglas de detección de AI guard. |
| {{< ui >}}Security Signals Read{{< /ui >}} | `security_monitoring_signals_read` | Lectura | Necesario para ver las señales de seguridad de AI guard. |
| {{< ui >}}Security Signals Write{{< /ui >}} | `security_monitoring_signals_write` | Escritura | Necesario para clasificar las señales de seguridad de AI guard. |
| {{< ui >}}User Access Manage{{< /ui >}} | `user_access_manage` | Escritura | Necesario solo para restringir el acceso a los spans de AI guard con Data Access Control. |

### Datadog Agent y Datadog SDK {#datadog-agent-and-datadog-sdk}

Las integraciones automáticas, las integraciones manuales y el SDK se ejecutan en el SDK de Datadog y envían datos de AI guard a través del Datadog Agent. El Agent debe estar ejecutándose y ser accesible desde su aplicación. La HTTP API no necesita el Datadog Agent ni el SDK de Datadog.

AI guard requiere estas versiones mínimas del SDK de Datadog:

| Lenguaje | SDK de Datadog | Versión mínima |
| --- | --- | --- |
| Python | `dd-trace-py` | 4.13.0 |
| Node.js | `dd-trace-js` | 5.122.0 o 6.11.0 |
| Java | `dd-trace-java` | 1.54.0 |
| Ruby | `dd-trace-rb` | 2.44.0 |

Algunas funciones requieren una versión posterior, como la evaluación de respuestas transmitidas en tiempo real y el ocultamiento de datos confidenciales. Cada página enumera sus propios requisitos.

Para aprovechar todas las funciones de AI guard, utilice la versión más reciente del SDK de Datadog para su lenguaje.

<div class="alert alert-info">
<p>De forma predeterminada, ejecutar el SDK de Datadog y el Agent activa otros productos de Datadog, los cuales se facturan por separado de AI guard:</p>
<ul>
<li>El SDK de Datadog envía trazas de APM completas.
<ul>
<li>Para desactivar el rastreo de APM pero mantener AI guard, establezca <code>DD_APM_TRACING_ENABLED=false</code>. Los spans de AI guard siguen llegando a Datadog, y el <code>AI Guard Default</code> filtro de retención los conserva durante 30 días sin facturarlos como spans indexados.</li>
<li>No configure <code>DD_TRACE_ENABLED=false</code>, porque esa configuración también desactiva los spans e integraciones de AI guard.</li>
</ul>
</li>
<li>El Agent reporta datos de Infrastructure Monitoring. Para desactivar Infrastructure Monitoring, configure <code>DD_INFRASTRUCTURE_MODE=none</code>. Esta configuración requiere el Agent 7.77.0 o posterior.</li>
</ul>
</div>

## 2. Cree claves de API y de aplicación {#create-keys}

AI guard autentica cada evaluación con una clave de API de Datadog y una clave de aplicación, por lo que su aplicación necesita ambas antes de poder enviar evaluaciones.

1. Cree una clave de API y una clave de aplicación. Consulte [Claves de API y de aplicación][2].
1. Cuando añada [contextos][3] a la clave de aplicación, añada el contexto `ai_guard_evaluate`. El usuario que cree la clave de aplicación debe tener el permiso {{< ui >}}AI Guard Evaluate{{< /ui >}}.
1. Almacene ambas claves donde su aplicación lea sus variables de entorno. Cada página de integración enumera las variables que se deben configurar.

## 3. Instrumente su aplicación {#instrumentation}

Instrumente cada agente de IA con el método de integración que coincida con su lenguaje y bibliotecas, para que AI guard pueda evaluar el tráfico del modelo.

AI guard identifica cada agente protegido por sus valores de `DD_SERVICE` y `DD_ENV`, y aplica políticas por servicio y entorno. Utilice el mismo nombre de servicio que el agente reporta a APM. La pestaña {{< ui >}}Discover{{< /ui >}} de AI guard enumera los servicios de agentes de IA en su organización y muestra cuáles protege AI guard, emparejados por nombre de servicio.

### Encuentre el lenguaje y las bibliotecas del agente {#find-the-agent-language-and-libraries}

Si no sabe qué lenguaje o bibliotecas de IA utiliza un agente, consulte la página de servicio de APM del mismo.

1. En {{< ui >}}APM{{< /ui >}}, abra la página de servicio del agente.
1. Busque el icono del lenguaje junto al nombre del servicio.
1. Abra el menú desplegable {{< ui >}}operation{{< /ui >}}. Operaciones como `openai.request`, `anthropic.request`, `langchain.request` o `litellm.request` muestran a qué bibliotecas de IA llama el agente.

### Elija un método de integración {#choose-an-integration-method}

El método de integración adecuado depende de cómo el agente accede a su modelo y de qué lenguaje y bibliotecas utiliza. Elija el primer método de integración que corresponda al agente:

1. Si el tráfico del modelo del agente pasa a través de LiteLLM Proxy, utilice la [integración de LiteLLM Proxy][4].
1. Si el agente utiliza uno de estos marcos de trabajo de IA o bibliotecas cliente, utilice la [integración automática][5] o la [integración manual][6] correspondiente:

   | Marco de trabajo o biblioteca | Lenguaje | Método |
   | --- | --- | --- |
   | LangChain | Python | Integración automática |
   | SDK de OpenAI | Python, Node.js | Integración automática |
   | SDK de Anthropic | Python, Node.js | Integración automática |
   | AI SDK | Node.js | Integración automática |
   | RubyLLM | Ruby | Integración automática |
   | Amazon Strands | Python | Integración manual |

1. Si ninguna integración cubre el marco de trabajo del agente, pero el agente está escrito en Python, Node.js, Java o Ruby, utilice el [SDK][7].
1. Si nada de esto aplica, utilice la [API HTTP][8]. Las evaluaciones de la API HTTP no crean tramos, por lo que no aparecen en ninguna página de AI guard en Datadog y no generan señales. Omita los pasos de configuración restantes y siga las instrucciones de la API HTTP en su lugar.

## 4. (Opcional) Limitar el acceso a los tramos de AI guard {#limit-access}

Opcionalmente, restrinja quién puede ver los tramos de AI guard, ya que pueden contener prompts, respuestas y datos de llamadas a herramientas que son confidenciales y provienen de sus agentes.

Debe tener el permiso {{< ui >}}User Access Manage{{< /ui >}} para completar esta tarea.

1. En {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}, cree un conjunto de datos restringido cuyo contexto sea {{< ui >}}APM data{{< /ui >}}.
1. Aplique el filtro `resource_name:ai_guard`.
1. Otorgue acceso al conjunto de datos a roles o equipos específicos.

## Verificar la configuración {#verify}

Confirme que AI guard esté evaluando el tráfico de los agentes proveniente de integraciones automáticas, integraciones manuales y el SDK.

Las evaluaciones de la API HTTP no aparecen en la pestaña {{< ui >}}Discover{{< /ui >}} ni en la pestaña {{< ui >}}Investigate{{< /ui >}}. Para verificar una configuración de API HTTP, consulte [Verificar la configuración de la API HTTP][10].

1. Envíe varias solicitudes a través del agente.
1. En AI guard, verifique la configuración:
   - En la pestaña {{< ui >}}Discover{{< /ui >}}, busque el servicio del agente. Después de que lleguen sus evaluaciones, el servicio aparece en {{< ui >}}Protected by AI Guard{{< /ui >}}.
   - En la pestaña {{< ui >}}Investigate{{< /ui >}}, confirme que aparezcan las evaluaciones del agente.

## Solución de problemas: los tramos de AI guard no aparecen {#troubleshooting-ai-guard-spans-dont-appear}

Si los tramos de AI guard para el agente no aparecen, verifique estas causas en orden:

1. **AI guard no está habilitado.** Establezca `DD_AI_GUARD_ENABLED=true`. La variable tiene como valor predeterminado `false`, y cuando no está establecida:
   - Las integraciones automáticas no evalúan nada.
   - Las llamadas al SDK en Node.js, Java y Ruby devuelven `ALLOW` sin llamar a AI guard.
   - Las integraciones manuales y las llamadas al SDK de Python siguen evaluando, pero los tramos de AI guard no incluyen los mensajes evaluados.
1. **Las claves no son válidas o les falta el contexto.** Si las llamadas de evaluación fallan con un error 401, confirme que la clave de API y la clave de aplicación sean válidas. Si las llamadas de evaluación fallan con un error 403, confirme que la clave de aplicación tenga el contexto `ai_guard_evaluate`.
1. **No se puede acceder a Agent.** Confirme que el Datadog Agent se esté ejecutando y que su aplicación pueda conectarse a él.
1. **El filtro de retención predeterminado está deshabilitado o modificado.** El filtro de retención `AI Guard Default` conserva los tramos de AI guard. Si el filtro está deshabilitado o su consulta ya no coincide con los tramos de AI guard, los tramos no aparecen. Vuelva a habilitar o restaurar el filtro. Para obtener más detalles, consulte la sección [Filtros de retención predeterminados][11] de la página de retención de trazas.
1. **El servicio o entorno no está establecido.** Confirme que `DD_SERVICE` y `DD_ENV` estén establecidos para que AI guard pueda hacer coincidir el agente con su política y mostrarlo en Discover.

Para confirmar que el SDK de Datadog llega a AI guard, verifique la métrica `datadog.ai_guard.evaluations` para su servicio. Si la métrica está por encima de cero pero los tramos no aparecen, la causa es la retención de tramos, no AI guard.

[1]: /es/security/ai_guard/policies/#blocking-policy
[2]: /es/account_management/api-app-keys/
[3]: /es/account_management/api-app-keys/#scopes
[4]: /es/security/ai_guard/setup/manual_integrations/#litellm-proxy
[5]: /es/security/ai_guard/setup/automatic_integrations/
[6]: /es/security/ai_guard/setup/manual_integrations/
[7]: /es/security/ai_guard/setup/sdk/
[8]: /es/security/ai_guard/setup/http_api/
[10]: /es/security/ai_guard/setup/http_api/#verify
[11]: /es/tracing/trace_pipeline/trace_retention/#default-retention-filters

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}