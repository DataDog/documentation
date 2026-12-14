---
aliases:
- /es/security_platform/findings
- /es/security_platform/cspm/findings
- /es/security/cspm/findings
- /es/security/misconfigurations/findings
further_reading:
- link: security/default_rules
  tag: Documentación
  text: Explore las reglas de cumplimiento de configuración en la nube para las Cloud
    Security Misconfigurations predeterminadas
- link: security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
  tag: Documentación
  text: Aprenda sobre marcos de trabajo y puntos de referencia de la industria
title: Explorar configuraciones incorrectas
---
La [página Findings][1] de Cloud Security Misconfigurations le permite:

- Revise la configuración detallada de un recurso.
- Revise las reglas de cumplimiento que Cloud Security Misconfigurations aplica a sus recursos.
- Revise las etiquetas para obtener más contexto sobre quién es el propietario del recurso y dónde reside en su entorno.
- Lea las descripciones y pautas basadas en recursos de la industria para remediar un recurso con una configuración incorrecta.
- Use el selector de tiempo para explorar su postura de configuración de seguridad en cualquier momento del pasado.

Además de revisar y responder a las configuraciones incorrectas, puede configurar notificaciones para las que tengan un estado fallido y configurar señales para correlacionarlas y clasificarlas en la misma vista que las amenazas en tiempo real generadas por [Cloud SIEM][2] y [Workload Protection][3]. Esto le permite acelerar las investigaciones, ya que las causas raíz de muchas de las brechas en la nube actuales son servicios con configuraciones incorrectas que han sido explotados por atacantes.

## Configuraciones incorrectas {#misconfigurations}

Una configuración incorrecta es la primitiva principal para una evaluación de reglas en un recurso. Cada vez que se evalúa un recurso frente a una regla, se genera una configuración incorrecta con un estado **Pass** o **Fail**. Los recursos se evalúan en incrementos de entre 15 minutos y cuatro horas (según el tipo). Datadog genera nuevas configuraciones incorrectas tan pronto como se completa un escaneo y almacena un historial completo de todas las configuraciones incorrectas de los últimos 15 meses para que estén disponibles en caso de una investigación o auditoría.

## Explore sus configuraciones incorrectas en la nube {#explore-your-cloud-misconfigurations}

Las configuraciones incorrectas se muestran en la [página Misconfigurations Findings][1].
- Agrupe las configuraciones incorrectas por regla usando los filtros **Group by** y la barra de búsqueda de consultas. Por ejemplo, filtrar por `evaluation:fail` reduce la lista a todas las reglas de cumplimiento que tienen problemas que deben abordarse.
  - Agrupe las configuraciones incorrectas por cualquier faceta, propiedad personalizada o etiqueta (o **None** para ver las configuraciones incorrectas individualmente) para que pueda encontrar patrones de configuraciones incorrectas fallidas y priorizar sus esfuerzos de remediación en consecuencia.
- Pase el cursor sobre **Views** y luego seleccione una vista existente para aplicarla o haga clic en **Save as new view** para volver a usar la configuración del explorador en el futuro.

{{< img src="security/csm/findings_page_2.png" alt="Página Findings de Cloud Security Misconfigurations" style="width:100%;">}}

Puede hacer clic en **View All** para ver una lista completa de los recursos afectados por una configuración incorrecta, o hacer clic en un recurso para ver información adicional sobre la configuración incorrecta y los pasos de corrección sugeridos.

{{< img src="security/cspm/misconfigurations_explorer_4.png" alt="Página Findings de Cloud Security Misconfigurations" width="100%">}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/compliance?time=now
[2]: /es/security/cloud_siem/
[3]: /es/security/workload_protection/