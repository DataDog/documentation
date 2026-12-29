---
aliases:
- /es/security_platform/cspm/frameworks_and_benchmarks
- /es/security/cspm/frameworks_and_benchmarks
- /es/security/misconfigurations/frameworks_and_benchmarks
further_reading:
- link: security/cloud_security_management/setup
  tag: Documentación
  text: Primeros pasos con Cloud Security Misconfigurations
- link: security/default_rules
  tag: Documentación
  text: Explore las reglas de cumplimiento de configuración en la nube para las Cloud
    Security Misconfigurations predeterminadas
- link: security/cloud_security_management/misconfigurations/findings
  tag: Documentación
  text: Busque y explore misconfiguraciones
- link: security/application_security/api_posture/compliance
  tag: Documentación
  text: Compliance de App and API Protection
title: Administre su postura de Compliance de Security
---
Cloud Security Misconfigurations incluye más de 1,300 reglas de cumplimiento listas para usar que evalúan la configuración de sus recursos en la nube e identifican posibles configuraciones incorrectas. Cada [regla de cumplimiento][1] se asigna a uno o más controles dentro de un [estándar de cumplimiento o punto de referencia de la industria][2]. También puede [crear marcos personalizados][30] para definir y medir el cumplimiento con respecto a su propia línea base de seguridad en la nube.

## Visualice su postura de Compliance {#view-your-compliance-posture}

Vea una descripción general de alto nivel de su postura de cumplimiento para cada marco en la página [Compliance][20] de Cloud Security Misconfigurations. Haga clic en un marco para ver un [informe detallado](#explore-compliance-framework-reports) que le brinda información sobre cómo se califica su configuración frente a los requisitos y reglas del marco.

- **Star**: Fije un marco en la parte superior de la tabla.
- **Score**: La [puntuación de postura][3] de las reglas del marco indicado.
- **Change**: La diferencia en la puntuación de postura durante el período seleccionado (el valor predeterminado es 1 mes). Pase el cursor para ver los detalles.
- **Failing Rules**: Todas las reglas del marco que presentan fallas. Pase el cursor para obtener más detalles.
- **Resources Passing**: El porcentaje de los recursos evaluados por las reglas del marco que cumplen todas sus reglas.
- **Framework Overview**: Un [informe detallado](#explore-compliance-framework-reports) que le permite ver cómo se evalúa su cumplimiento de los requisitos y las reglas de un marco.
- **Explore Resources**: Una vista filtrada de la página {{< ui >}}Misconfigurations{{< /ui >}} que muestra los recursos con configuraciones incorrectas para el marco seleccionado.
- **Configure Rules**: Personalice cómo se analiza su entorno y establezca los destinatarios de las notificaciones mediante la modificación de las reglas de cumplimiento de cada marco.

{{< img src="security/cspm/frameworks_and_benchmarks/compliance_reports_5.png" alt="La sección de informes de cumplimiento de la página Compliance de Cloud Security Misconfigurations proporciona una descripción general de alto nivel de su postura de cumplimiento" style="width:100%;">}}

## Explorar informes de marcos de cumplimiento {#explore-compliance-framework-reports}

Los informes de marcos de cumplimiento muestran qué reglas están fallando en su entorno, junto con detalles sobre los recursos mal configurados.

El resumen en la parte superior del informe muestra la [puntuación de postura][3], las cinco fallas de reglas más graves y un desglose detallado de las reglas según su gravedad. También puede explorar su postura pasada con el selector de tiempo, descargar una copia en PDF o CSV del informe y filtrar la página por etiquetas de cuenta, equipo, servicio y entorno.

Debajo del resumen hay un listado completo de todas las reglas asociadas con el marco, organizado de forma predeterminada por requisitos y controles, junto con el número de recursos verificados por la regla, el porcentaje de fallas y el cambio en los recursos que cumplen la regla durante el período de tiempo elegido.

Busque el nombre de una regla para filtrar la lista, o agrupe por requisito, control, gravedad, tipo de recurso o categoría de recurso para organizar la lista. También puede hacer clic en el encabezado de una columna de la tabla para ordenar por esa columna dentro del grupo.

{{< img src="security/cspm/frameworks_and_benchmarks/cis_aws_compliance_report_5.png" alt="El informe del marco de cumplimiento CIS AWS proporciona detalles sobre fallas críticas de reglas" style="width:100%;">}}

Seleccione una regla para ver detalles sobre los recursos mal configurados, la descripción de la regla, su mapeo de marco o referencia de la industria, y los pasos de remediación sugeridos. Luego, puede hacer clic en un recurso específico para obtener más detalles.

{{< img src="security/cspm/frameworks_and_benchmarks/failed-finding3.png" alt="El panel lateral de reglas de cumplimiento incluye información sobre la regla y los recursos cuyas configuraciones incorrectas provocaron fallas" style="width:75%;">}}

## Realice un seguimiento de la postura de cumplimiento con paneles {#track-compliance-posture-with-dashboards}

Puede utilizar paneles para ver las puntuaciones de postura de equipos, servicios, cuentas, entornos y más. Estos datos pueden ayudarle a priorizar sus esfuerzos de remediación, programar informes, colocar datos de seguridad junto a datos de observabilidad y costos, e integrar aplicaciones y flujos de trabajo para que pueda iniciarlos directamente desde su vista de informes. Para obtener más información, consulte [Dashboards][4].

Puede graficar los datos de cumplimiento de su organización en paneles utilizando la métrica `datadog.csm.findings.count`.

<div class="alert alert-info">Esta métrica estima los valores reales en la página de Compliance, y se espera cierto margen de error. Puede filtrar la <a href="https://app.datadoghq.com/security/compliance/home/essential-cloud-security-controls">Compliance Framework page</a> para ver los valores exactos de cualquier combinación de cuenta, servicio, entorno y equipo.</div>

## Mostrar u ocultar marcos de cumplimiento {#show-or-hide-compliance-frameworks}

Puede ocultar marcos de la lista en la página [Compliance][20], para que pueda centrarse en los que son más relevantes para su organización.

Para ocultar un marco, ya sea en la página de Compliance o en una página para un marco específico, haga clic en el botón {{< ui >}}Options{{< /ui >}} {{< img src="icons/kebab.png" alt="Botón de opciones" inline="true" style="height:1em">}}, luego haga clic en {{< ui >}}Hide framework{{< /ui >}}.

Luego, en la página de Compliance, puede usar el interruptor {{< ui >}}Show hidden frameworks{{< /ui >}} para mostrar los marcos ocultos en la parte inferior de la lista, o para ocultarlos por completo. Cuando el interruptor está activado, puede hacer clic en {{< ui >}}Show{{< /ui >}} junto a cualquier marco oculto para volver a agregarlo a la lista.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/default_rules/
[2]: /es/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/supported_frameworks/
[3]: /es/glossary/#security-posture-score
[4]: /es/dashboards
[20]: https://app.datadoghq.com/security/compliance
[30]: /es/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/custom_frameworks