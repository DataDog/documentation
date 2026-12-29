---
further_reading:
- link: https://www.datadoghq.com/blog/faster-visibility-into-aws-lambda-functions
  tag: Blog
  text: Obtenga visibilidad más rápidamente de las funciones de AWS Lambda con la
    instrumentación remota
title: Instrumentación remota para AWS Lambda
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Esta función no es compatible con el sitio de Datadog seleccionado. ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="serverless/lambda/svl_lambda_remote.png" alt="Página de instrumentación remota de AWS en Datadog, que muestra un cuadro de \"Scope functions to instrument using tags\" y las funciones disponibles para la instrumentación remota." style="width:100%;" >}}

Puede utilizar la instrumentación remota para agregar rápidamente instrumentación a sus funciones de AWS Lambda y mantenerlas instrumentadas de forma segura.

El _instrumentador_ es una función de Lambda que garantiza que sus funciones de destino tengan agregadas la extensión de Datadog Lambda y la biblioteca de Datadog Lambda. El instrumentador también garantiza que sus funciones permanezcan instrumentadas y puedan enviar telemetría a Datadog.

El instrumentador debe implementarse en cada región y cuenta donde desee instrumentar funciones.

### Requisitos previos {#prerequisites}

- La [integración de Datadog-AWS][1] está configurada y la [recopilación de recursos][2] está habilitada.
- Su cuenta de usuario tiene los siguientes permisos:
   - Serverless AWS Instrumentation Read
   - Serverless AWS Instrumentation Write
- Su clave de API debe tener [acceso a Remote Configuration][4]

  {{<img src="agent/remote_config/RC_Key_updated.png" alt="Botón Habilitar propiedades de clave de API con capacidad de Remote Configuration." width="90%" style="center">}}



## Configuración {#setup}

1. En la página {{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}, seleccione [{{< ui >}}Settings{{< /ui >}}][3]. En la sección {{< ui >}}Remote Instrumentation{{< /ui >}}, seleccione la pestaña {{< ui >}}AWS Lambda{{< /ui >}}.

1. En el modal {{< ui >}}Select AWS Region and Launch CloudFormation{{< /ui >}}:
   - Haga clic en {{< ui >}}Select API Key{{< /ui >}} para seleccionar la clave de API de Datadog que se utilizará para enviar datos a su cuenta de AWS.
   - Utilice el menú desplegable {{< ui >}}Select a region{{< /ui >}} para elegir la región donde desea habilitar la instrumentación.

1. Haga clic en {{< ui >}}Launch CloudFormation Template{{< /ui >}}. Se le solicitará que implemente la plantilla en su entorno. El lanzamiento de la plantilla puede tardar unos minutos.

   <div class="alert alert-info">Datadog recomienda que siempre pruebe la instrumentación remota en funciones de desarrollo antes de pasar a los entornos de preproducción y producción.</div>

   La pila de CloudFormation implementa la función instrumentadora, **datadog-remote-instrumenter**, en su cuenta y región. La pila también crea un CloudTrail y algunos recursos adyacentes.

1. Después de implementar la función instrumentadora, seleccione las funciones que desea instrumentar. Puede seleccionar funciones por nombre de la función, etiquetas o combinaciones de etiquetas. Consulte la sección [Selección de funciones](#selecting-functions) para obtener más detalles.

   Después de finalizar sus selecciones, haga clic en {{< ui >}}Next{{< /ui >}}.

1. Confirme sus selecciones de funciones.

   También puede establecer versiones de capa y alternar el registro y el rastreo. Estos ajustes se utilizan para toda instrumentación futura y permanecen fijos hasta que los actualice manualmente. Las actualizaciones pueden tardar unos minutos en aplicarse.

Después de establecer su configuración, el instrumentador instrumenta automáticamente cualquier función que comience a cumplir las reglas de selección configuradas. El instrumentador también mantiene sus funciones instrumentadas. Si las capas o variables de entorno de Datadog en una función coincidente se modifican fuera de la instrumentación remota, el instrumentador vuelve a instrumentar automáticamente su función.

### Selección de funciones {#selecting-functions}
Puede seleccionar funciones por:
- Nombre de la función
- Etiquetas de recursos de AWS
- Etiquetas configuradas en `DD_TAGS`

La coincidencia de etiquetas no distingue entre mayúsculas y minúsculas.

Para habilitar la instrumentación de varias funciones a la vez, podría aplicar una etiqueta personalizada (por ejemplo, `dd_serverless_instrument:true`) a todas las funciones que desea instrumentar y usar esta etiqueta para seleccionar todas las funciones deseadas.

#### Operadores lógicos {#logical-operators}

Puede usar operadores lógicos en sus etiquetas:
- `OR`: Use un operador de unión para seleccionar varias etiquetas con la misma clave
  - **Ejemplo**: `name:(app-staging OR app-prod)`
- `AND`: Use un operador de intersección para seleccionar varias etiquetas con diferentes claves
  - **Ejemplo**: `name:app-staging AND team:engineering`
- `!`: Use un operador de negación para excluir etiquetas o nombres de funciones
  - **Ejemplo**: `team:engineering AND !function_name:lambda-name`

## Funciones omitidas {#skipped-functions}
Las funciones que tienen capas de Datadog o variables de entorno preexistentes se consideran instrumentadas manualmente. Las funciones instrumentadas manualmente se marcan con `manual` y el instrumentador remoto las omite para garantizar que no haya conflictos de capas.

Datadog recomienda un tamaño de memoria de al menos 256 MB para las funciones Lambda instrumentadas. El instrumentador remoto no advierte sobre funciones más pequeñas ni las omite. Para omitirlas, no las seleccione. Para obtener más información, consulte [Instrumentar aplicaciones de AWS Lambda: requisitos de memoria][7].

## Verificación {#verification}

Después de que la Lambda del instrumentador remoto haya aplicado la instrumentación a sus funciones, la columna de estado muestra un estado {{< ui >}}Instrumented{{< /ui >}}. También puede confirmar que sus funciones están instrumentadas abriendo AWS Console y asegurándose de que se hayan agregado dos capas (la extensión de Datadog Lambda y una capa de rastreo de Datadog) a cada función seleccionada.

## Actualización a una nueva versión {#upgrading-to-a-new-version}

1. Busque la pila de CloudFormation [datadog-remote-instrument][5] (si no la cambió de nombre).
2. Busque la versión actual de la plantilla de pila en la pestaña {{< ui >}}Template{{< /ui >}}.
   ```yaml
   Mappings:
     Constants:
      DdRemoteInstrumentApp:
        Version: <TEMPLATE_VERSION>
   ```
   Anote el valor de la versión de la plantilla, como `1.10.0`, en caso de que tenga problemas con la nueva versión y necesite revertir los cambios.
3. Actualice la pila mediante la URL de la plantilla `https://datadog-cloudformation-template.s3.amazonaws.com/aws/remote-instrument/latest.yaml`. También puede reemplazar `latest` con una versión específica, como `1.10.0`, si es necesario. Consulte la [página de versiones][6] para ver las nuevas funciones y correcciones. Asegúrese de revisar los conjuntos de cambios antes de aplicar la actualización.


## Eliminación de la instrumentación {#removing-instrumentation}

La eliminación de la pila de CloudFormation en una región elimina automáticamente la instrumentación de todas las funciones en esa región.

## Solución de problemas {#troubleshooting}

Si observa problemas relacionados con los roles de IAM, asegúrese de tener permiso para crear recursos para los siguientes servicios:

- EventBridge
- S3
- CloudTrail
- Lambda

[1]: /es/integrations/amazon_web_services
[2]: https://app.datadoghq.com/integrations/amazon-web-services?panel=resource-collection
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
[4]: /es/agent/remote_config/?tab=configurationyamlfile#setup
[5]: https://console.aws.amazon.com/cloudformation/home#/stacks?filteringText=datadog-remote-instrument
[6]: https://github.com/DataDog/serverless-remote-instrumentation/releases
[7]: /es/serverless/aws_lambda/instrumentation/#memory-requirements

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}