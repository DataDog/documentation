---
aliases:
- /es/security/misconfigurations/frameworks_and_benchmarks/custom_frameworks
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
- link: https://www.datadoghq.com/blog/cloud-security-playbook/
  tag: Blog
  text: 'Protección de la infraestructura en la nube de Datadog: nuestro manual y
    metodología'
title: Cree marcos de Compliance personalizados
---
Con los marcos personalizados, puede definir y medir el cumplimiento con respecto a su propia línea base de seguridad en la nube. Los marcos personalizados aparecen en la página de [Compliance][6] de Cloud Security, tienen su propio informe en tiempo real y [puntuación de postura de seguridad][7] y se pueden consultar dentro de exploradores y paneles.

1. En la [página de Cloud Security Compliance][6], haga clic en **Create Framework**.
1. Proporcione los siguientes detalles:
    - **Framework name**: el nombre de su marco. Puede incluir caracteres, números y espacios. Debe tener al menos cinco caracteres de longitud.
    - **Handle**: el nombre de la etiqueta para el marco personalizado. Puede incluir letras minúsculas, números, guiones, guiones bajos y puntos. Este valor se utiliza para consultar el marco en el explorador o en los paneles.
    - **Version**: la versión del marco. Puede incluir letras minúsculas, números, guiones, guiones bajos y puntos.
    - **Image URL**: una URL de acceso público para una imagen que se utiliza para identificar el marco.
1. Haga clic en **Next Step: Create Your Framework**.

A continuación, agregue requisitos al marco:

<div class="alert alert-danger">Debe agregar al menos un requisito, un control y una regla antes de guardar el marco personalizado.</div>

1. Haga clic en **Add Requirement**.
1. Proporcione los siguientes detalles:
    - **Requirement**: un requisito actúa como una familia de controles, lo que le permite agregar controles y asociar reglas con cada control. Puede incluir letras minúsculas, números, guiones, guiones bajos y puntos.
    - **Control**: un control representa los criterios que el requisito debe cumplir e incluye las reglas asociadas con estos criterios. Se pueden incluir varias reglas en un control. Puede incluir letras minúsculas, números, guiones, guiones bajos y puntos.
1. Haga clic en **Add Rules**.
1. Seleccione las reglas de configuración de nube o infraestructura que desea asignar al control y, luego, haga clic en **Add to Control**.
1. Para agregar elementos adicionales:
    - Para agregar reglas adicionales, haga clic en **Add Rules**.
    - Para agregar otro control, haga clic en **Add Control**.
    - Para agregar otro requisito, haga clic en **Add Requirement**.
1. Haga clic en **Guardar**. Los cambios pueden tardar hasta cuatro horas en reflejarse en la aplicación.

<div class="alert alert-info">Para eliminar una regla de un control, coloque el cursor sobre la regla y haga clic en <strong>Remove Rule</strong>.</div>

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://app.datadoghq.com/security/compliance/home
[7]: /es/glossary/#security-posture-score