---
aliases:
- /es/service_management/workflows/private_actions/
- /es/service_management/app_builder/private_actions/
description: Ejecute acciones en servicios de su red privada desde productos de Datadog,
  utilizando un private action runner como capa de ejecución y autorización para acciones
  en entornos locales.
disable_toc: false
further_reading:
- link: /actions/private_actions/getting_started
  tag: Documentación
  text: Introducción a las Private Actions
- link: /actions/private_actions/set_up_agent_based
  tag: Documentación
  text: Configurar un ejecutor de Private Actions
- link: /actions/private_actions/enroll_runner
  tag: Documentación
  text: Inscripción y propiedad
- link: /actions/connections
  tag: Documentación
  text: Conexiones
- link: /actions/private_actions/authorize_private_actions/
  tag: Documentación
  text: Autorizar Private Actions
title: Private Actions
---
## Descripción general {#overview}

Las acciones privadas le permiten ejecutar acciones contra servicios en su red privada, tales como clústeres de Kubernetes, hosts internos, bases de datos y API internas, sin exponer esos servicios a la internet pública. Usted las ejecuta a través de un private action runner que despliega en su entorno, ya sea dentro del Datadog Agent (recomendado) o como un standalone runner. Los productos de Datadog que utilizan acciones privadas incluyen Workflow Automation, App Builder, Datadog MCP e investigaciones de Bits AI.

Las acciones privadas dependen de dos capas:

- [**El private action runner**](#private-action-runner) ejecuta las acciones. Se ejecuta en su red, recibe tareas de acción de Datadog, ejecuta cada tarea contra el servicio de destino y devuelve el resultado a Datadog.
- [**La capa de autorización**](#authorization-models) se gestiona en Datadog. Define qué usuarios y productos pueden ejecutar qué acciones en qué runners y concede o deniega cada acción antes de que llegue a un runner. Las acciones que un runner tiene permitido ejecutar también están restringidas del lado del Agent mediante la lista de acciones permitidas en la configuración del Agent (`datadog.yaml`).

<div class="alert alert-danger">En los sitios US1-FED y US2-FED, el <a href="/actions/private_actions/set_up_standalone">standalone runner</a> es el private action runner admitido y las <a href="/actions/connections/">Connections</a> son el modelo de autorización admitido.</div>

## Private action runner {#private-action-runner}

El private action runner es el componente que usted despliega en su entorno para ejecutar acciones privadas. Abre una conexión saliente hacia Datadog, sondea tareas de acción, ejecuta cada tarea contra el servicio de destino y devuelve el resultado.

{{< img src="actions/private_actions/private_action_runner_-_diagram_workflow.png" alt="Diagrama general que ilustra cómo funcionan las acciones privadas" style="width:90%;" >}}

El private action runner está disponible en las siguientes modalidades:

**Runner en el Datadog Agent (recomendado)**: un componente del Datadog Agent que usted habilita con un solo parámetro de configuración. Esta opción se recomienda para nuevas implementaciones en sitios comerciales de Datadog, particularmente si usted ya utiliza el Agent y desea gestionar el runner a través del ciclo de vida del Agent. Para conocer los pasos de instalación, consulte [Configurar un private action runner en el Datadog Agent][1].

**Standalone runner**: un contenedor dedicado que usted instala y gestiona independientemente del Datadog Agent. En los sitios comerciales de Datadog, utilice esta opción cuando necesite una integración que aún no esté disponible en el Agent. El standalone runner se admite en modo de mantenimiento. En US1-FED y US2-FED, es la opción de implementación compatible para Private Actions. Para conocer los pasos de instalación, consulte [Configurar un standalone runner][2].

## Modelos de autorización {#authorization-models}

Datadog ofrece dos modelos de autorización. El modelo que utiliza un runner se establece cuando se inscribe el runner y se deriva de la propiedad del runner. Para obtener más información, consulte [Inscripción y propiedad][3].

**Execution Policies** se aplican a los runners en el Datadog Agent y están diseñadas para administrar el acceso a escala. En lugar de crear una conexión independiente para cada integración en cada runner, utilice tags del Agent para dirigir uno o más conjuntos de runners. Execution Policies también le brindan un control detallado: puede permitir o denegar acciones específicas o conjuntos de acciones, y aplicar alcances específicos de la integración, como los namespaces de Kubernetes de destino para una acción de Kubernetes.

**Connections** hacen referencia a las credenciales de servicio. Las conexiones adjuntas a un runner también autorizan el acceso a ese runner y están disponibles tanto para los runners en el Datadog Agent como para los runners independientes. Una [conexión solo de credenciales][9] no tiene ningún runner adjunto y proporciona credenciales para acciones autorizadas por una [Execution Policy][5]. Para la configuración de credenciales, consulte [Manejo de credenciales de acciones privadas][8].

Para comparar los dos modelos y decidir cuál se aplica a su runner, consulte [Autorizar acciones privadas][4].

## Próximos pasos {#next-steps}

- **Si es nuevo en las acciones privadas**: Siga [Introducción a las acciones privadas][7] para implementar un runner y ejecutar su primera acción.
- **Tiene un runner en el Datadog Agent y desea un control de acceso para toda la flota**: Autorícelo con [Execution Policies][5].
- **Tiene un runner en el Agent o un runner independiente y desea autorizar un solo runner**: Autorícelo con [Connections][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/private_actions/set_up_agent_based/
[2]: /es/actions/private_actions/set_up_standalone/
[3]: /es/actions/private_actions/enroll_runner/
[4]: /es/actions/private_actions/authorize_private_actions/
[5]: /es/actions/execution_policies/
[6]: /es/actions/connections/
[7]: /es/actions/private_actions/getting_started/
[8]: /es/actions/connections/private_action_credentials/
[9]: /es/actions/private_actions/authorize_private_actions/#connections