---
aliases:
- /es/integrations/faq/i-can-t-filter-out-my-elb-instances-will-i-be-charged-for-them/
title: Facturación de la integración con AWS
---
## Descripción general {#overview}

Datadog factura por los servidores de AWS que ejecutan el Datadog Agent y por todas las instancias EC2 detectadas por la integración de Datadog-AWS. **No se le factura dos veces** si está ejecutando el Agent en una instancia EC2 detectada por la integración de AWS.

**IMPORTANTE**: Datadog utiliza los metadatos de la instancia EC2 para evitar facturarle dos veces por los servidores que ejecutan el Agent y que también son rastreados por la integración de AWS. Si sus instancias EC2 requieren [Instance Metadata Service Version 2 (IMDSv2)][1] en lugar de IMDSv1, realice una de las siguientes acciones para evitar la doble facturación:
- Utilice la versión `7.64.0` del Agent o superior
- Establezca el parámetro `ec2_prefer_imdsv2` en `true` en su [configuración del Agent][2]

Cuando configura los mosaicos de integración de Fargate y Lambda, y cualquier métrica personalizada, esto afecta su factura de Datadog.

Otros recursos de AWS como ELB, RDS y DynamoDB no forman parte de la facturación mensual de infraestructura, y las exclusiones de configuración no se aplican.

## Exclusión de recursos de AWS {#aws-resource-exclusion}

Puede limitar las métricas de AWS recopiladas para algunos servicios a recursos específicos. En la [página de integración de Datadog-AWS][3], seleccione la cuenta de AWS y haga clic en la pestaña {{< ui >}}Metric Collection{{< /ui >}}. En {{< ui >}}Limit Metric Collection to Specific Resources{{< /ui >}}, seleccione un servicio de AWS y un tipo de recurso. Luego, ingrese una expresión de filtro basada en las etiquetas personalizadas establecidas en esos recursos. Seleccione `* (all resource types)` para aplicar un filtro a cada tipo de recurso de ese servicio. Los recursos que no coinciden con un filtro para su servicio no envían métricas.

En una expresión de filtro, una las etiquetas con `AND` o `OR`, excluya con `!`, agrupe con paréntesis y use `*` o `?` como comodines. Por ejemplo: `env:prod AND team:web`.

**Nota**: Si utiliza notación de exclusión (`!`), verifique que el recurso no tenga la etiqueta especificada.

{{< img src="account_management/billing/aws-resource-exclusion.png" alt="La pestaña Metric Collection de una cuenta de AWS en la página de integración de Datadog-AWS, que muestra la opción de limitar la recopilación de métricas a recursos específicos seleccionando un servicio de AWS, un tipo de recurso y una expresión de filtro." >}}

También puede limitar las métricas de AWS con la [API de integración de AWS v2][4] usando el campo `resource_type_tag_filters`. Para obtener detalles sobre cómo el filtrado por tipo de recurso reemplaza al filtrado basado en espacios de nombres, consulte [Cambios en el filtrado de etiquetas de métricas de AWS][10].

**Nota**: Solo EC2 (servidores), Lambda (funciones activas), CloudWatch Custom Metrics (métricas personalizadas) y [contenedores][9] son facturables por Datadog. Las métricas integradas para los otros servicios que puede filtrar no generan cargos de Datadog.

### EC2 {#ec2}

Para filtrar métricas de EC2, seleccione `ec2` como el servicio de AWS y `instance` o `* (all resource types)` como el tipo de recurso, luego ingrese su expresión de filtro. Para EC2, ambas opciones se aplican a los mismos recursos: instancias de EC2 y los volúmenes de EBS adjuntos a ellas. Los volúmenes de EBS no se pueden seleccionar como un tipo de recurso separado.

{{< img src="account_management/billing/aws-resource-exclusion-ec2.png" alt="Un filtro de recursos de AWS con ec2 seleccionado como el servicio de AWS, instance como el tipo de recurso y la expresión de filtro env:prod AND team:web." >}}

Cuando agrega límites a una cuenta de AWS existente, las instancias descubiertas previamente pueden permanecer en la [Infrastructure List][5] hasta por dos horas. Durante el período de transición, las instancias de EC2 muestran un estado de `???`. Las instancias con el estado `???` no cuentan para su facturación.

Los servidores con un Agent en ejecución aún se muestran y se incluyen en la facturación. Use un filtro de EC2 para restringir la recopilación de métricas de `aws.ec2.*` desde AWS y para limitar qué instancias de EC2 reporta la integración de AWS como servidores.

#### Ejemplos {#examples}

El siguiente filtro excluye todas las instancias de EC2 que contienen la etiqueta `datadog:no`:

```
!datadog:no
```

El siguiente filtro solo recopila métricas de instancias de EC2 que contienen tanto la etiqueta `env:prod` como la `team:web`:

```
env:prod AND team:web
```

El siguiente filtro _solo_ recopila métricas de instancias de EC2 etiquetadas como `datadog:monitored`, `env:production`, **o** `instance-type:c1.*`, **y no** `region:us-east-1`:

```
(datadog:monitored OR env:production OR instance-type:c1.*) AND !region:us-east-1
```

**Nota**: En Datadog, las letras mayúsculas se cambian a minúsculas y los espacios se reemplazan con guiones bajos. Por ejemplo, para recopilar métricas de instancias de EC2 con la etiqueta `Team:Frontend App`, en Datadog, la etiqueta aplicada debe ser `team:frontend_app`.
 
### CloudWatch Metric Streams con Amazon Data Firehose {#cloudwatch-metric-streams-with-amazon-data-firehose}

Opcionalmente, puede [enviar métricas de CloudWatch a Datadog mediante CloudWatch Metric Streams y Amazon Data Firehose][8] en lugar de utilizar el método de sondeo de API predeterminado. El filtrado de etiquetas configurado en el mosaico de integración de AWS **también se aplica** a CloudWatch Metric Streams.

## Compruebe si un servidor está supervisado por el Agent o por AWS {#check-if-a-host-is-monitored-by-the-agent-or-aws}

En la Host List de Infrastructure:

- **Supervisado por la integración de AWS**

  Si un servidor muestra solo el logotipo de AWS, o si sus métricas se limitan al espacio de nombres `aws.*`, indica que el servidor se supervisa exclusivamente a través de la integración de AWS.

  {{< img src="account_management/billing/infra-aws.png" alt="Host List de Infrastructure que muestra varios servidores solo con el logotipo de AWS, lo que indica que la supervisión se realiza a través de la integración de AWS." >}}

- **Supervisado por el Datadog Agent**

  Si un servidor muestra el logotipo del Datadog Agent pero no el logotipo de AWS, o si sus métricas se recopilan del Datadog Agent (como `datadog.*`, `system.*`, etc.), indica que el servidor se supervisa mediante el Datadog Agent.

  {{< img src="account_management/billing/infra-agent.png" alt="Host List de Infrastructure que muestra un servidor con el logotipo del Datadog Agent pero sin el logotipo de AWS, lo que indica que la supervisión se realiza a través del Datadog Agent." >}}

## Solución de problemas {#troubleshooting}

Para preguntas técnicas, comuníquese con el [soporte de Datadog][6].

Para preguntas sobre facturación, comuníquese con su gerente de [Customer Success][7].

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[2]: /es/agent/configuration/agent-configuration-files/
[3]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: /es/api/latest/aws-integration/
[5]: /es/infrastructure/
[6]: /es/help/
[7]: mailto:success@datadoghq.com
[8]: /es/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/?tab=cloudformation#streaming-vs-polling
[9]: /es/account_management/billing/containers/
[10]: /es/integrations/guide/aws-tag-filtering-by-resource-type/