---
description: Traduzca reglas de detección de SIEM de terceros a reglas de detección
  de Cloud SIEM.
further_reading:
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/
  tag: Documentación
  text: Crear reglas de detección personalizadas
- link: /mcp_server/tools/#security
  tag: Documentación
  text: Herramientas de seguridad de Datadog MCP Server
title: Migrar reglas de detección a Datadog
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">La migración de reglas de detección no está disponible para el {{< region-param key="dd_site_name" >}} sitio.</div>
{{< /site-region >}}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
La migración de reglas de detección está en versión preliminar. Las funciones, el comportamiento y las fuentes admitidas pueden cambiar.
{{< /callout >}}

## Descripción general {#overview}

La migración de reglas de detección traduce la lógica de detección de reglas de SIEM de terceros que detectan amenazas de seguridad, como inicios de sesión por fuerza bruta o escalada de privilegios, a reglas de detección de Cloud SIEM. Es compatible con Splunk y lenguaje natural.

Datadog utiliza IA para generar una propuesta de regla de detección a partir de la regla fuente y los registros que envía su organización. Datadog no crea la regla hasta que usted publica o guarda la propuesta, y la regla genera señales de seguridad solo después de que usted la habilita.

Todos los métodos en esta página utilizan el mismo agente de IA, por lo que una regla obtiene la misma traducción ya sea que la traduzca sola o la migre de forma masiva.

Para migrar contenido operativo, como alertas de Splunk sobre tasas de error, búsquedas de registros o paneles, utilice [Migration Tools][4] en su lugar.
Convierten alertas en Datadog monitors y traducen consultas de forma determinista.

## Requisitos previos {#prerequisites}

<div class="alert alert-warning">Antes de migrar, envíe a Datadog los registros que consultan sus reglas fuente. Consulte <a href="/security/cloud_siem/ingest_and_enrich/">Ingesta y enriquecimiento</a>. Datadog utiliza estos registros para asignar los campos y las consultas de cada regla fuente a Cloud SIEM. <strong>Sin ellos, las traducciones son menos precisas.</strong></div>

- [Cloud SIEM][5] está habilitado para su organización.
- Usted tiene los siguientes [permisos][6]:

| Permiso                                                                    | Requerido para                                                                                      |
|-------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| {{< ui >}}Security Rules Read{{< /ui >}} (`security_monitoring_rules_read`)   | Ver migraciones, propuestas y sus estados.                                                  |
| {{< ui >}}Security Rules Write{{< /ui >}} (`security_monitoring_rules_write`) | Crear, actualizar, iniciar, cancelar y eliminar migraciones, publicar reglas y traducir reglas individuales. |

### Traducir una sola regla {#translate-a-single-rule}

| Método                                                        | Caso de uso                                                                                                                                       |
|---------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| [Interfaz de usuario del editor de reglas](#translate-a-single-rule-in-the-rule-editor) | Chatee con Bits Security Assistant en el editor de reglas de Cloud SIEM. Pegue o describa una regla fuente y luego refine el borrador hasta que se ajuste a sus necesidades. |
| [Herramienta de MCP Server][1]                                          | Traducir una sola regla desde un agente de IA con la herramienta `propose_datadog_security_detection_rule`. Devuelve una regla propuesta sin crearla. |
| [API de propuesta de reglas][2]                                        | Traducir una sola regla con una llamada a la API. Devuelve una regla propuesta sin crearla.                                                         |                                  |

### Traducir una sola regla en el editor de reglas {#translate-a-single-rule-in-the-rule-editor}

1. Abra el [editor de reglas][7].
2. En {{< ui >}}What do you want to detect?{{< /ui >}} en la parte superior del editor de reglas, pegue la regla fuente, describa lo que desea y presione Enter. Bits Security Assistant se abre en un panel lateral a la derecha.

   Por ejemplo, este prompt cambia el umbral y la ventana de tiempo de la regla:

   ```text
   Convert this Splunk rule, but alert when a user logs in from 3+ IPs in 10 minutes instead of 2+ IPs in 5 minutes:

   `cloudtrail` eventName=ConsoleLogin
   | bin span=5m _time
   | stats dc(src) as distinct_ip_count values(src) as src by _time, user_name
   | where distinct_ip_count>1
   ```

3. Refine el borrador en el chat o editando la regla directamente. Ajuste la configuración, como la consulta, las condiciones y la descripción, y obtenga una vista previa de los registros coincidentes. El chat y el editor de reglas permanecen sincronizados. Para obtener detalles sobre cada configuración, consulte [Crear una regla personalizada][10].
4. Active el interruptor {{< ui >}}Enabled{{< /ui >}} en la parte superior del editor de reglas y luego guarde la regla. Una regla habilitada comienza a generar señales tan pronto como la guarda.

{{< img src="security/cloud_siem/migrate_detection_rules/rule_editor_chat.png" alt="El editor de reglas de Cloud SIEM con el chat de Bits Security Assistant abierto. El chat muestra una regla de Splunk pegada como prompt y la explicación del asistente, y el editor muestra la consulta y la condición generadas." style="width:100%;" >}}

## Migrar reglas de forma masiva {#migrate-rules-in-bulk}

| Método                                                       | Caso de uso                                                                                              |
|--------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| [Interfaz de migración masiva](#bulk-migrate-detection-rules-in-the-ui) | Cargue una exportación CSV de sus reglas de SIEM de terceros, luego revise y publique una propuesta para cada regla. |
| [API de migración por lotes][3]                                     | Ejecute la misma migración masiva con llamadas a la API en lugar de la interfaz.       

### Migrar reglas de detección de forma masiva en la interfaz {#bulk-migrate-detection-rules-in-the-ui}

Exporte sus reglas desde la plataforma fuente y cárguelas en Datadog. Datadog genera una propuesta de regla de detección para cada regla, la cual usted revisa antes de publicarla en Cloud SIEM.

### Migrar desde Splunk {#migrate-from-splunk}

1. Vaya a [Reglas de detección][8], haga clic en la flecha junto a {{< ui >}}New Rule{{< /ui >}} y haga clic en {{< ui >}}Migrate from Splunk{{< /ui >}}.
2. Copie la consulta de exportación, ejecútela en Splunk y exporte los resultados como un archivo CSV.
3. Cargue uno o más archivos CSV.
4. Asigne un nombre a la migración y deseleccione las reglas que no desee migrar.
5. Haga clic en {{< ui >}}Start Migration{{< /ui >}}. Las migraciones grandes pueden tardar algunas horas en completarse.
6. [Revise y publique las propuestas](#review-and-publish-proposals), luego [habilite las reglas publicadas][11]. Las reglas publicadas comienzan deshabilitadas, por lo que no generan señales hasta que usted las habilite.

## Revise y publique las propuestas {#review-and-publish-proposals}

Abra una migración desde la página [Migraciones][9] para seguir su progreso. Las propuestas aparecen a medida que Datadog las traduce, por lo que puede comenzar a revisarlas antes de que se complete la migración. Las pestañas agrupan las propuestas por estado:

{{< ui >}}Ready to publish{{< /ui >}}
: Datadog tradujo la regla. Abra la propuesta para comparar la regla fuente con la regla de detección propuesta y, luego, publíquela. También puede seleccionar varias propuestas y publicarlas a la vez.

{{< ui >}}Needs review{{< /ui >}}
: Datadog no pudo traducir la regla. Ábrala para leer por qué falló la traducción y, luego, utilice esa explicación para traducir la regla manualmente en el [editor de reglas][7].

{{< ui >}}In progress{{< /ui >}}
: Datadog todavía está traduciendo la regla.

Las reglas publicadas comienzan deshabilitadas, por lo que no generan señales hasta que usted [las habilite][11].

## Limitaciones de traducción {#translation-limitations}

Las propuestas son generadas por IA y podrían no detectar la misma actividad que la regla fuente. Revise cada regla antes de habilitarla. Brechas comunes:

Fuentes de registros faltantes
: Si Datadog no recibe los registros que consulta una regla fuente, no puede verificar la propuesta con datos reales, por lo que la propuesta es menos precisa.

Nombres de campo diferentes
: Los campos de origen rara vez se asignan uno a uno a los atributos de Datadog. Verifique que la consulta propuesta utilice atributos presentes en sus registros.

Lógica no admitida
: La migración de reglas de detección no admite cierta lógica de reglas de origen, como `lookup` tablas o `calculated_risk_score` en Splunk. Las reglas que la utilizan no se traducen y aparecen en {{< ui >}}Needs review{{< /ui >}}, o la propuesta aproxima la lógica.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/mcp_server/tools/#propose_datadog_security_detection_rule
[2]: /es/api/latest/security-monitoring/start-a-rule-proposal/
[3]: /es/api/latest/security-monitoring/start-a-batch-migration/
[4]: /es/logs/migration/migration_tools/
[5]: /es/security/cloud_siem/
[6]: /es/account_management/rbac/permissions/#cloud-security-platform
[7]: https://app.datadoghq.com/security/siem/rules/new
[8]: https://app.datadoghq.com/security/siem/rules
[9]: https://app.datadoghq.com/security/siem/detections/migrations
[10]: /es/security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[11]: /es/security/detection_rules/#enable-or-disable-rules