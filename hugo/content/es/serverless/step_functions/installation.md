---
further_reading:
- link: /serverless/configuration/
  tag: Documentación
  text: Configurar Serverless Monitoring
- link: /integrations/amazon_lambda/
  tag: Documentación
  text: Integración con AWS Lambda
title: Instale Serverless Monitoring para AWS Step Functions
---
### Requisitos {#requirements}
* La duración completa de la ejecución de Step Function debe ser inferior a 6 horas para obtener trazas completas.

### Cómo funciona {#how-it-works}
AWS Step Functions es un servicio totalmente administrado y el Datadog Agent no se puede instalar directamente en Step Functions. Sin embargo, Datadog puede monitorear Step Functions a través de métricas y registros de CloudWatch.

Datadog recopila métricas de Step Functions de CloudWatch a través de la [integración de AWS Step Functions][9]. Datadog recopila registros de Step Functions de CloudWatch a través de uno de los siguientes métodos:

- [Datadog Forwarder][6]. Para obtener instrucciones, consulte la sección [Configuración](#setup) en esta página.
- Amazon Data Firehose. Para obtener instrucciones, consulte [Enviar registros de servicios de AWS al destino de Datadog en Amazon Data Firehose][7].

Datadog utiliza estos registros ingeridos para generar [métricas mejoradas][8] y trazas para sus ejecuciones de Step Function.

{{< img src="serverless/step_functions/telemetry_ingestion.png" alt="Un diagrama que explica cómo se ingiere y utiliza la telemetría de Step Functions en Datadog" style="width:100%;" >}}

## Configuración {#setup}

Asegúrese de que la [integración de AWS Step Functions][9] esté instalada.

Luego, para enviar sus registros de Step Functions a Datadog:
{{< tabs >}}
{{% tab "Personalizado (Terraform)" %}}
1. Habilite el registro completo de su Step Function. En su consola de AWS, abra su máquina de estados. Haga clic en {{< ui >}}Edit{{< /ui >}} y busque la sección Logging. Allí, configure {{< ui >}}Log level{{< /ui >}} en `ALL` y habilite la casilla de verificación {{< ui >}}Include execution data{{< /ui >}}.
   {{< img src="serverless/step_functions/aws_log.png" alt="IU de AWS, sección Logging, que muestra el nivel de registro establecido en ALL." style="width:100%;" >}}

2. Asegúrese de haber implementado el [Datadog Lambda Forwarder][6] y de estar utilizando la versión v3.130.0 o posterior. Como alternativa, también puede utilizar [Amazon Data Firehose][16], que puede suscribirse a grupos de registros de Amazon CloudWatch en varias regiones de AWS. Sin embargo, requiere que el nombre del grupo de registros de Step Functions comience con "/aws/vendedlogs/states/".

3. Suscriba los registros de CloudWatch al Datadog Lambda Forwarder. Si el nombre del grupo de registros para sus Step Functions comienza con "/aws/vendedlogs/states/", también puede utilizar [Serverless Framework o la CLI de Datadog para configurar la suscripción][11].
### Instalación personalizada automática
   1. Asegúrese de haber configurado la [integración de Datadog-AWS][1].
   2. En Datadog, abra el [mosaico de integración de AWS][2] y vea la pestaña {{< ui >}}Configuration{{< /ui >}}.
   3. A la izquierda, seleccione la cuenta de AWS donde se está ejecutando su Step Function. Abra la pestaña {{< ui >}}Log Collection{{< /ui >}}.
   4. En la sección {{< ui >}}Log Autosubscription{{< /ui >}}, debajo de {{< ui >}}Autosubscribe Forwarder Lambda Functions{{< /ui >}}, ingrese el ARN de su Datadog Lambda Forwarder, como se indicó anteriormente. Haga clic en {{< ui >}}Add{{< /ui >}}.
   5. Habilite {{< ui >}}Step Functions CloudWatch Logs{{< /ui >}}. Los cambios tardan 15 minutos en surtir efecto.

   **Nota**: Log Autosubscription requiere que su Lambda Forwarder y su Step Function estén en la misma región.

   
### Instalación personalizada manual
   1. Abra su consola de AWS y vaya a su Datadog Lambda Forwarder. En la sección {{< ui >}}Function overview{{< /ui >}}, haga clic en {{< ui >}}Add trigger{{< /ui >}}.
   2. Debajo de {{< ui >}}Add trigger{{< /ui >}}, en la sección {{< ui >}}Trigger configuration{{< /ui >}}, utilice el menú desplegable {{< ui >}}Select a source{{< /ui >}} para seleccionar `CloudWatch Logs`.
   3. En {{< ui >}}Log group{{< /ui >}}, seleccione el grupo de registros para su máquina de estados. Por ejemplo, `/aws/vendedlogs/states/my-state-machine`.
   4. Ingrese un nombre de filtro. Puede optar por llamarlo "empty filter" y dejar el cuadro {{< ui >}}Filter pattern{{< /ui >}} en blanco.



4. Configure las etiquetas. Abra su consola de AWS y vaya a su máquina de estados de Step Functions. Abra la sección {{< ui >}}Tags{{< /ui >}} y agregue las etiquetas `env:<ENV_NAME>`, `service:<SERVICE_NAME>` y `version:<VERSION>`. La etiqueta `env` es necesaria para ver las trazas en Datadog y tiene como valor predeterminado `dev`. La etiqueta `service` tiene como valor predeterminado el nombre de la máquina de estados. La etiqueta `version` tiene como valor predeterminado `1.0`.

5. Habilite el rastreo. Consulte [Habilitar el rastreo](#enable-tracing).

[6]: /es/logs/guide/forwarder
[11]: /es/serverless/step_functions/merge-step-functions-lambda
[16]: /es/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[1]: /es/getting_started/integrations/aws/
[2]: https://app.datadoghq.com/integrations/aws
{{% /tab %}}
{{% tab "Datadog CI" %}}
1. Si aún no lo ha hecho, instale la [Datadog CLI][1] v2.18.0+.

   ```shell
   npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-stepfunctions
   ```

1. Asegúrese de haber implementado el [Datadog Lambda Forwarder][2] y de estar utilizando la versión v3.130.0 o posterior. Como alternativa, también puede usar [Amazon Data Firehose][3], que puede suscribirse a grupos de registros de Amazon CloudWatch en varias regiones de AWS. El nombre de su grupo de registros de Step Functions debe usar este formato: 
   ```
   /aws/vendedlogs/states/<STEP_FUNCTION_NAME>-Logs
   ```

   **Opcionalmente**, puede agregar su entorno al nombre de este grupo de registros: `/aws/vendedlogs/states/<STEP_FUNCTION_NAME>-Logs-<ENV>`

   Tome nota del ARN de su Forwarder.

1. Ejecute:

   ```shell
   datadog-ci stepfunctions instrument \
    --step-function <STEP_FUNCTION_ARN> \
    --forwarder <FORWARDER_ARN> \
    --env <ENVIRONMENT> \
    --propagate-upstream-trace \
    --merge-step-function-and-lambda-traces
   ```

   - Reemplace `<STEP_FUNCTION_ARN>` con el ARN de su Step Function. Repita la opción `--step-function` para cada Step Function que desee instrumentar.
   - Reemplace `<FORWARDER_ARN>` con el ARN de su Datadog Lambda Forwarder. Este paso configura la suscripción al flujo de registros para el Forwarder.
   - Reemplace `<ENVIRONMENT>` con la etiqueta de entorno que desea aplicar a sus Step Functions.

    For more information about the `datadog-ci stepfunctions` command, see the [Datadog CLI documentation][4].

**Nota**: El comando `datadog-ci stepfunctions instrument` habilita el rastreo automáticamente.

[1]: /es/serverless/libraries_integrations/cli/
[2]: /es/logs/guide/forwarder
[3]: /es/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-stepfunctions#readme
{{% /tab %}}
{{% tab "Serverless Plugin" %}}

1. Si aún no lo ha hecho, instale [Datadog Serverless Framework Plugin][1] v5.40.0+:

    ```shell
    serverless plugin install --name serverless-plugin-datadog
    ```

1. Asegúrese de haber implementado el [Datadog Lambda Forwarder][2] y de estar utilizando la versión v3.130.0 o posterior. Como alternativa, también puede usar [Amazon Data Firehose][3], que puede suscribirse a grupos de registros de Amazon CloudWatch en varias regiones de AWS. El nombre de su grupo de registros de Step Functions debe usar este formato: 
   ```
   /aws/vendedlogs/states/<STEP_FUNCTION_NAME>-Logs-<STAGE>
   ```

1. Agregue lo siguiente a su `serverless.yml`:

   ```yaml
   custom:
     datadog:
       site: <DATADOG_SITE>
       apiKeySecretArn: <DATADOG_API_KEY_SECRET_ARN>
       forwarderArn: <FORWARDER_ARN>
       enableStepFunctionsTracing: true
       propagateUpstreamTrace: true
       mergeStepFunctionAndLambdaTraces: true
   ```

    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (asegúrese de que el DATADOG SITE correcto esté seleccionado en el lado derecho de esta página de documentación).
    - Reemplace `<DATADOG_API_KEY_SECRET_ARN>` con el ARN del secreto de AWS donde su [clave de API de Datadog][4] está almacenada de forma segura. La clave debe almacenarse como una cadena de texto plano (no como un blob JSON). Se requiere el permiso `secretsmanager:GetSecretValue`. Para pruebas rápidas, puede usar `apiKey` en su lugar y configurar la clave de API de Datadog en texto plano.
    - Reemplace `<FORWARDER_ARN>` con el ARN de su Datadog Lambda Forwarder. Este paso configura la suscripción al flujo de registros para el Forwarder. 

    For additional settings, see [Datadog Serverless Framework Plugin - Configuration parameters][5].

    **Note**: The `enableStepFunctionsTracing: true` line automatically enables tracing.

[1]: https://docs.datadoghq.com/es/serverless/libraries_integrations/plugin/
[2]: /es/logs/guide/forwarder
[3]: /es/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://github.com/datadog/serverless-plugin-datadog?tab=readme-ov-file#configuration-parameters
{{% /tab %}}
{{% tab "AWS CDK" %}}
1. Asegúrese de haber implementado el [Datadog Lambda Forwarder][1] y de estar utilizando la versión v3.130.0 o posterior.

1. Instale la [biblioteca de constructos CDK de Datadog][3], que configura automáticamente el registro y suscribe el Forwarder al grupo de registros.

**Ejemplo**

```python
from aws_cdk import (
    aws_stepfunctions as sfn,
    aws_stepfunctions_tasks as tasks,
)
from datadog_cdk_constructs_v2 import DatadogStepFunctions, DatadogLambda

state_machine = sfn.StateMachine(...)
datadog_sfn = DatadogStepFunctions(
    self,
    "DatadogSfn",
    env="<ENV>", # e.g. "dev"
    service="<SERVICE>", # e.g. "my-cdk-service"
    version="<VERSION>", # e.g. "1.0.0"
    forwarderArn="<FORWARDER_ARN>", # e.g. "arn:test:forwarder:sa-east-1:12345678:1"
    tags=<TAGS>, # optional, e.g. "custom-tag-1:tag-value-1,custom-tag-2:tag-value-2"
)
datadog_sfn.add_state_machines([child_state_machine, parent_state_machine])
```

Para ver pilas de muestra y ejemplos de código adicionales, consulte [Ejemplos de CDK para instrumentar AWS Step Functions][4].

**Nota**: El constructo CDK de Datadog para Step Functions habilita automáticamente el rastreo.

[1]: /es/logs/guide/forwarder
[2]: /es/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[3]: https://github.com/DataDog/datadog-cdk-constructs
[4]: /es/serverless/guide/step_functions_cdk
{{% /tab %}}
{{% tab "AWS SAM" %}}
1. Asegúrese de haber implementado el [Datadog Lambda Forwarder][1] y de estar utilizando la versión v3.130.0 o posterior.

1. Agregue lo siguiente a su `template.yaml`:
   ```yaml
   Transform:
   - AWS::Serverless-2016-10-31
   - Name: DatadogServerless
      Parameters:
         stackName: !Ref "AWS::StackName"
         apiKey: "<DATADOG_API_KEY>"
         env: "<ENV>" # e.g. "dev"
         service: "<SERVICE>" # e.g. "my-sam-service"
         version: "<VERSION>" # e.g. "1.0.0"
         stepFunctionForwarderArn: "<FORWARDER_ARN>" # "arn:test:forwarder:sa-east-1:12345678:1"
         tags: "<TAGS>" # optional, e.g. "custom-tag-1:tag-value-1,custom-tag-2:tag-value-2"
   ```

Para configuraciones adicionales, [consulte la documentación en GitHub][2].

[1]: /es/logs/guide/forwarder
[2]: https://github.com/DataDog/datadog-cloudformation-macro/blob/main/serverless/README.md

{{% /tab %}}
{{< /tabs >}}

## Habilitar el rastreo {#enable-tracing}

El rastreo está desactivado de forma predeterminada. Si configuró Step Functions con la CLI de Datadog, el complemento Serverless Framework o el constructo de AWS CDK, el rastreo ya está habilitado. De lo contrario, habilite el rastreo con uno de los siguientes métodos. Si configura el rastreo en más de un lugar, consulte [Precedencia de configuración](#configuration-precedence).

{{< tabs >}}
{{% tab "Datadog UI" %}}
Utilice la interfaz de usuario de Datadog para establecer un valor predeterminado para todas las Step Functions en su organización. Este método funciona con el Datadog Lambda Forwarder y con Amazon Data Firehose.

1. En Datadog, vaya a [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}Generate APM Traces{{< /ui >}}][1].
2. En la fila {{< ui >}}AWS Step Functions{{< /ui >}}, haga clic en {{< ui >}}Set Up{{< /ui >}}.
   {{< img src="serverless/step_functions/generate_apm_traces.png" alt="La página Generate APM Traces en Logs Configuration. Una tabla muestra la integración de AWS Step Functions con un botón Set Up y una tasa de muestreo del 100 %." style="width:100%;" >}}
3. En el panel {{< ui >}}Step Functions{{< /ui >}}, active {{< ui >}}Generate traces{{< /ui >}}.
4. Opcionalmente, use el control deslizante {{< ui >}}Trace sampling rate{{< /ui >}} para establecer el porcentaje de registros de Step Functions que Datadog convierte en trazas. El valor predeterminado es 100 %.
   {{< img src="serverless/step_functions/generate_apm_traces_setup.png" alt="El panel Step Functions en la página Generate APM Traces. El interruptor Generate traces está activado, el control deslizante Trace sampling rate está establecido en 100 % y los botones Cancel y Save aparecen en la parte inferior." style="width:100%;" >}}
5. Haga clic en {{< ui >}}Save{{< /ui >}}.

Los cambios pueden tardar unos minutos en surtir efecto.

**Nota**: Para ver esta configuración, necesita el permiso `APM Traces from Logs Config Read`. Para cambiarla, necesita el permiso `APM Traces from Logs Config Write`. Los [roles][2] Standard y Admin de Datadog tienen ambos permisos de forma predeterminada.

[1]: https://app.datadoghq.com/logs/apm-traces#step_functions
[2]: /es/account_management/rbac/
{{% /tab %}}
{{% tab "Etiquetas de Step Function" %}}
Agregue la etiqueta `DD_TRACE_ENABLED` a cada Step Function y establezca el valor en `true`.

Esta etiqueta tiene prioridad sobre la configuración en Datadog. Para desactivar el rastreo de una Step Function cuando el rastreo está activado para su organización, establezca el valor en `false`.
{{% /tab %}}
{{% tab "Forwarder" %}}
Para habilitar el rastreo para todas las Step Functions conectadas a un Datadog Lambda Forwarder, utilice una de estas opciones:

- Cuando cree la pila de CloudFormation para el Forwarder, establezca el parámetro `DdStepFunctionsTraceEnabled` en `true`.
- Después de crear el Forwarder, establezca la variable de entorno `DD_STEP_FUNCTIONS_TRACE_ENABLED` en el Forwarder en `true`.
{{% /tab %}}
{{< /tabs >}}

### Precedencia de configuración {#configuration-precedence}

Cuando las configuraciones de rastreo entran en conflicto, Datadog las aplica en este orden:

1. **Etiquetas de Step Function y configuración del Forwarder**: Las etiquetas `DD_TRACE_ENABLED` y `DD_TRACE_SAMPLE_RATE` en una Step Function. Una configuración del Forwarder (`DD_STEP_FUNCTIONS_TRACE_ENABLED` o `DdStepFunctionsTraceEnabled`) tiene el mismo efecto que una etiqueta `DD_TRACE_ENABLED` en cada Step Function conectada a ese Forwarder.
2. **Configuración de Datadog**: el interruptor {{< ui >}}Generate traces{{< /ui >}} y {{< ui >}}Trace sampling rate{{< /ui >}} en la página [{{< ui >}}Generate APM Traces{{< /ui >}}][17]. Estas configuraciones se aplican a todas las Step Functions de su organización que no tengan las etiquetas o la configuración del Forwarder.

Si no configura el rastreo en ninguno de estos lugares, el rastreo estará desactivado. Cuando activa {{< ui >}}Generate traces{{< /ui >}}, la tasa de muestreo es del 100 % de forma predeterminada.

Por ejemplo, activa {{< ui >}}Generate traces{{< /ui >}} en Datadog y establece {{< ui >}}Trace sampling rate{{< /ui >}} en 50 %. También tiene estas Step Functions:

- `order-processing` tiene la etiqueta `DD_TRACE_ENABLED:false`. Datadog no la rastrea.
- `payment-processing` tiene la etiqueta `DD_TRACE_SAMPLE_RATE:1.0`. Datadog rastrea todas sus invocaciones.
- `inventory-sync` no tiene etiquetas de rastreo. Datadog rastrea el 50 % de sus invocaciones.

<div class="alert alert-info">Las métricas mejoradas se habilitan automáticamente si habilita el rastreo. Por lo tanto, si el rastreo está habilitado, se le cobrará tanto por Serverless Workload Monitoring como por Serverless APM. Consulte <a href="https://www.datadoghq.com/pricing/?product=serverless-monitoring#products">Precios</a>.</div>

{{% svl-tracing-env %}}

## Opciones adicionales para la instrumentación {#additional-options-for-instrumentation}


### Combinar trazas de Step Functions con trazas de AWS Lambda {#merge-step-functions-with-aws-lambda-traces}

Consulte [Combinar trazas de Step Functions con trazas de Lambda][11]. Asegúrese también de haber [configurado Serverless Monitoring para AWS Lambda][10].

### Muestrear trazas {#sample-traces}

Para administrar la tasa de muestreo de las invocaciones de Step Function rastreadas, agregue la etiqueta `DD_TRACE_SAMPLE_RATE` a la Step Function. Establezca el valor entre 0.00 (sin rastreo de invocaciones de Step Function) y 1.00 (rastrear todas las invocaciones de Step Function).

También puede establecer la tasa de muestreo para todas las Step Functions en la página [{{< ui >}}Generate APM Traces{{< /ui >}}][17]. Si una Step Function tiene la etiqueta `DD_TRACE_SAMPLE_RATE`, el valor de la etiqueta prevalece sobre la configuración en Datadog.

Las trazas descartadas no se ingieren en Datadog. 

### Habilitar métricas mejoradas (sin rastreo) {#enable-enhanced-metrics-without-tracing}

Datadog genera [métricas mejoradas][8] a partir de los registros de CloudWatch recopilados. Las métricas mejoradas se habilitan automáticamente si habilita las trazas.

Para habilitar métricas mejoradas sin habilitar el rastreo, agregue una etiqueta `DD_ENHANCED_METRICS` a cada una de sus Step Functions y establezca el valor en `true`.

<div class="alert alert-info">Si habilita métricas mejoradas sin habilitar trazas, solo se le cobrará por Serverless Workload Monitoring. Si habilita el rastreo (que incluye automáticamente métricas mejoradas), se le cobrará tanto por Serverless Workload Monitoring como por Serverless APM. Consulte <a href="https://www.datadoghq.com/pricing/?product=serverless-monitoring#products">Precios</a>.</div>

## Vea sus métricas, registros y trazas de Step Function en Datadog {#see-your-step-function-metrics-logs-and-traces-in-datadog}

Después de haber invocado su máquina de estados, vaya a [{{< ui >}}Serverless app{{< /ui >}}][2] en Datadog. Busque `service:<YOUR_STATE_MACHINE_NAME>` para ver las métricas, los registros y las trazas relevantes asociadas con esa máquina de estados. Si establece un valor personalizado para la etiqueta `service` de su máquina de estados, busque `service:<CUSTOM_VALUE>`.

{{< img src="serverless/step_functions/overview1.png" alt="Una vista del panel lateral de AWS Step Function." style="width:100%;" >}}

Si no puede ver sus trazas, consulte [Solución de problemas][5].

[2]: https://app.datadoghq.com/functions?search=&cloud=aws&entity_view=step_functions
[3]: /es/serverless/installation/#installation-instructions
[5]: /es/serverless/step_functions/troubleshooting
[6]: /es/logs/guide/forwarder
[7]: /es/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[8]: /es/serverless/step_functions/enhanced-metrics
[9]: /es/integrations/amazon_step_functions
[10]: /es/serverless/aws_lambda/installation
[11]: /es/serverless/step_functions/merge-step-functions-lambda
[13]: /es/logs/guide/forwarder/?tab=cloudformation#upgrade-to-a-new-version
[14]: /es/getting_started/integrations/aws/
[15]: https://app.datadoghq.com/integrations/aws
[16]: /es/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination
[17]: https://app.datadoghq.com/logs/apm-traces#step_functions