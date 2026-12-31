---
aliases:
- /es/integrations/faq/are-my-aws-cloudwatch-metrics-delayed/
- /es/integrations/faq/why-is-there-a-delay-in-receiving-my-data/
- /es/integrations/faq/cloud-metric-delay
description: Comprenda los retrasos esperados para AWS, Azure, Google Cloud y otras
  métricas de integración en la nube recopiladas por API.
further_reading:
- link: /agent/faq/why-should-i-install-the-agent-on-my-cloud-instances/
  tag: PREGUNTAS FRECUENTES
  text: ¿Por qué debería instalar el Datadog Agent en mis instancias en la nube?
title: Retraso de métricas en la nube
---
## Descripción general {#overview}

Al utilizar cualquier integración en la nube de Datadog (AWS, Azure, Google Cloud, etc.), las métricas se obtienen mediante la API con un crawler. Es posible que observe un retraso en las métricas debido a las limitaciones de la API del proveedor de nube.

## Resumen {#summary}

| Proveedor   | Crawler predeterminado  |
|------------|------------------|
| Alibaba    | Cada 2 minutos  |
| AWS        | Cada 10 minutos (con la excepción de las [métricas de RDS][3], que se recopilan cada 3 minutos) |
| Azure      | Cada 2 minutos  |
| Cloudflare | Cada 5 minutos |
| GCP        | Cada 5 minutos  |
| OCI        | No aplica (las métricas se reenvían a través de [Service Connector Hubs][6]) |

## Proveedores de nube {#cloud-providers}

Estos son detalles específicos relacionados con proveedores de nube particulares.

### Alibaba {#alibaba}

Alibaba emite métricas con una granularidad de un minuto. Por lo tanto, espere retrasos en las métricas de hasta ~10 minutos.

### AWS {#aws}

AWS ofrece dos niveles de granularidad para las métricas (métricas de 5 y 1 minuto). Si recibe métricas de 5 minutos de CloudWatch, puede haber un retraso de ~15-20 minutos en la recepción de sus métricas. Esto se debe a que CloudWatch hace que sus datos estén disponibles con una latencia de 5-10 minutos, a la que se suma el intervalo de recopilación predeterminado de Datadog de 10 minutos (3 minutos para [métricas de RDS][3]). La puesta en cola y las limitaciones de la API de CloudWatch pueden sumar hasta otros 5 minutos. Si recibe métricas de 1 minuto con CloudWatch, su retraso de disponibilidad es de aproximadamente 2 minutos, por lo que la latencia total para ver sus métricas puede ser de ~10-12 minutos.

Además, la API de CloudWatch solo permite extraer datos mediante un crawl métrica por métrica. Las API de CloudWatch tienen un límite de tasa que varía según la combinación de credenciales de autenticación, región y servicio. AWS pone las métricas a disposición según el nivel de la cuenta. Por ejemplo, si paga por *métricas detalladas* en AWS, estas estarán disponibles más rápidamente. Este nivel de servicio para métricas detalladas también se aplica a la granularidad, con algunas métricas disponibles por minuto y otras cada cinco minutos.

En su [sitio de Datadog][4] seleccionado ({{< region-param key="dd_site_name" >}}), puede configurar opcionalmente Amazon CloudWatch Metric Streams y Amazon Data Firehose para obtener métricas de CloudWatch en Datadog más rápido con una latencia de 2 a 3 minutos. Visite la [documentación sobre transmisión de métricas][5] para obtener más información sobre este enfoque.


### Azure {#azure}

Azure emite métricas con una granularidad de 1 minuto. Por lo tanto, espere retrasos en las métricas de ~4-5 minutos.

### GCP {#gcp}

GCP emite métricas con una granularidad de 1 minuto. Por lo tanto, espere retrasos en las métricas de ~7-8 minutos.

### OCI {#oci}

Las métricas de OCI se reenvían a Datadog a través de [Service Connector Hubs][6] en lugar de un crawler. Espere retrasos en las métricas de hasta ~10 minutos.

## Monitores {#monitors}

Al crear monitores en Datadog, aparece un mensaje de advertencia si elige una métrica con retraso. Datadog recomienda ampliar el intervalo de tiempo y retrasar la evaluación del monitor para estas métricas.

<div class="alert alert-info">Para los monitores de métricas respaldados por AWS, {{< ui >}}Edit{{< /ui >}} puede mostrar un retraso de evaluación recomendado (a menudo 900 segundos). Ese valor proviene de la integración de AWS y no se guarda hasta que hace clic en {{< ui >}}Save{{< /ui >}}. Para verificar la configuración guardada, abra la página {{< ui >}}Status{{< /ui >}} del monitor, exporte el JSON y busque <code>evaluation_delay</code>. Si el campo no aparece, establezca el retraso en {{< ui >}}Edit{{< /ui >}} y guarde el monitor.</div>

## Métricas más rápidas {#faster-metrics}

Para obtener métricas a nivel de sistema prácticamente sin retraso, instale el Datadog Agent en sus hosts en la nube cuando sea posible. Para obtener la lista completa de beneficios de instalar el Agent en sus instancias en la nube, consulte la documentación [¿Por qué debería instalar el Datadog Agent en mis instancias en la nube?][1].

Para las integraciones de AWS, Azure y GCP, es posible que Datadog pueda acelerar el crawler de métricas predeterminado para todas las métricas. Además, para AWS, Datadog cuenta con crawlers específicos para cada namespace. Comuníquese con [el soporte de Datadog][2] para obtener más información.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/faq/why-should-i-install-the-agent-on-my-cloud-instances/
[2]: /es/help/
[3]: /es/integrations/amazon-rds/#metrics
[4]: /es/getting_started/site/
[5]: /es/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/
[6]: /es/integrations/oracle-cloud-infrastructure/