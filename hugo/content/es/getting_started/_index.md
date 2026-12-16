---
aliases:
- /es/overview
- /es/getting_started/faq/
cascade:
  algolia:
    category: Getting Started
    rank: 50
description: Introducción a la plataforma de observabilidad de Datadog con guías para
  la instalación, configuración y primeros pasos con las funciones clave.
disable_sidebar: true
further_reading:
- link: https://learn.datadoghq.com/
  tag: Learning Center
  text: Realice un curso para empezar con Datadog
- link: https://datadoghq.com/blog/
  tag: Blog
  text: Conozca los nuevos productos y funciones de Datadog, las integraciones y mucho
    más
- link: https://app.datadoghq.com/help/quick_start
  tag: App
  text: Explore la guía de inicio rápido
- link: https://learn.datadoghq.com/courses/introduction-to-observability
  tag: Learning Center
  text: Introducción a la observabilidad
title: Primeros pasos
---
## ¿Qué es Datadog? {#what-is-datadog}

Datadog es una plataforma de observabilidad que admite todas las fases del desarrollo de software en cualquier pila tecnológica. La plataforma consta de muchos productos que le ayudan a crear, probar, monitorizar, depurar, optimizar y proteger su software. Estos productos se pueden utilizar individualmente o combinados en una solución personalizada.

La siguiente tabla enumera algunos ejemplos de productos de Datadog:

<table>
    <thead>
        <th>Categoría</th>
        <th>Ejemplos de productos</th>
    </thead>
    <tr>
        <td><p><strong>Desarrollo</strong></p></td>
        <td>
        <ul>
        <li>Resalte las vulnerabilidades del código en su editor de texto o en GitHub con <a href="/security/code_security/">Code Security</a>.</li>
        </ul>
        </td>
    </tr>
    <tr>
        <td><p><strong>Pruebas</strong></p></td>
        <td>
            <ul>
                <li>Bloquee el despliegue de código defectuoso en producción con <a href="/pr_gates/">PR Gates</a>.</li>
                <li>Simule usuarios en todo el mundo para probar su aplicación web, API o aplicación móvil con <a href="/synthetics/">Synthetic Monitoring</a>.</li>
            </ul>
        </td>
    </tr>
    <tr>
        <td><p><strong>Monitorización</strong></p></td>
        <td>
            <ul>
                <li>Ingiera <a href="/logs/">registros</a>, <a href="/metrics/">métricas</a>, <a href="/events/">eventos</a> y <a href="/tracing/glossary/#trace">trazas de red</a> con un control granular sobre el procesamiento, la agregación y las <a href="/monitors/">alertas.</a></li>
                <li>Evalúe el rendimiento del host con <a href="/profiler/">Continuous Profiler</a>.</li>
                <li>Evalúe el rendimiento de la aplicación con <a href="/tracing/">Application Performance Monitoring</a>.</li>
            </ul>
        </td>
    </tr>
    <tr>
        <td><p><strong>Resolución de problemas</strong></p></td>
        <td>
            <ul>
                <li>Gestione <a href="/error_tracking/">errores</a> e <a href="/incident_response/incident_management/">incidentes</a> con resúmenes de los problemas y sugerencias para solucionarlos.</li>
                <li>Mida la pérdida de usuarios y detecte su frustración con <a href="/real_user_monitoring/">Real User Monitoring</a>.</li>
            </ul>
        </td>
    </tr>
    <tr>
        <td><p><strong>Seguridad</strong></p></td>
        <td>
            <ul>
                <li>Detecte amenazas y ataques con <a href="/security/">Datadog Security</a>.</li>
            </ul>
        </td>
    </tr>
</table>

Además, cientos de [integraciones][1] le permiten incorporar las funciones de Datadog a las tecnologías que ya utiliza. Por ejemplo, la [integración de AWS][2] recopila registros, eventos y métricas de más de 90 servicios de AWS.

## Más información {#learn-more}

{{< learning-center-callout header="Únase a una sesión de seminario web de capacitación" hide_image="true" btn_title="Sign Up" btn_url="https://www.datadoghq.com/technical-enablement/session/datadog-overview/">}}
  Esta sesión de capacitación básica ayuda a responder a la pregunta clave: "¿Qué es Datadog y qué puede hacer por mí?" Aprenderá a enviar datos a Datadog y qué páginas visitar para comprender mejor el estado de sus diversos entornos, aplicaciones e infraestructura.
{{< /learning-center-callout >}}

### Realice un curso {#take-a-course}
El Datadog Learning Center ofrece experiencia práctica con la plataforma Datadog. Los [cursos de introducción][3] cubren prácticas de observabilidad, conceptos clave de Datadog y mucho más.

Para obtener una introducción rápida a la navegación por Datadog, pruebe el [curso Quick Start][4].

### Profundice en un área de producto {#dive-deeper-into-a-product-area}
{{< whatsnext desc="Empiece con una de las siguientes guías:">}}
{{< nextlink href="/getting_started/application" >}}<u>Datadog</u>: Descubra cómo utilizar la interfaz de usuario de Datadog: Dashboards, infrastructure list, maps y mucho más.{{< /nextlink >}}
{{< nextlink href="/getting_started/site" >}}<u>Datadog Site</u>: Seleccione el sitio de Datadog adecuado para su región y sus requisitos de seguridad.{{< /nextlink >}}
{{< nextlink href="/getting_started/devsecops" >}}<u>DevSecOps Bundles</u>: Empiece con los bundles Infrastructure DevSecOps.{{< /nextlink >}}
{{< nextlink href="/getting_started/agent" >}}<u>Agent</u>: Envíe métricas y eventos desde sus hosts a Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/api" >}}<u>API</u>: Empiece con la API HTTP de Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/integrations" >}}<u>Integrations</u>: Aprenda a recopilar métricas, trazas y registros con las integraciones de Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/search" >}}<u>Search</u>: Aprenda los fundamentos de la búsqueda y el filtrado en los productos de Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/tagging" >}}<u>Tags</u>: Empiece a etiquetar sus métricas, registros y trazas.{{< /nextlink >}}
{{< nextlink href="/getting_started/opentelemetry" >}}<u>OpenTelemetry</u>: Aprenda a enviar métricas, trazas y registros de OpenTelemetry a Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/learning_center" >}}<u>Learning Center</u>: Siga una ruta de aprendizaje, realice un curso o una práctica a su ritmo y explore el programa de certificación de Datadog.{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Servicios de plataforma:">}}
{{< nextlink href="/getting_started/dashboards" >}}<u>Dashboards</u>: Cree, comparta y mantenga dashboards que respondan a las preguntas de trabajo que le importan.{{< /nextlink >}}
{{< nextlink href="/getting_started/incident_management" >}}<u>Incident Management</u>: Comunique los problemas de sus sistemas y haga un seguimiento de ellos.{{< /nextlink >}}
{{< nextlink href="/getting_started/monitors" >}}<u>Monitors</u>: Configure alertas y notificaciones para que su equipo sepa cuándo se producen cambios críticos.{{< /nextlink >}}
{{< nextlink href="/getting_started/notebooks" >}}<u>Notebooks</u>: Combine gráficos en directo, métricas, registros y monitores para aislar problemas y crear guías interactivas.{{< /nextlink >}}
{{< nextlink href="/account_management/organization_topology" >}}<u>Organization Topology</u>: Elija entre implementaciones de Datadog de una o varias organizaciones y gestione el aislamiento con controles de acceso.{{< /nextlink >}}
{{< nextlink href="/getting_started/teams" >}}<u>Teams</u>: Cree un modelo de propiedad fiable sincronizando los datos del equipo desde proveedores de identidad, GitHub y otras fuentes con Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/workflow_automation" >}}<u>Workflow Automation</u>: Automatice procesos integrales en respuesta a alertas y señales de seguridad.{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Producto:">}}
{{< nextlink href="/getting_started/containers" >}}<u>Containers</u>: Aprenda a utilizar Agent Autodiscovery y Datadog Operator.{{< /nextlink >}}
{{< nextlink href="/getting_started/serverless" >}}<u>Serverless for AWS Lambda</u>: Aprenda a recopilar métricas, registros y trazas de su infraestructura serverless.{{< /nextlink >}}
{{< nextlink href="/getting_started/internal_developer_portal" >}}<u>Internal Developer Portal</u>: Unifique la telemetría, los metadatos y los flujos de trabajo para acelerar la entrega. {{< /nextlink >}}
{{< nextlink href="/getting_started/tracing" >}}<u>Tracing</u>: Configure el Agent para trazar una aplicación pequeña.{{< /nextlink >}}
{{< nextlink href="/getting_started/profiler" >}}<u>Profiler</u>: Utilice Continuous Profiler para encontrar y solucionar problemas de rendimiento en su código.{{< /nextlink >}}
{{< nextlink href="/getting_started/database_monitoring" >}}<u>Database Monitoring</u>: Consulte el estado y el rendimiento de las bases de datos y solucione rápidamente cualquier problema que surja.{{< /nextlink >}}
{{< nextlink href="/getting_started/synthetics" >}}<u>Synthetic Monitoring</u>: Empiece a probar y monitorizar sus endpoints de API y recorridos de negocio clave con pruebas Synthetic.{{< /nextlink >}}
{{< nextlink href="/getting_started/continuous_testing" >}}<u>Continuous Testing</u>: Ejecute pruebas Synthetic de extremo a extremo en sus pipelines de CI e IDE.{{< /nextlink >}}
{{< nextlink href="/getting_started/session_replay" >}}<u>Session Replay</u>: Obtenga una visión detallada de cómo interactúan los usuarios con su producto mediante Session Replays.{{< /nextlink >}}
{{< nextlink href="/getting_started/application_security" >}}<u>App and API Protection</u>: Descubra las mejores prácticas para que su equipo empiece a trabajar con AAP.{{< /nextlink >}}
{{< nextlink href="/getting_started/cloud_security_management" >}}<u>Cloud Security</u>: Descubra las mejores prácticas para que su equipo empiece a trabajar con Cloud Security.{{< /nextlink >}}
{{< nextlink href="/getting_started/cloud_siem" >}}<u>Cloud SIEM</u>: Descubra las mejores prácticas para que su equipo empiece a trabajar con Cloud SIEM.{{< /nextlink >}}
{{< nextlink href="/getting_started/logs" >}}<u>Logs</u>: Envíe sus primeros registros y utilice el procesamiento de registros para enriquecerlos.{{< /nextlink >}}
{{< nextlink href="/getting_started/ci_visibility" >}}<u>CI Visibility</u>: Recopile datos de pipelines de CI configurando integraciones con sus proveedores de CI.{{< /nextlink >}}
{{< nextlink href="/getting_started/feature_flags" >}}<u>Feature Flags</u>: Gestione el despliegue de funcionalidades y personalice las experiencias de los usuarios con observabilidad integrada.{{< /nextlink >}}
{{< nextlink href="/getting_started/test_optimization" >}}<u>Test Optimization</u>: Recopile datos de pruebas de CI configurando servicios de prueba en Datadog.{{< /nextlink >}}
{{< nextlink href="/getting_started/test_impact_analysis" >}}<u>Test Impact Analysis</u>: Optimice su conjunto de pruebas y reduzca los costes de CI ejecutando solo las pruebas relevantes para los cambios en su código.{{< /nextlink >}}
{{< nextlink href="/getting_started/code_security" >}}<u>Code Security</u>: Analice el código propio y las bibliotecas de código abierto de sus aplicaciones desde el desarrollo hasta el tiempo de ejecución.{{< /nextlink >}}
{{< /whatsnext >}}

## Pruebe un producto o una funcionalidad en Preview {#try-a-preview-product-or-feature}

Los equipos de producto de Datadog añaden frecuentemente nuevas funcionalidades que podrían resultarle útiles. Puede probar algunas de ellas antes de que estén disponibles de forma general para comprobar si le resultan útiles y darnos su opinión para mejorarlas. Para ver una lista completa de las versiones Preview activas, obtener más información e inscribirse para participar, vaya a [Datadog Product Preview Program][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/integrations/
[2]: /es/integrations/amazon_web_services/
[3]: https://learn.datadoghq.com/collections/getting-started
[4]: https://learn.datadoghq.com/courses/course-quickstart
[5]: https://www.datadoghq.com/product-preview/