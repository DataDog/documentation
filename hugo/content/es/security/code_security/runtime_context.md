---
description: Consulte los servicios a los que se asignan sus hallazgos de análisis
  estático de código, Software Composition Analysis, Secret Scanning e IaC Security,
  así como los riesgos de tiempo de ejecución que conllevan dichos servicios.
further_reading:
- link: /security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
  tag: Documentación
  text: Vincule los hallazgos a los servicios y equipos de Datadog
- link: /software_catalog/
  tag: Documentación
  text: Software Catalog
- link: /integrations/guide/source-code-integration/
  tag: Documentación
  text: Source Code Integration de Datadog
- link: /security/security_inbox/
  tag: Documentación
  text: Security Inbox
title: Priorice los hallazgos con contexto de tiempo de ejecución
---
Los escaneos estáticos informan problemas en cualquier parte de sus repositorios, incluidos el código de prueba y los módulos que nunca se ejecutan en producción. El contexto de tiempo de ejecución muestra los servicios a los que se asigna cada hallazgo y los riesgos de tiempo de ejecución que conllevan esos servicios, para que pueda corregir primero los hallazgos en los servicios activos y expuestos.

El contexto de tiempo de ejecución está disponible para:

- [Análisis estático de código (SAST)][1]
- [Software Composition Analysis (SCA)][2]
- [Secret Scanning][3]
- [Infrastructure as Code (IaC) Security][4]

## Cómo funciona el contexto de tiempo de ejecución {#how-runtime-context-works}

El contexto de tiempo de ejecución proviene de los servicios a los que se asigna cada hallazgo. Los hallazgos de los escaneos de repositorios en los cuatro productos comparten una asignación de servicio. Los hallazgos de SCA en tiempo de ejecución se detectan en un servicio en ejecución, por lo que se asignan directamente a ese servicio. Para obtener más detalles, consulte la sección [Cómo se asignan los hallazgos a los servicios](#how-findings-are-mapped-to-services).

- **Hallazgos asignados a un servicio**: Cada hallazgo hereda los riesgos de tiempo de ejecución de su servicio.
- **Hallazgos asignados a más de un servicio**: Un riesgo de tiempo de ejecución se aplica si alguno de los servicios asignados lo presenta.
- **Hallazgos no asignados**: Los hallazgos no muestran insignias de riesgo y mantienen su gravedad actual. Datadog nunca trata los hallazgos no asignados como de bajo riesgo.

Para los hallazgos de SCA, la mayoría de los riesgos de tiempo de ejecución ajustan el Datadog Severity Score. Para obtener más detalles, consulte [cómo SCA calcula el Datadog Severity Score][9]. Para los hallazgos de SAST, Secret Scanning e IaC Security, los riesgos de tiempo de ejecución son informativos: no cambian el Datadog Severity Score.

## Riesgos de tiempo de ejecución {#runtime-risks}

Los riesgos de tiempo de ejecución le ayudan a decidir qué hallazgos corregir primero, según cómo se ejecuten los servicios asignados. No todos los riesgos están disponibles para todos los productos.

| Riesgo de tiempo de ejecución | Cómo se evalúa | SAST | SCA | Secret Scanning | IaC Security |
| --- | --- | --- | --- | --- | --- |
| Servicio en producción | El servicio se ejecuta en un entorno de producción. | Sí | Sí | Sí | Sí |
| Servicio expuesto a ataques | El servicio ha recibido ataques en los últimos 15 días. | Sí | Sí | No | Sí |
| Acceso a datos confidenciales | El servicio se ejecuta en una infraestructura que tiene acceso a datos confidenciales. | Sí | Sí | No | Sí |
| Acceso privilegiado | El servicio se ejecuta con privilegios elevados o puede asumir un rol privilegiado. | Sí | Sí | Sí | Sí |
| Accesible públicamente | El servicio es accesible desde internet. | Sí | Sí | Sí | Sí |

Los hallazgos de SCA también incluyen señales sobre la vulnerabilidad en sí, como si es alcanzable, la disponibilidad de exploits y las puntuaciones del Exploit Prediction Scoring System (EPSS). Para obtener más detalles, consulte [cómo SCA calcula el Datadog Severity Score][9].

## Usar contexto de tiempo de ejecución {#use-runtime-context}

El contexto de tiempo de ejecución aparece dondequiera que trabaje con hallazgos, desde el filtrado de listas hasta la inspección de un hallazgo individual y el seguimiento del riesgo en la página Summary.

### En los exploradores {#in-the-explorers}

En {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Vulnerabilities{{< /ui >}}, utilice los exploradores {{< ui >}}Static Code (SAST){{< /ui >}}, {{< ui >}}Libraries (SCA){{< /ui >}}, {{< ui >}}Secret Scanning (Secrets){{< /ui >}} y {{< ui >}}Infrastructure as Code (IaC){{< /ui >}} para filtrar los hallazgos de servicios en producción y expuestos, de modo que pueda priorizarlos.

- En el grupo de facetas {{< ui >}}Risks{{< /ui >}}, filtre por cada riesgo de tiempo de ejecución que se aplique al producto, como {{< ui >}}Service in Production{{< /ui >}} y {{< ui >}}Service Exposed to Attacks{{< /ui >}}. En el explorador de IaC, estas facetas son {{< ui >}}In Production{{< /ui >}} y {{< ui >}}Exposed to Attacks{{< /ui >}}.
- Cada hallazgo muestra insignias de riesgo debajo de su título, como {{< ui >}}Service In Production{{< /ui >}} o {{< ui >}}Exposed to attacks{{< /ui >}}. Los hallazgos de IaC Security muestran {{< ui >}}In production{{< /ui >}} en lugar de {{< ui >}}Service In Production{{< /ui >}}. Pase el cursor sobre una insignia para ver qué significa.

{{< img src="code_security/runtime_context/explorer-risks-facets.png" alt="El explorador de análisis estático de código filtrado por dos facetas de Risks, con insignias de riesgo de tiempo de ejecución en cada hallazgo" style="width:100%;" >}}

Los hallazgos no asignados nunca coinciden con un filtro de riesgo de tiempo de ejecución. Si un filtro de riesgo no arroja resultados, elimínelo para ver más hallazgos.

### En el panel lateral del hallazgo {#in-the-finding-side-panel}

El panel lateral del hallazgo muestra los servicios a los que se asigna un hallazgo y los riesgos de tiempo de ejecución que conllevan esos servicios, para que pueda evaluar qué tan urgente es el hallazgo.

- **{{< ui >}}Related To{{< /ui >}}**: Para hallazgos de SAST, Secret Scanning e IaC Security, los servicios a los que se asigna el hallazgo. Pase el cursor sobre la etiqueta para ver cómo Datadog asigna los hallazgos a los servicios y cómo corregir una asignación incorrecta. Si un hallazgo no se asigna a ningún servicio, los hallazgos de SAST y Secret Scanning muestran {{< ui >}}Missing Service{{< /ui >}}, y los hallazgos de IaC Security ocultan esta fila.
- **{{< ui >}}Repositories{{< /ui >}} y {{< ui >}}Impacted services{{< /ui >}}**: Para hallazgos de SCA, la sección {{< ui >}}Repositories{{< /ui >}} muestra los servicios asignados a cada hallazgo a partir de un escaneo de repositorio, y la sección {{< ui >}}Impacted services{{< /ui >}} enumera los servicios donde Runtime SCA detectó la biblioteca. Para obtener más detalles, consulte [Ver detalles de la vulnerabilidad][10].
- **Insignias de riesgo**: Para hallazgos de SAST, Secret Scanning e IaC Security, el encabezado del panel muestra los riesgos de tiempo de ejecución que se aplican al producto.
- **{{< ui >}}Severity Breakdown{{< /ui >}}**: La puntuación base, una tarjeta para cada factor de riesgo que muestra si el factor redujo, aumentó o no cambió la puntuación, y el Datadog Severity Score final. Para los hallazgos de SCA, expanda una fila en la sección {{< ui >}}Repositories{{< /ui >}} para ver su desglose de gravedad.

{{< img src="code_security/runtime_context/side-panel-related-to.png" alt="Las secciones Detected In y Related To de un panel lateral de hallazgos, con dos servicios asignados" style="width:70%;" >}}

{{< img src="code_security/runtime_context/side-panel-severity-breakdown.png" alt="La pestaña Severity Breakdown de un panel lateral de hallazgos, con una fila para cada riesgo de tiempo de ejecución" style="width:100%;" >}}

### En la página Summary {#on-the-summary-page}

En la página [{{< ui >}}Code Security Summary{{< /ui >}}][5], el contexto de tiempo de ejecución muestra cuántos hallazgos de SAST y SCA hay en los servicios de producción y en los servicios expuestos a ataques, para que pueda realizar un seguimiento del riesgo en todos los repositorios y equipos.

- En la sección {{< ui >}}Code vulnerabilities{{< /ui >}}, seleccione {{< ui >}}Static (SAST){{< /ui >}} para ver un embudo de hallazgos de SAST: {{< ui >}}Default branch{{< /ui >}}, {{< ui >}}In your services{{< /ui >}}, {{< ui >}}In Production{{< /ui >}} y {{< ui >}}Exposed to Attacks{{< /ui >}}.
- En la sección {{< ui >}}Library vulnerabilities{{< /ui >}}, un embudo muestra los hallazgos de SCA: {{< ui >}}Default branch{{< /ui >}}, {{< ui >}}In Production{{< /ui >}}, {{< ui >}}Exploit Available{{< /ui >}} y {{< ui >}}Exposed to Attacks{{< /ui >}}.
- Debajo de cada embudo, aparecen recuentos para los riesgos de tiempo de ejecución que no son etapas del embudo, como {{< ui >}}Publicly Accessible{{< /ui >}}, {{< ui >}}Access to Sensitive Data{{< /ui >}} y {{< ui >}}Privileged Access{{< /ui >}}. Los riesgos sin hallazgos coincidentes están ocultos.
- En la sección {{< ui >}}Code vulnerabilities grouped{{< /ui >}}, seleccione {{< ui >}}Static (SAST){{< /ui >}} para agrupar los hallazgos de SAST por repositorio y equipo.

{{< img src="code_security/runtime_context/summary-funnel.png" alt="El embudo de vulnerabilidades de código estático en la página de resumen de Code Security" style="width:100%;" >}}

Haga clic en una etapa del embudo o en un recuento de riesgos para abrir el explorador filtrado para mostrar esos hallazgos.

## Cómo se asignan los hallazgos a los servicios {#how-findings-are-mapped-to-services}

Datadog combina varias fuentes para asignar hallazgos a los servicios, incluyendo ubicaciones de código de Software Catalog, datos de tiempo de ejecución de sus servicios, análisis de sus repositorios, Error Tracking y nombres de servicios. Un hallazgo puede asignarse a más de un servicio. Para obtener detalles sobre cada fuente y cómo controlar la asignación con las ubicaciones de código de Software Catalog, consulte [Vincular hallazgos a servicios y equipos de Datadog][6].

Una asignación significa que el archivo del hallazgo está relacionado con el servicio. Esto no confirma que el archivo sea parte de la versión del servicio que está implementada.

Para los hallazgos de IaC Security, un servicio asignado significa que el archivo de IaC se encuentra en el repositorio o en los archivos de implementación de ese servicio. Esto no confirma que la configuración incorrecta esté presente en el servicio en ejecución.

## Asigne más hallazgos a servicios {#map-more-findings-to-services}

Los hallazgos sin un servicio asignado no tienen contexto de tiempo de ejecución, por lo que asignar más código a los servicios le permite priorizar más hallazgos según el riesgo. Utilice uno o ambos de estos métodos:

- **Agregue ubicaciones de código en el Software Catalog (recomendado)**: Agregue `codeLocations` a la definición del servicio en el [Software Catalog][8]. Esta es la única forma de controlar la asignación explícitamente y no requiere volver a implementar el servicio.
- **Informe metadatos de Git desde sus servicios**: Configure cada servicio creado a partir del repositorio para informar metadatos de Git, de modo que Datadog pueda vincular el servicio a su repositorio y asignar hallazgos automáticamente. Por ejemplo, establezca `DD_GIT_REPOSITORY_URL=github.com/<org>/<repo>` y `DD_GIT_COMMIT_SHA=$(git rev-parse HEAD)`, luego vuelva a implementar el servicio para que informe los nuevos valores. Consulte [Source Code Integration de Datadog][7].

Los cambios en la asignación pueden tardar hasta 24 horas en aplicarse a sus hallazgos.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/code_security/static_analysis/
[2]: /es/security/code_security/software_composition_analysis/
[3]: /es/security/code_security/secret_scanning/
[4]: /es/security/code_security/iac_security/
[5]: https://app.datadoghq.com/security/code-security/summary
[6]: /es/security/code_security/static_analysis/setup/#link-findings-to-datadog-services-and-teams
[7]: /es/integrations/guide/source-code-integration/
[8]: /es/software_catalog/
[9]: /es/security/code_security/software_composition_analysis/#datadog-severity-score
[10]: /es/security/code_security/software_composition_analysis/#view-vulnerability-details