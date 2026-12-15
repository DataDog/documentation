---
aliases:
- /es/security/cloud_security_management/mute_issues
further_reading:
- link: security/default_rules
  tag: Documentación
  text: Explore reglas de detección de seguridad preconfiguradas
products:
- icon: cloud-security-management
  name: Configuraciones erróneas de Cloud Security
  url: /security/cloud_security_management/misconfigurations/
- icon: cloud-security-management
  name: Riesgos de identidad de Cloud Security
  url: /security/cloud_security_management/identity_risks/
- icon: cloud-security-management
  name: Cloud Security Vulnerabilities
  url: /security/cloud_security_management/vulnerabilities/
title: Silenciar problemas en Cloud Security
---
{{< product-availability >}}

Puede haber ocasiones en las que una configuración incorrecta, un problema o un riesgo de identidad no coincidan con el caso de uso de su empresa, o que decida aceptarlo como un riesgo conocido. Para ignorarlos, puede silenciar la configuración incorrecta, el problema o el riesgo de identidad subyacente para los recursos afectados.

Por ejemplo, la regla de Cloud Security Misconfigurations [S3 buckets should have 'Block Public Access' enabled][1] evalúa si un bucket de S3 es accesible públicamente. Si tiene un bucket de S3 con activos estáticos destinados a compartirse públicamente, puede silenciar la configuración incorrecta de ese bucket de S3.

**Nota**: Silenciar una configuración incorrecta la excluye del cálculo de su puntuación de postura.

{{< img src="security/csm/mute_issue-3.png" alt="El cuadro de diálogo Mute Issue contiene campos para especificar el motivo y la duración del silenciamiento" style="width:70%;">}}

1. Busque el menú desplegable de estado de clasificación para el recurso.
   - En los exploradores de configuraciones incorrectas, riesgos de identidad o vulnerabilidades, el menú desplegable se encuentra en la columna **Triage** para cada recurso. También puede seleccionar uno o más recursos y luego hacer clic en el menú desplegable **Set State** que aparece para silenciar todos los recursos seleccionados a la vez.
   - Cuando visualiza un recurso en un panel lateral, debajo de **Next Steps**, el menú desplegable se encuentra en **Triage**.
2. Abra el menú desplegable con el estado de clasificación actual y haga clic en **Muted**. Se abre la ventana **Mute issue**.
3. Seleccione un motivo para el silenciamiento; por ejemplo, es un falso positivo, es un riesgo aceptado o hay una corrección pendiente.
4. Ingrese una **Description** opcional.
5. Seleccione la duración del silenciamiento.
6. Haga clic en **Mute**. Se cierra la ventana **Mute issue**.

Para silenciar automáticamente los problemas que cumplan con ciertos criterios, consulte [Mute Rules][2].

## Dejar de silenciar un problema {#unmute-an-issue}

Los problemas silenciados dejan de estar silenciados automáticamente después de que expire la duración del silenciamiento especificada. También puede dejar de silenciar un problema manualmente.

1. Busque el menú desplegable de estado de clasificación para el recurso.
   - En los exploradores de configuraciones incorrectas, riesgos de identidad o vulnerabilidades, el menú desplegable se encuentra en la columna **Triage** para cada recurso. También puede seleccionar uno o más recursos y luego hacer clic en el menú desplegable **Set State** que aparece para dejar de silenciar todos los recursos seleccionados a la vez.
   - Cuando visualiza un recurso en un panel lateral, debajo de **Next Steps**, el menú desplegable se encuentra en **Triage**.
2. Haga clic en **Muted** para abrir el menú desplegable y luego seleccione un nuevo estado de clasificación. El estado de clasificación se actualiza inmediatamente para los recursos seleccionados.

## Audite sus problemas silenciados {#audit-your-muted-issues}

Para ver los problemas silenciados de su organización:

1. De forma predeterminada, todos los exploradores de problemas ocultan los problemas silenciados. Para ver los problemas silenciados en los exploradores de problemas Misconfigurations e Identity Risks, elimine el filtro `@workflow.triage.status:(open OR in-progress)` de la barra de búsqueda.
1. Dependiendo del explorador de problemas que esté utilizando, ordene o filtre los problemas:
   - En el explorador de problemas Misconfigurations, ordene por la columna **Muted**.
   - En los exploradores de problemas Misconfigurations o Identity Risks, filtre los problemas mediante la faceta **Muted**.
   - En el explorador de problemas Vulnerabilities, haga clic en la pestaña **Muted**.

Para auditar el historial de silenciamiento de una configuración incorrecta:

1. Abra el panel lateral de la configuración incorrecta.
2. Seleccione el recurso con la configuración incorrecta silenciada.
3. Haga clic en la pestaña **Timeline** para ver un historial cronológico de la configuración incorrecta. Coloque el cursor sobre una acción de silenciar o dejar de silenciar para ver detalles adicionales, como el motivo del silenciamiento, su duración prevista y quién realizó el silenciamiento.

{{< img src="security/csm/muted_finding_timeline-2.png" alt="La pestaña Timeline muestra un historial cronológico de la configuración incorrecta, incluidos detalles sobre cuándo se silenció una configuración incorrecta" style="width:90%;">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/default_rules/hkp-p6b-f7w/
[2]: /es/security/automation_pipelines/mute