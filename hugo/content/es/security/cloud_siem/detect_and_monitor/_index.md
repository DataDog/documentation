---
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/detection-as-code-cloud-siem/
  tag: Blog
  text: Cree, pruebe y escale detecciones como código con Datadog Cloud SIEM
- link: https://www.datadoghq.com/blog/cloud-siem-mitre-attack-map/
  tag: Blog
  text: Identifique brechas para fortalecer la cobertura de detección con Datadog
    Cloud SIEM MITRE ATT&CK Map
- link: https://www.datadoghq.com/blog/building-security-coverage-for-cloud-environments/
  tag: Blog
  text: Construya una cobertura de seguridad suficiente para su entorno en la nube
- link: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
  tag: Blog
  text: Prácticas recomendadas para crear reglas de detección personalizadas con Datadog
    Cloud SIEM
- link: https://learn.datadoghq.com/courses/cloud-siem-detect-investigate-threats
  tag: Centro de aprendizaje
  text: Detecte e investigue amenazas con Cloud SIEM
- link: https://learn.datadoghq.com/courses/cloud-siem-custom-rules
  tag: Centro de aprendizaje
  text: Escriba reglas de detección personalizadas de Cloud SIEM
title: Detecte y haga un seguimiento
---
## Descripción general {#overview}

Haga un seguimiento de su telemetría de Datadog y utilice [reglas de detección predeterminadas](#out-of-the-box-detection-rules) o [cree reglas personalizadas](#custom-detection-rules) para detectar amenazas. Cuando se detecta una amenaza, se genera una señal de seguridad. Además, puede agregar [supresiones](#suppressions) para refinar las reglas de detección de modo que no se genere una señal bajo condiciones específicas. Esto puede mejorar la precisión y relevancia de las señales de seguridad generadas.

{{< img src="security/security_monitoring/detection_rules/detection_rule_side_panel.png" alt="El panel lateral de una regla de detección que muestra las condiciones que activan una señal" style="width:100%;" >}}

## Reglas de detección {#detection-rules}

### Reglas de detección predeterminadas {#out-of-the-box-detection-rules}

Cloud SIEM le proporciona una lista extensa de [reglas de detección predeterminadas][1]. Después de haber habilitado y configurado los paquetes de contenido de Cloud SIEM, las reglas de detección predeterminadas comienzan a analizar automáticamente sus registros, eventos de Audit Trail y eventos de Event Management.

Puede editar las reglas de detección predeterminadas y hacer lo siguiente:

- Cambiar el nombre de la regla.
- Extender la consulta. La consulta original no se puede editar, pero puede agregarle una consulta personalizada.
- Cambiar la configuración de gravedad en la sección {{< ui >}}Set conditions{{< /ui >}}.
- Modifique el playbook.

#### Evaluar el estado de la regla {#assess-rule-health}

{{< callout url="#" btn_hidden="true" header="Preview">}}
La información sobre el estado de las reglas está disponible en Preview.
{{< /callout >}}

Las reglas pueden volverse menos efectivas a medida que las necesidades de su negocio cambian con el tiempo. Monitorear las reglas para detectar cambios graduales en su lógica es intrínsecamente difícil: si una regla genera pocas señales, eso podría ser intencional, o podría estar omitiendo problemas que estaba destinada a detectar.

En [Detection Rules explorer][8], puede usar la faceta **Health Status** o buscar `healthStatus:needs_attention` para filtrar las reglas en las que Cloud SIEM ha detectado posibles problemas.

En Detection Rules explorer y en el panel lateral que aparece cuando hace clic en una regla predeterminada en ese explorador, puede ver información sobre el estado de la regla:
- {{< ui >}}Health Insights{{< /ui >}}: Proporciona información sobre si los campos que forman parte de una regla aparecen correctamente en los registros que ingiere Cloud SIEM. Datadog clasifica las reglas admitidas como {{< ui >}}Monitoring{{< /ui >}} o {{< ui >}}Needs attention{{< /ui >}}.
- {{< ui >}}Signal activity{{< /ui >}}: Un gráfico de cuántas señales ha creado la regla en los últimos 30 días.

En el panel lateral de la regla, puede ver más información sobre los campos individuales a los que se hace referencia en la regla. Para cada contexto (el `source` o `service` de la consulta), puede ver:
- {{< ui >}}Field{{< /ui >}}: El campo que Datadog evaluó.
- {{< ui >}}Presence rate{{< /ui >}}: El porcentaje de registros ingeridos en ese contexto durante las últimas 24 horas que contienen ese campo.
- {{< ui >}}Log count change{{< /ui >}}: La cantidad de veces que el campo ha aparecido en los registros durante las últimas 24 horas, en comparación con la cantidad promedio de veces durante los últimos 29 días. Indica si la presencia de ese campo está aumentando, disminuyendo o permaneciendo igual.
- {{< ui >}}Status{{< /ui >}}: Indica la evaluación de Datadog sobre el campo. Los valores incluyen:
  - {{< ui >}}Monitoring{{< /ui >}}: Datadog todavía está recopilando información sobre el campo y no ha identificado ningún problema que requiera acción.
  - {{< ui >}}All zero{{< /ui >}}: Durante los últimos 30 días, todos los valores han sido cero. Esto podría indicar que la detección nunca estuvo activa, o que se volvió inactiva después de que se creó la regla.
  - {{< ui >}}Trailing silence{{< /ui >}}: El campo apareció con mayor frecuencia al principio del periodo de revisión de 30 días, pero apareció significativamente menos veces durante los últimos 15 días hábiles consecutivos.
  - {{< ui >}}Drifting{{< /ui >}}: Durante tres días consecutivos, la cantidad de veces que el campo apareció en los registros estuvo por debajo del 5 % de la mediana de sus apariciones durante los 27 días anteriores. Esto indica que había datos para el campo, pero que desde entonces ha experimentado una fuerte disminución.

Si el estado de un campo es {{< ui >}}Trailing silence{{< /ui >}} o {{< ui >}}Drifting{{< /ui >}}, bajo {{< ui >}}Health Insights{{< /ui >}}, Datadog marca la regla como {{< ui >}}Needs attention{{< /ui >}} para que pueda investigar si los valores faltantes o anómalos indican un problema.

<div class="alert alert-info">El servicio que analiza el estado de los campos se ejecuta una vez al día. Si edita una regla, el estado actualizado aparece después de que el servicio se ejecute nuevamente.</div>

##### Investigar las alertas sobre el estado de las reglas {#investigate-rule-health-alerts}

En el panel lateral de [Detection Rules explorer][8], puede hacer clic en {{< ui >}}View{{< /ui >}} junto a un contexto o campo específico para ver sus apariciones en Logs Explorer. Con esta información, puede explorar si el contexto o el campo cambiaron, o si el problema podría tener otra causa, como un inconveniente con sus canalizaciones.

##### Silenciar o reactivar las alertas sobre el estado de las reglas {#mute-or-unmute-rule-health-alerts}

Para silenciar las alertas asociadas con una regla:
1. En la sección {{< ui >}}Health Insights{{< /ui >}} del panel lateral de la regla, haga clic en {{< ui >}}Mute Alerts{{< /ui >}}. Se abre la ventana Mute alerts.
1. Elija silenciar las alertas {{< ui >}}For 30 days{{< /ui >}} o {{< ui >}}Until this rule is updated{{< /ui >}}.
1. Opcionalmente, agregue una nota para explicar por qué está silenciando las alertas.
1. Haga clic en {{< ui >}}Mute Alerts{{< /ui >}}.

Si una regla está silenciada, puede hacer clic en {{< ui >}}Unmute Alerts{{< /ui >}} para comenzar a recibir alertas nuevamente.

### Reglas de detección personalizadas {#custom-detection-rules}

Las reglas de detección predeterminadas cubren la mayoría de los escenarios de amenazas, pero también puede crear reglas de detección personalizadas para sus casos de uso específicos. Para las reglas de detección personalizadas, utilice la sintaxis de búsqueda de registros para crear y unir consultas de registros de modo que pueda dirigirse a servicios, cuentas o eventos individuales que desee hacer un seguimiento. También puede mejorar esas consultas con información como la geolocalización de una dirección IP o el código de estado de una solicitud HTTP.

Para los registros que coincidan con la consulta, puede establecer condiciones para determinar si se trata de una amenaza y si se debe generar una señal de seguridad, así como indicar la gravedad de la amenaza. Las señales de security proporcionan detalles sobre la amenaza e incluyen un playbook personalizable, que ofrece información como políticas de seguridad y pasos de remediación.

Consulte [Reglas de detección personalizadas][2] para obtener más información.

### Migrar reglas de detección a Datadog {#migrate-detection-rules-to-datadog}

Traduzca reglas de detección de un SIEM de terceros, como Splunk, a reglas de detección de Cloud SIEM. Traduzca una sola regla en el editor de reglas, o migre reglas de forma masiva y revise una propuesta para cada una antes de publicarla.

Consulte [Migrar reglas de detección a Datadog][9] para obtener más información.

### Deprecación de reglas {#rule-deprecation}

Se realizan auditorías periódicas de todas las reglas de detección predeterminadas para mantener una alta fidelidad en la calidad de las señales. Las reglas depreciadas se reemplazan por una regla mejorada.

El proceso de depreciación de reglas es el siguiente:

1. Hay una advertencia con la fecha de deprecación en la regla. En la interfaz de usuario, la advertencia se muestra en:
    - La sección {{< ui >}}Rule Details{{< /ui >}} > {{< ui >}}Playbook{{< /ui >}} del panel lateral de señales
    - [Rule editor][3] para esa regla específica
2. Una vez que la regla se marca como obsoleta, permanece disponible durante el período de retención antes de eliminarse. Durante este tiempo, puede volver a habilitar la regla [cloning the rule][3] en la interfaz de usuario. El período de retención depende de su [producto Cloud SIEM][6]:
    - Standalone
      - 12 meses (365 días, uso medido en GB)
      - 15 meses (450 días, uso medido en millones de eventos)
    - Complemento con Flex Logs y Legacy: 15 meses

    Las organizaciones que adoptaron Standalone antes de que se introdujera el uso basado en gigabytes tienen un período de retención de 15 meses.
3. Después de que la regla se elimina, ya no puede clonarla ni volver a habilitarla.

## Supresiones {#suppressions}

Las señales de security le advierten sobre posibles amenazas a su infraestructura, pero también se pueden generar falsos positivos. Por ejemplo, se podría activar un gran número de señales de seguridad si se genera una afluencia repentina de solicitudes a partir de pruebas de carga de una aplicación. Para reducir los falsos positivos en tales escenarios, puede definir una consulta de supresión en una regla de detección que evite que se genere una señal. También puede crear reglas de supresión para establecer condiciones generales de supresión en varias reglas de detección.

Consulte [Suppressions][4] para obtener más información.

## Dynamic severity {#dynamic-severity}

Puede ajustar la gravedad de las señales de seguridad según los activos a los que afectan. Puede personalizar los niveles de gravedad, aplicar etiquetas personalizadas y aislar los cambios en reglas específicas.

Consulte [Dynamic Severity][7] para obtener más información.

## MITRE ATT&CK Map {#mitre-attck-map}

Después de configurar sus reglas de detección, utilice el Cloud SIEM [MITRE ATT&CK Map][5] para explorar y visualizar sus reglas frente al marco de MITRE ATT&CK, de modo que tenga visibilidad de las técnicas de los atacantes.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/default_rules/#cat-cloud-siem-log-detection
[2]: /es/security/cloud_siem/detect_and_monitor/custom_detection_rules
[3]: /es/security/detection_rules/#clone-a-rule
[4]: /es/security/cloud_siem/detect_and_monitor/suppressions
[5]: /es/security/cloud_siem/detection_rules/mitre_attack_map/
[6]: /es/security/cloud_siem/guide/determine-cloud-siem-product/
[7]: /es/security/cloud_siem/detect_and_monitor/dynamic_severity
[8]: https://app.datadoghq.com/security/siem/rules
[9]: /es/security/cloud_siem/detect_and_monitor/migrate_detection_rules/