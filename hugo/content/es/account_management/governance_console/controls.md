---
description: Cómo utilizar los controles de Governance Console para aplicar configuraciones
  coherentes y mejores prácticas organizativas en todo un entorno de Datadog.
further_reading:
- link: https://www.datadoghq.com/blog/governance-console/
  tag: Blog
  text: Centralice la gestión de la observabilidad con Datadog Governance Console
title: Controles
---
## Descripción general {#overview}
Los controles de Governance Console auditan y aplican los estándares organizativos. Puede utilizar estos controles para automatizar tareas de higiene y calidad que normalmente requieren esfuerzo manual, como la gestión de claves de API no utilizadas o la aplicación de estándares de etiquetado.

## Uso de controles {#using-controls}

1. En la página de Governance Console [Controls][1], seleccione un control. 
2. {{< ui >}}Configure detection{{< /ui >}}.

   En {{< ui >}}Scope detections{{< /ui >}}, introduzca los parámetros para definir el comportamiento del control. Los valores predeterminados de Datadog se basan en las mejores prácticas, pero puede ajustar el valor de cada parámetro para relajar o endurecer el estándar para su organización.

   <div class="alert alert-info">Si utiliza varias suborganizaciones de Datadog, el comportamiento y el alcance del control se definen por organización y no abarcan varias organizaciones.</div>

   Para verificar su configuración, utilice la pestaña {{< ui >}}Manual Mitigation{{< /ui >}} para ver qué está detectando este control.

   Si un control detecta menos activos de los que espera, compruebe si excluye los activos sin uso registrado. De forma predeterminada, los controles {{< ui >}}Unused API Keys{{< /ui >}} y {{< ui >}}Unused Application Keys{{< /ui >}} omiten las claves sin historial de uso. El control {{< ui >}}Unused Dashboards{{< /ui >}} también omite los paneles sin historial de visualización. Para incluir estos activos, establezca {{< ui >}}Include Keys Without Usage History{{< /ui >}} o {{< ui >}}Include Dashboards Without View History{{< /ui >}} en {{< ui >}}True{{< /ui >}}. El control marca entonces un activo sin historial después de que el activo haya existido durante más tiempo que el umbral de inactividad del control.

3. {{< ui >}}Configure notifications{{< /ui >}}.
   
   En {{< ui >}}Notify users{{< /ui >}}, seleccione los destinatarios de su notificación y la frecuencia. El correo electrónico de notificación resume las detecciones del control identificadas y no resueltas e incluye un enlace al control de Governance Console para revisarlas y tomar medidas de mitigación.
   


4. {{< ui >}}Configure automatic enforcement{{< /ui >}}.

   Cuando {{< ui >}}Enforce control{{< /ui >}} está desactivado, un control requiere mitigación manual. Activar {{< ui >}}Enforce control{{< /ui >}} habilita medidas automatizadas para hacer cumplir las normas. La automatización permite a los administradores automatizar la actividad de limpieza sin tener que revisar y aplicar manualmente cada cambio.

   Para {{< ui >}}Select automated mitigation{{< /ui >}}, seleccione una mitigación. Si selecciona {{< ui >}}Manual{{< /ui >}} (predeterminado), el control detecta activos que no cumplen con las normas y usted puede tomar medidas manualmente según estas detecciones. Consulte [mitigación manual](#manual-mitigation).

   Si selecciona {{< ui >}}Workflow{{< /ui >}}, busque y seleccione un Datadog Workflow existente para ejecutarlo cuando el control detecte activos que no cumplen con las normas. Consulte [mitigación de flujo de trabajo](#workflow-mitigation).

   Después de seleccionar un flujo de trabajo, utilice {{< ui >}}Edit{{< /ui >}} para ver o editar el flujo de trabajo completo, o {{< ui >}}Change Associated Workflow{{< /ui >}} para seleccionar un flujo de trabajo diferente.

   Para retrasar la mitigación, ingrese un número de días en {{< ui >}}Remediation Delay{{< /ui >}}. Puede retrasar la corrección hasta por 1 semana. Esto otorga tiempo adicional para que los administradores tomen medidas adicionales antes de que ocurra la aplicación automática.

## Mitigación manual {#manual-mitigation}

Utilice la pestaña {{< ui >}}Manual Mitigation{{< /ui >}} para ver todas las detecciones. 

{{< img src="account_management/governance_console/manual-mitigation-2.png" alt="La pestaña Manual Mitigation, que muestra una lista de detecciones en la que se pueden hacer búsquedas. Cada detección tiene tres opciones: Delay mitigation, Ignore detection y Mitigate now." style="width:100%;" >}}

Pase el cursor sobre cada detección para ver las opciones:
- {{< ui >}}Delay mitigation{{< /ui >}}: Retrasar la mitigación de este activo hasta por 1 semana. Esto otorga tiempo adicional para que el administrador o propietario tome medidas adicionales antes de que se lleve a cabo la aplicación automatizada.
- {{< ui >}}Ignore detection{{< /ui >}}: Ignorar esta detección y excluirla de la mitigación.
- {{< ui >}}Mitigate now{{< /ui >}}: Los activos que no cumplen con las normas se mitigan de acuerdo con la configuración del control. Esta acción se aplica solo una vez y no se extiende a las detecciones nuevas. La mitigación requiere el permiso asociado para modificar ese activo. Si el control está configurado con una mitigación de flujo de trabajo, esto abre una pantalla de confirmación en lugar de mitigar de inmediato. Consulte [mitigación de flujo de trabajo](#workflow-mitigation).

## Mitigación de flujo de trabajo {#workflow-mitigation}

Utilice {{< ui >}}Workflow{{< /ui >}} como tipo de mitigación para conectar un control a un Datadog Workflow existente. En lugar de depender de las acciones automatizadas integradas de Datadog, puede activar su propio flujo de trabajo de remediación cuando un control detecte activos que no cumplen con las normas.

Cuando un control está configurado con un flujo de trabajo, este se ejecuta automáticamente si {{< ui >}}Enforce control{{< /ui >}} está habilitado. También puede ejecutar el flujo de trabajo bajo demanda desde la pestaña {{< ui >}}Manual Mitigation{{< /ui >}}.

Para ejecutar manualmente una mitigación de flujo de trabajo:

1. En la pestaña {{< ui >}}Manual Mitigation{{< /ui >}}, seleccione una o más detecciones.
2. Haga clic en {{< ui >}}Mitigate now{{< /ui >}}.
3. Revise la pantalla de confirmación, que muestra las detecciones seleccionadas y el flujo de trabajo que se ejecutará.
4. Escriba `Mitigate Detections` en el cuadro de texto, luego haga clic en {{< ui >}}Mitigate Detections{{< /ui >}} para ejecutar el flujo de trabajo en las detecciones seleccionadas.

El estado de ejecución del flujo de trabajo aparece junto a cada detección en la pestaña {{< ui >}}Manual Mitigation{{< /ui >}}.

## Todos los controles disponibles {#all-available-controls}

Los controles están organizados por área de uso: seguridad, optimización de costos e higiene de datos.

{{% collapse-content title="Security" level="h3" expanded=false id="security" %}}

Los controles de Security detectan y corrigen configuraciones que podrían aumentar el riesgo de un incidente de seguridad en su cuenta de Datadog.

{{< account_management/governance_controls usage_concern="Security" >}}
{{% /collapse-content %}}

{{% collapse-content title="Optimización de costos" level="h3" expanded=false id="cost-optimization" %}}

Los controles de optimización de costos detectan y corrigen configuraciones que podrían generar un mayor gasto en el uso de bajo valor.

{{< account_management/governance_controls usage_concern="Cost Optimization" >}}
{{% /collapse-content %}}

{{% collapse-content title="Higiene de datos" level="h3" expanded=false id="data-hygiene" %}}

Los controles de higiene de datos detectan y corrigen configuraciones que podrían generar un aumento de activos de baja calidad o con propiedad poco clara.

{{< account_management/governance_controls usage_concern="Data Hygiene" >}}
{{% /collapse-content %}}

[1]: https://app.datadoghq.com/governance/controls

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}