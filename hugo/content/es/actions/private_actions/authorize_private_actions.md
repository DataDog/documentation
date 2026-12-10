---
description: Aprenda cómo Datadog autoriza acciones privadas mediante Políticas de
  ejecución y Conexiones.
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: Documentación
  text: Descripción general de Private Actions
- link: /actions/private_actions/enroll_runner/
  tag: Documentación
  text: Inscripción y propiedad
- link: /actions/private_actions/set_up_agent_based/
  tag: Documentación
  text: Configurar un ejecutor de Private Actions
- link: /actions/execution_policies/
  tag: Documentación
  text: Políticas de ejecución
- link: /actions/connections/
  tag: Documentación
  text: Conexiones
title: Autorizar Private Actions
---
## Descripción general {#overview}

Cuando sus flujos de trabajo y aplicaciones utilizan Private Actions, Datadog decide si la acción está permitida y, luego, su **runner de Private Actions** la ejecuta. Antes de que se envíe una tarea a un ejecutor, Datadog verifica si el usuario que realiza la solicitud tiene permiso para actuar en ese ejecutor. Si no está permitida, la tarea nunca se envía.

Esta página explica cómo se toma esa decisión de autorización. Cubre los modelos que Datadog utiliza para permitir o denegar una acción, y qué modelo se aplica a su ejecutor.

## Encuentre su modelo de autorización {#find-your-authorization-model}

Un runner se autoriza mediante uno de los siguientes modelos, según su sitio de Datadog: [**Políticas de ejecución**](#execution-policies) o [**Conexiones**](#connections).

<div class="alert alert-danger">En US1-FED y US2-FED, <a href="/actions/connections/">Conexiones</a> es el modelo de autorización compatible.</div>

El modelo está determinado por la propiedad del runner, establecida una vez cuando el runner se inscribe. Un runner determinado utiliza exactamente uno de estos modelos durante toda su vida útil; no puede combinar ambos en el mismo runner. Debido a que la propiedad se establece por runner, una sola flota basada en el Agent puede incluir runners sin propietario y con propietario, cada uno autorizado por su propio modelo.

- **El runner en el Datadog Agent** depende de cómo se inscribió. Un runner de Agent sin propietario utiliza [Políticas de ejecución](#execution-policies); un runner de Agent con propietario utiliza [Conexiones](#connections).
- **El runner independiente** siempre tiene propietario, por lo que siempre utiliza [Conexiones](#connections).

Para saber cómo la inscripción establece la propiedad de un runner, consulte [Inscripción y propiedad][1].

## Compare los dos modelos {#compare-the-two-models}

|   | Políticas de ejecución | Conexiones |
|---|---|---|
| **Funciona con** | Runners solo en el Datadog Agent | Tanto runners independientes como runners en el Datadog Agent |
| **Cómo se otorga el acceso** | Las etiquetas de Agent apuntan a uno o más conjuntos de runners. Una política gestiona el acceso en toda una flota | Una conexión adjunta a un runner empareja las credenciales con ese runner |
| **Credenciales** | Execution Policies no almacena credenciales. Las acciones pueden usar una [conexión de solo credenciales](#connections) para las credenciales de servicio. | La conexión hace referencia a las credenciales utilizadas para ejecutar la acción |
| **Control** | Detallado: permite o deniega acciones específicas o conjuntos de acciones, además de alcances específicos de la integración | Por runner: una conexión adjunta a un runner apunta solo a ese runner. No restringe la lista de acciones o alcances. |

## Políticas de ejecución {#execution-policies}

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Las políticas de ejecución no están soportadas para su <a href="/getting_started/site">sitio de Datadog</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

**Las políticas de ejecución** son un modelo de autorización para runners en el Datadog Agent. Cada política gestiona el acceso a través de uno o más conjuntos de runners a la vez. En lugar de una conexión independiente por integración por runner, usted utiliza **Agent tags** para definir los Agent de destino. Luego, les adjunta una regla de permitir o denegar.

Las políticas de ejecución también proporcionan un control detallado. Una política puede permitir o denegar acciones específicas o conjuntos de acciones. También puede aplicar alcances específicos de la integración, como los espacios de nombres de Kubernetes de destino para una acción de Kubernetes. Execution Policies autoriza el acceso mediante etiquetas de Agent y lo usan los runners sin propietario en el Agent.

Las acciones que requieren autenticación pueden usar una [conexión de solo credenciales](#connections) para hacer referencia a las credenciales en el Agent de destino. Para obtener instrucciones de configuración, consulte [Manejo de credenciales de acciones privadas][4].

Para obtener más información sobre las políticas de ejecución y cómo configurarlas (objetivos, reglas, control de acceso y uso de políticas de ejecución en flujos de trabajo), consulte [Políticas de ejecución][2].

## Conexiones {#connections}

Una conexión hace referencia a las credenciales necesarias para ejecutar una acción en su servicio. Las credenciales se almacenan localmente con el runner y la conexión apunta a ellas. Puede usar una conexión de una de estas dos maneras:

- **Adjunta a un runner**: La conexión también autoriza el acceso. Apunta a un solo runner, por lo que las credenciales solo las usa el runner previsto. Los runners con propietario usan este modelo, tanto si son independientes como si están en el Datadog Agent.
- **Conexión de solo credenciales**: La conexión no tiene ningún runner adjunto y solo proporciona credenciales. Una [Execution Policy](#execution-policies) autoriza la acción y la conexión funciona en cualquier Agent de destino que defina las credenciales referenciadas. Las conexiones de solo credenciales admiten acciones HTTP y de MongoDB en los runners de Datadog Agent 7.86 o posterior.

En los runners de Datadog Agent 7.86 o posterior, cualquier tipo de conexión puede usar [credenciales del runner][5] definidas en la configuración del Agent. Los runners independientes usan archivos de credenciales.

Para usar una conexión en un flujo de trabajo o aplicación, necesita el permiso adecuado para esa conexión. El acceso a una conexión puede restringirse para que solo las personas que la necesiten puedan usarla en sus flujos de trabajo y aplicaciones.

Para obtener las instrucciones de configuración completas (creación, edición y restricción de conexiones, etiquetas de identificador de conexión y grupos de conexión), consulte [Conexiones][3].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/private_actions/enroll_runner/
[2]: /es/actions/execution_policies/
[3]: /es/actions/connections/
[4]: /es/actions/connections/private_action_credentials/
[5]: /es/actions/connections/private_action_credentials/#runner-credentials-in-the-datadog-agent