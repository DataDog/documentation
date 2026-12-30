---
description: Aprenda cómo Bits Maintenance mantiene actualizado el software en sus
  clústeres de Kubernetes mediante la evaluación, planificación e implementación de
  actualizaciones, un entorno a la vez.
further_reading:
- link: https://www.datadoghq.com/blog/bits-maintenance/
  tag: Blog
  text: Presentamos Bits Maintenance, su compañero de equipo de IA para la aplicación
    de parches y actualizaciones de infraestructura
- link: /bits_ai/bits_maintenance/setup/
  tag: Documentación
  text: Configurar Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: Documentación
  text: Campañas y planes de Bits Maintenance
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: Documentación
  text: Instrucciones y memorias de actualización de Bits Maintenance
- link: /containers/monitoring/
  tag: Documentación
  text: Container Monitoring
title: Bits Maintenance
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Bits Maintenance está en versión preliminar. Utilice este formulario para solicitar acceso.
{{< /callout >}}

Bits Maintenance le ayuda a mantener actualizado el software que se ejecuta en sus clústeres de Kubernetes, incluido el software de código abierto (OSS) y los proyectos proporcionados por proveedores. Cuando un proyecto lanza una nueva versión, Bits Maintenance investiga los cambios e identifica cómo afectan a su entorno. Luego, genera una [campaña][2] de actualización basada en las [instrucciones][4] de su equipo y la ejecuta dentro de los límites establecidos por su equipo.

Los proyectos de código abierto (OSS) lanzan nuevas versiones con frecuencia, a menudo debido a la corrección de vulnerabilidades CVE o a decisiones sobre el fin de su vida útil. Actualizar manualmente puede ser lento y arriesgado: necesita comprender qué cambió, encontrar cambios incompatibles que se apliquen a su flota, actualizar configuraciones, implementar por etapas y verificar los resultados. Bits Maintenance se encarga de este trabajo por usted.

{{< img src="bits_ai/maintenance/overview.png" alt="La página de inicio de Bits Maintenance, que muestra los proyectos de software compatibles conectados a Bits, una campaña en espera de aprobación y una actualización de cert-manager que se ha completado en los clústeres de desarrollo y preproducción y que espera la aprobación humana en producción" style="width:100%;" >}}

Para comenzar, consulte [Configurar Bits Maintenance][6].

## Proyectos OSS compatibles {#supported-oss-projects}

Bits Maintenance admite un conjunto específico de proyectos de Kubernetes de código abierto, incluidos Redis, cert-manager, Argo CD y otros. Consulte la lista completa de proyectos compatibles en [{{< ui >}}Bits Maintenance{{< /ui >}} > {{< ui >}}Coverage{{< /ui >}}][5]. Para solicitar soporte para un proyecto, busque el proyecto en la página {{< ui >}}Coverage{{< /ui >}} y luego haga clic en {{< ui >}}Request Project Coverage{{< /ui >}}.

Bits monitorea cada proyecto compatible. Para cada versión, recopila y analiza el código fuente, las notas de la versión, la documentación y los charts de Helm. Este conocimiento, combinado con los datos de sus clústeres, permite a Bits evaluar cómo las nuevas versiones de software afectan específicamente a sus clústeres.

Algunos proyectos son experimentales, lo que significa que Datadog está evaluando la calidad de los datos y la confiabilidad de la actualización para ese proyecto. Los proyectos experimentales están marcados con un icono de matraz junto al nombre del proyecto. Puede utilizar proyectos experimentales con sus revisiones y aprobaciones habituales.

## Formas de trabajar con Bits Maintenance {#ways-to-work-with-bits-maintenance}

Puede trabajar con Bits Maintenance:
- En la aplicación web de Datadog
- Mediante el [Datadog MCP Server][3], que cuenta con herramientas y skills de Bits Maintenance
- A través de [Bits Chat][1] y Slack (con `@Datadog`)

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_chat/
[2]: /es/bits_ai/bits_maintenance/campaigns_plans/
[3]: /es/mcp_server/
[4]: /es/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions
[5]: https://app.datadoghq.com/bits-ai/maintenance/coverage
[6]: /es/bits_ai/bits_maintenance/setup/