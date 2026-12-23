---
description: Utilice las métricas de validación y los registros de hallazgos de OCSF
  para evaluar y mejorar la calidad de las asignaciones de registros de seguridad.
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
  tag: Documentación
  text: Open Cybersecurity Schema Framework en Cloud SIEM
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
  tag: Documentación
  text: Configure un procesador de OCSF
- link: /logs/log_configuration/pipelines/
  tag: Documentación
  text: Canalizaciones de procesamiento de registros
title: Monitoree la calidad de los registros de OCSF
---
## Descripción general {#overview}

Cloud SIEM valida muestras de registros de seguridad asignados a OCSF con respecto al esquema declarado en cada registro. El [panel Cloud SIEM - OCSF Log Quality][3] le ayuda a identificar fuentes con problemas de asignación y a realizar un seguimiento de la calidad de los registros después de realizar cambios. Para obtener información general sobre el esquema y las canalizaciones admitidas, consulte [Open Cybersecurity Schema Framework en Cloud SIEM][1].

## Configure las salidas de validación {#configure-validation-outputs}

1. Navegue a **Security** > **Cloud SIEM** > **Settings** > [**OCSF Validation**][2].
1. Active **Enable OCSF validation outputs** para enviar métricas de validación a su organización. Esta configuración está activada de forma predeterminada.
1. Opcionalmente, active **Send detailed finding logs** para recibir un registro por cada error o advertencia de validación encontrado en los registros muestreados. Esta configuración está desactivada de forma predeterminada.

Los registros de hallazgos requieren que las salidas de validación estén habilitadas. Desactivar las salidas de validación detiene tanto las métricas como los registros de hallazgos. Los cambios afectan a los resultados de validación posteriores; las métricas y los registros existentes permanecen disponibles de acuerdo con sus configuraciones de retención.

## Explore el panel OCSF Log Quality {#explore-the-ocsf-log-quality-dashboard}

Abra el [panel Cloud SIEM - OCSF Log Quality][3] y seleccione un rango de tiempo con resultados de validación. Utilice los filtros `source` y `ocsf_version` para centrarse en una fuente de registro y una versión de esquema. Los filtros `error_type` y `warning_type` restringen los widgets de análisis correspondientes. Los conteos y porcentajes del panel describen los registros muestreados, no todos los registros de una fuente.

{{< img src="security/security_monitoring/ocsf/validation_dashboard.png" alt="Parte superior del panel Cloud SIEM OCSF Log Quality que muestra filtros y widgets de Validation Quality" style="width:100%;" >}}

| Sección del panel | Qué muestra | Cómo usarla |
| --- | --- | --- |
| Validation Quality | - Conteos de registros muestreados, válidos e inválidos<br />- Fuentes OCSF activas<br />- Tasa de éxito de validación (el porcentaje de registros muestreados sin errores)<br />- Cobertura promedio de campos obligatorios (la proporción promedio de campos OCSF obligatorios presentes en los registros muestreados) | Compare la tendencia de la tasa de éxito con los conteos y la cobertura de campos para ver si la calidad está mejorando. |
| Attribute Coverage | Cobertura promedio de campos obligatorios y recomendados a lo largo del tiempo, además de la cobertura promedio y mínima por fuente. La cobertura mide si los campos están presentes, no si sus valores son correctos. | Encuentre fuentes con campos faltantes y compare su cobertura promedio con la cobertura más baja observada. |
| Failed Log Validation Groups | Fuentes con la mayor cantidad de registros muestreados no válidos y patrones recurrentes de errores de validación en los registros. Los patrones de registro requieren que estén habilitados los registros detallados de hallazgos. | Identifique una fuente afectada e inspeccione las fallas recurrentes. |
| Error Analysis | Conteos de errores de validación por tipo y fuente, incluida una tendencia por tipo de error. Un registro con un error no es válido, y un solo registro puede producir múltiples errores. | Identifique las fallas de esquema más comunes y las fuentes a las que afectan. Los conteos de errores pueden superar los conteos de registros no válidos. |
| Warning Analysis | Conteos de advertencias por tipo y fuente. Pueden aparecer advertencias en registros que por lo demás son válidos, y un solo registro puede generar múltiples advertencias. | Revise las posibles brechas de calidad después de solucionar los errores de validación. |

Si el panel no tiene datos, verifique el rango de tiempo seleccionado, si la fuente tiene registros asignados a OCSF y si las salidas de validación están habilitadas. La falta de datos no implica que todos los registros sean válidos.

### Investigue una fuente con fallas {#investigate-a-failed-source}

1. En el [panel OCSF Log Quality][3], establezca el filtro `source` en una fuente con registros no válidos o con baja cobertura de campos.
1. En la sección **Error Analysis** del panel, encuentre el tipo de error más común. Si los registros de hallazgos detallados están habilitados, inspeccione **Validation Error Log Patterns** en la sección **Failed Log Validation Groups** o busque `service:ocsf-runtime-validation` y la fuente en Logs Explorer. Los registros de hallazgos incluyen el mensaje de validación, el tipo, la ruta del atributo OCSF y un enlace `log_url` al registro original de muestra.
1. Abra el registro original e inspeccione sus atributos `ocsf`. Compare el campo afectado con el esquema OCSF para la clase y versión de ese registro. El enlace `log_url` apunta al registro original, el cual debe seguir estando disponible y accesible para usted.
1. Corrija una asignación de fuente editable, como un [procesador OCSF personalizado][5], o revise los datos de la fuente y la [canalización de integración][4] correspondiente. Luego, compare los resultados de la fuente después de una ejecución de validación posterior.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
[2]: https://app.datadoghq.com/security/configuration/siem/ocsf
[3]: https://app.datadoghq.com/dash/integration/32530/cloud-siem---ocsf-log-quality
[4]: /es/logs/log_configuration/pipelines/?tab=source#integration-pipelines
[5]: /es/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/