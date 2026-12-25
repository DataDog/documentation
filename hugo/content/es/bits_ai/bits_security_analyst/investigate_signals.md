---
description: Revise las investigaciones de Bits Security Analyst sobre señales de
  Cloud SIEM, incluidos los veredictos, la evidencia, los pasos de investigación y
  el contacto con el usuario.
further_reading:
- link: /bits_ai/bits_security_analyst/respond
  tag: Documentación
  text: Responder con Bits Security Analyst
- link: /bits_ai/bits_security_analyst/knowledge_sources
  tag: Documentación
  text: Fuentes de conocimiento
title: Investigar con Bits Security Analyst
---
## Cómo investiga Bits {#how-bits-investigates}

Las investigaciones de Bits Security Analyst son autónomas. Cuando se habilita una regla de detección para Bits Security Analyst, Bits investiga cada señal elegible que genera la regla. Consulta señales de seguridad, registros y cualquier fuente de terceros conectada, razona sobre los resultados y recomienda uno de los siguientes veredictos:

- Benign
- Suspicious
- Malicious

Bits aplica sus [fuentes de conocimiento][1] durante la investigación, por lo que su razonamiento refleja las políticas y el entorno de su organización. De forma predeterminada, Bits investiga señales de gravedad media o superior. Para cambiar qué reglas y gravedades investiga Bits, consulte [Configurar Bits Security Analyst][2].

## Buscar investigaciones {#find-investigations}

En el [Cloud SIEM Signals Explorer][3], haga clic en la pestaña **Bits Security Analyst** para mostrar solo las señales que Bits investigó. En la columna **Severity**, el estado de Bits AI se muestra como **Investigating** hasta que Bits marca la señal como **Benign**, **Suspicious** o **Malicious**.

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="El explorador de señales de Cloud SIEM, en la pestaña Bits Security Analyst" style="width:100%;" >}}

Cuando utiliza las notificaciones de Cloud SIEM para enviar alertas de señales nuevas a su [plataforma de notificaciones][8], Bits actualiza automáticamente esas notificaciones con su conclusión y un enlace a la investigación completa. Para recibir notificaciones cuando se complete una investigación, consulte [Recibir notificaciones de investigaciones completadas](#get-notifications-for-completed-investigations).

## Revisar una investigación {#review-an-investigation}

Haga clic en una fila con una investigación de Bits para abrir el panel lateral **Bits AI Investigation**. El panel lateral muestra:

- **Conclusion**: El veredicto y la evidencia clave que Bits utilizó para llegar a él.
  {{< img src="bits_ai/bits_security_analyst_example_conclusion.png" alt="Ejemplo de detección de Bits Security Analyst, titulada \"AWS IAM AdministratorAccess policy was applied to a user\", que se evalúa como benigna." style="width:100%;" >}}
- **Suggested next steps**: Recomendaciones para responder a la señal, como el ajuste de reglas o acciones de mitigación. Para obtener detalles, consulte [Responder con Bits Security Analyst][5].
  {{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="La sección Rule Tuning Recommendations de una investigación, que incluye dos supresiones sugeridas con una explicación de qué cambiar y por qué, cada una con un botón Create Suppression" style="width:100%;" >}}
- **Investigative steps**: Cada consulta de datos que ejecutó Bits, con resultados integrados, enlaces a las consultas completas y el análisis de cada paso. Si Bits aplicó algún contexto situacional o habilidades, una sección **Organization context** en la parte superior los enumera. Para obtener detalles, consulte [Ver cuándo Bits utiliza conocimiento en una investigación][7].
  {{< img src="bits_ai/bits_security_analyst_example_investigative_steps_01.png" alt="La sección Investigative Steps de una investigación, que muestra las preguntas que respondió Bits sobre la actividad de clonación de GitHub de un usuario, con un resumen de cada hallazgo y las consultas que sustentan cada uno" style="width:100%;" >}}

### Tomar medidas desde el panel lateral {#take-action-from-the-side-panel}

Desde el panel lateral, también puede:

- Crear un caso con resultados de investigación de Bits precargados
- Ejecutar un flujo de trabajo con un plano de SOAR
- Declarar un incidente
- Agregar una supresión de regla
- Archivar la señal o visualizar la señal en la interfaz habitual de Cloud SIEM
- Dar retroalimentación a Bits sobre su análisis

## Contacto con el usuario {#user-outreach}

Cuando el siguiente paso correcto es preguntar a la persona involucrada, Bits puede contactar al usuario asociado con una señal directamente en Slack y preguntar si realizó la actividad. Por ejemplo, si un usuario inicia sesión desde una ubicación inusual, Bits puede pedirle a ese usuario que confirme el inicio de sesión. Bits trata la respuesta como evidencia en la investigación, junto con los registros y la telemetría que consultó.

El contacto con el usuario está disponible en Slack. Bits envía el mensaje al usuario en Slack a través de la aplicación de Datadog.

El contacto con el usuario aparece en la investigación de la siguiente manera:

- El mensaje que envió Bits, a quién se envió y cuándo.
- La respuesta del usuario y cómo afectó el veredicto.
- Si Bits no envió un mensaje o el usuario no respondió, la investigación muestra que no se completó el contacto con el usuario y explica por qué.

Según el [modo de contacto con el usuario][6], Bits se comunica con el usuario de una de estas dos maneras:

- **Manual**: Bits prepara el contacto con el usuario, y un analista lo revisa y aprueba antes de que se envíe el mensaje.
- **Automated**: Bits contacta automáticamente al usuario para las reglas que usted permita. Los analistas también pueden iniciar el contacto con el usuario manualmente para cualquier regla.

Para elegir un modo de contacto con el usuario y establecer los dominios permitidos, consulte [Configurar el contacto con el usuario][6].

## Recibir notificaciones de investigaciones completadas {#get-notifications-for-completed-investigations}

Puede crear reglas de notificación de seguridad para recibir una notificación cuando Bits Security Analyst complete una investigación. Siga las instrucciones en [Crear reglas de notificaciones][4]. Al especificar las etiquetas y atributos que deben estar presentes para que se active la regla de notificación, agregue la etiqueta `@workflow.bits_investigator.state:*`.

## Enviar comentarios {#give-feedback}

Al finalizar una investigación, utilice los controles de comentarios en el panel lateral para indicar a Bits si su conclusión y evidencia fueron correctas. Cuando Bits se equivoque, indique cuál fue el veredicto correcto y por qué. Los comentarios específicos son más útiles que una simple calificación.

Los comentarios se revisan y se tienen en cuenta para futuras investigaciones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_security_analyst/knowledge_sources
[2]: /es/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[3]: https://app.datadoghq.com/security/siem/signals
[4]: /es/security/notifications/rules#create-notification-rules
[5]: /es/bits_ai/bits_security_analyst/respond
[6]: /es/bits_ai/bits_security_analyst/configure#configure-user-outreach
[7]: /es/bits_ai/bits_security_analyst/knowledge_sources#view-when-bits-uses-knowledge-in-an-investigation
[8]: /es/security/notifications/