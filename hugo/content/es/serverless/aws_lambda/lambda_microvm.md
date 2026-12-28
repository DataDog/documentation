---
description: Configure Datadog Serverless Monitoring para AWS Lambda MicroVMs.
further_reading:
- link: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
  tag: Sitio externo
  text: Descripción general de AWS Lambda MicroVMs
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-how-it-works.html
  tag: Sitio externo
  text: Cómo funcionan las AWS Lambda MicroVMs
- link: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
  tag: Sitio externo
  text: Imágenes e instantáneas de AWS Lambda MicroVMs
- link: /tracing/trace_collection/dd_libraries/nodejs/
  tag: Documentación
  text: Seguimiento de aplicaciones Node.js
- link: /tracing/trace_collection/dd_libraries/python/
  tag: Documentación
  text: Seguimiento de aplicaciones Python
- link: /tracing/other_telemetry/connect_logs_and_traces/
  tag: Documentación
  text: Correlacionar registros y trazas
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentación
  text: Etiquetado unificado de servicios
- link: /serverless/google_cloud_run/containers/in_container/
  tag: Documentación
  text: Instrumentación de contenedores de Google Cloud Run dentro del contenedor
title: Monitoreo de AWS Lambda MicroVMs
---
{{< callout url=false btn_hidden="true" header="¡Únase a la vista previa!" >}}
Datadog Serverless Monitoring para AWS Lambda MicroVMs está en versión preliminar. Para registrarse, comuníquese con su representante de Datadog.
{{< /callout >}}

Datadog recopila registros, trazas y métricas, incluida la utilización de CPU, de sus [AWS Lambda MicroVMs][11] a lo largo de su ciclo de vida. Las MicroVMs ejecutan aplicaciones en máquinas virtuales [Firecracker][12] aisladas. Cada instancia se inicia desde una instantánea de imagen y puede suspenderse cuando está inactiva, para luego reanudarse con su estado de memoria y disco intacto.

## Requisitos previos {#prerequisites}

Para utilizar Datadog Serverless Monitoring para AWS Lambda MicroVMs, debe tener lo siguiente:

- Una clave de API de Datadog y salida de red hacia Datadog
- Una aplicación que siga el modelo de servicio de AWS MicroVM

Opcionalmente, para recopilar trazas, instale un SDK de Datadog que cumpla con la siguiente versión mínima. Sin un SDK, `serverless-init` sigue recopilando registros y métricas.

| Componente | Versión mínima |
|---|---|
| SDK de Node.js (`dd-trace`) | 6.15.0 |
| SDK de Python (`ddtrace`) | 4.17.0 |

Si su aplicación utiliza OpenSSL, use una versión compatible con instantáneas. AWS proporciona una en la imagen base del contenedor `public.ecr.aws/lambda/microvms:al2023-minimal`. También puede usar su propia imagen base con la biblioteca OpenSSL parcheada. Consulte la [guía de AWS sobre instantáneas][10] para obtener más información.

## Configuración {#setup}

### Instrumente la imagen {#instrument-the-image}

1. Agregue `serverless-init` v1.11.4 o posterior a su imagen de MicroVM. Establézcalo como el punto de entrada del contenedor, con su aplicación como el comando. El modo sidecar no es compatible. La imagen está disponible en [Docker Hub][7] y en [Amazon ECR Public Gallery][8].

   Los siguientes ejemplos incluyen seguimiento opcional y utilizan una aplicación en el puerto `8080` y hooks de ciclo de vida en el puerto `9000`. Reemplace los nombres de archivo de la aplicación y los comandos de inicio según sea necesario.

   {{< tabs >}}

   {{% tab "Node.js" %}}

   Agregue `dd-trace` v6.15.0 o posterior a `package.json` y actualice `package-lock.json`, por ejemplo con `npm install dd-trace@6.15.0`. Instale Node.js desde los paquetes de Amazon Linux para usar OpenSSL compatible con instantáneas.

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y nodejs22 nodejs22-npm && dnf clean all
   COPY package.json package-lock.json ./
   RUN npm ci --omit=dev
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["node", "--require", "dd-trace/init", "app.js"]
   ```

   La opción `--require dd-trace/init` inicializa el SDK antes de cargar el código de la aplicación. Si `app.js` ya llama a `require('dd-trace').init()` antes de importar otras bibliotecas, use `CMD ["node", "app.js"]` en su lugar.

   Para obtener más información, consulte [Seguimiento de aplicaciones Node.js](/tracing/trace_collection/dd_libraries/nodejs/).

   {{% /tab %}}

   {{% tab "Python" %}}

   Agregue `ddtrace` v4.17.0 o posterior a `requirements.txt`. Instale las dependencias y, a continuación, inicie la aplicación con `ddtrace-run`:

   ```dockerfile
   FROM public.ecr.aws/lambda/microvms:al2023-minimal
   WORKDIR /app
   RUN dnf install -y python3.12 python3.12-pip && dnf clean all
   COPY requirements.txt ./
   RUN python3.12 -m pip install --no-cache-dir -r requirements.txt
   COPY . .
   COPY --from=datadog/serverless-init:1.11.4 /datadog-init /serverless-init
   ENV PYTHONUNBUFFERED=1 \
       DD_AWS_MICROVM_USER_APP_PORT=8080 \
       DD_AWS_MICROVM_ENABLE_RUN=true
   EXPOSE 8080 9000
   ENTRYPOINT ["/serverless-init"]
   CMD ["ddtrace-run", "python3.12", "app.py"]
   ```

   `ddtrace-run` inicializa el seguimiento antes de que se inicie la aplicación. El seguimiento de Python es compatible con aplicaciones WSGI y ASGI, incluidas Flask, Django, FastAPI y Starlette.

   Para obtener más información, consulte [Seguimiento de aplicaciones Python](/tracing/trace_collection/dd_libraries/python/).

   {{% /tab %}}

   {{< /tabs >}}

   Para el seguimiento, reenvíe el hook `/run` a su aplicación, como se muestra en los ejemplos. Las instancias de MicroVM se inician desde la misma instantánea de imagen, por lo que los ID de traza y de tramo pueden colisionar entre instancias. Reenviar `/run` permite al trazador generar nuevos ID para cada instancia.

   <div class="alert alert-info">Para recopilar registros y métricas sin seguimiento, omita la dependencia del SDK y la inicialización del trazador. Utilice <code>CMD ["node", "app.js"]</code> para Node.js o <code>CMD ["python3.12", "app.py"]</code> para Python. También puede omitir <code>DD_AWS_MICROVM_USER_APP_PORT</code> y <code>DD_AWS_MICROVM_ENABLE_RUN</code> a menos que su aplicación necesite hooks de ciclo de vida reenviados.</div>

2. Establezca las siguientes variables de entorno:

   ```text
   DD_API_KEY=<DATADOG_API_KEY>
   DD_SITE=<DATADOG_SITE>
   DD_SERVICE=<SERVICE_NAME>
   DD_ENV=<ENVIRONMENT>
   DD_VERSION=<VERSION>
   ```

   Establezca `DD_SITE` en su [sitio de Datadog][1]: {{< region-param key="dd_site" code="true" >}}.

3. Habilite los hooks de ciclo de vida de MicroVM de AWS Lambda en la configuración de la imagen.

   `serverless-init` inicia y supervisa su aplicación. Maneja los hooks `/ready` y `/validate` durante la configuración de la imagen, y los hooks `/run`, `/resume`, `/suspend` y `/terminate` en tiempo de ejecución.

### Habilitar registros {#enable-logs}

Establezca `DD_LOGS_ENABLED=true` para recopilar registros. Para correlacionar registros con trazas, habilite la inyección de registros en su trazador y configure la canalización de registros para analizar los ID de traza y de tramo. Con la inyección de registros habilitada, los registros JSON incluyen los ID de traza y de tramo activos. Los registradores de Node.js compatibles incluyen Bunyan, Pino y Winston. Para Python, use `structlog`.

Consulte [correlación de registros y trazas][4] para [Node.js][5] y [Python][6].

### (Opcional) Reenvíe hooks de ciclo de vida adicionales a su aplicación {#optional-forward-additional-lifecycle-hooks-to-your-application}

Los ejemplos de Dockerfile en la sección [Instrumentar la imagen](#instrument-the-image) ya reenvían el hook `/run` para el seguimiento.

De forma predeterminada, `serverless-init` maneja los hooks de ciclo de vida en el puerto `9000` y no los reenvía a su aplicación. Para reenviar un hook, establezca `DD_AWS_MICROVM_USER_APP_PORT` en el puerto en el que escucha su aplicación en `127.0.0.1`, luego establezca la variable `DD_AWS_MICROVM_ENABLE_<HOOK>` correspondiente en `true`. Los puertos de la aplicación y del ciclo de vida deben ser diferentes. Necesita ambas configuraciones. Cualquiera de las dos por sí sola deja el reenvío deshabilitado.

<table>
  <thead>
    <tr>
      <th style="white-space: nowrap; width: 320px; min-width: 320px;">Variable de entorno</th>
      <th>Descripción</th>
      <th>Predeterminado</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_LIFECYCLE_PORT</code></td>
      <td>Puerto <code>serverless-init</code> en el que escucha para los hooks de ciclo de vida.</td>
      <td><code>9000</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_USER_APP_PORT</code></td>
      <td>Puerto en el que escucha su aplicación en <code>127.0.0.1</code>. Requerido para reenviar hooks.</td>
      <td>No establecido (sin reenvío)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_READY</code></td>
      <td>Reenviar <code>/ready</code> a su aplicación.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_VALIDATE</code></td>
      <td>Reenviar <code>/validate</code> a su aplicación.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RUN</code></td>
      <td>Reenviar <code>/run</code> a su aplicación.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_RESUME</code></td>
      <td>Reenviar <code>/resume</code> a su aplicación.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_SUSPEND</code></td>
      <td>Reenviar <code>/suspend</code> a su aplicación.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_ENABLE_TERMINATE</code></td>
      <td>Reenviar <code>/terminate</code> a su aplicación.</td>
      <td><code>false</code></td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_READY_TIMEOUT_MS</code></td>
      <td>Tiempo de espera para un hook <code>/ready</code> reenviado, en milisegundos.</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_VALIDATE_TIMEOUT_MS</code></td>
      <td>Tiempo de espera para un hook <code>/validate</code> reenviado, en milisegundos.</td>
      <td><code>30000</code> (30 s)</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>DD_AWS_MICROVM_FORWARD_TIMEOUT_MS</code></td>
      <td>Tiempo de espera para hooks <code>/run</code>, <code>/resume</code>, <code>/suspend</code>, y <code>/terminate</code> reenviados, en milisegundos.</td>
      <td><code>1000</code> (1 s)</td>
    </tr>
  </tbody>
</table>

Los tiempos de espera solo se aplican a los hooks reenviados. No necesita reenviar hooks para recopilar registros y métricas.

## Datos recopilados {#collected-data}

### Métricas {#metrics}

Datadog recopila las siguientes métricas de utilización de CPU y ciclo de vida para cada MicroVM sin configuración adicional:

| Métrica | Descripción |
|---|---|
| `aws.lambda.microvm.enhanced.cpu.usage` | Uso de CPU para la MicroVM, en nanocores. |
| `aws.lambda.microvm.enhanced.cpu.limit` | Número de CPU disponibles para el invitado, en nanocores. |
| `aws.lambda.microvm.enhanced.validate` | Número de eventos de hook de validación. |
| `aws.lambda.microvm.enhanced.run` | Número de eventos de hook de ejecución. |
| `aws.lambda.microvm.enhanced.resume` | Número de eventos de hook de reanudación. |
| `aws.lambda.microvm.enhanced.suspend` | Número de eventos de hook de suspensión. |
| `aws.lambda.microvm.enhanced.terminate` | Número de eventos de hook de terminación. |
| `aws.lambda.microvm.enhanced.active_instances` | Señal periódica de actividad mientras una MicroVM está en ejecución o se ha reanudado. Esta es una muestra periódica, no un conteo exacto de instancias. |

#### Métricas de CPU {#cpu-metrics}

`serverless-init` muestrea las métricas de CPU cada 3 segundos, comenzando cuando se inicia la MicroVM. Las métricas de CPU están habilitadas de forma predeterminada. Para deshabilitarlas, configure `DD_ENHANCED_METRICS_ENABLED=false`. Las métricas del ciclo de vida y de la señal de actividad aún se reportan.

Ambas métricas de CPU reportan valores sin procesar en nanocores: 1 núcleo de CPU equivale a 1.000.000.000 nanocores. El panel proporcionado los convierte a núcleos, la unidad que AWS utiliza para la capacidad de CPU, dividiendo los valores por `1e9`. Las métricas utilizan las mismas unidades que [`container.cpu.usage` y `container.cpu.limit`][9].

Las métricas de CPU están disponibles con o sin cgroups. Cuando los cgroups no están disponibles, `cpu.limit` refleja el conteo de CPU visible para la MicroVM, el cual puede diferir de su capacidad de CPU de AWS.

### Etiquetas {#tags}

Los registros y seguimientos incluyen el ARN de la imagen de MicroVM como `resource_id`, el nombre de la imagen como `image_name` y la versión de la imagen como `lambda_microvm_image_version`. Las métricas de CPU y de ciclo de vida incluyen las etiquetas `resource_id` y `image_name`. La señal de actividad de la instancia también incluye el ARN de la imagen como `microvm_image_arn`.

Después de que AWS envía el hook `/run`, los registros, seguimientos, métricas de ciclo de vida y la señal de actividad de la instancia también incluyen la etiqueta de ID de instancia `lambda_microvm_id`. Las métricas de CPU utilizan etiquetas de imagen, no etiquetas de instancia. Cuando se configuran, las métricas de CPU, las métricas de ciclo de vida y la señal de actividad de la instancia incluyen las etiquetas de servicio unificadas `env`, `service` y `version`.

### Vaciado de datos al suspender y terminar {#data-flush-on-suspend-and-terminate}

Cuando una MicroVM se suspende o termina, `serverless-init` envía las métricas, registros y seguimientos pendientes a Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/getting_started/site/
[4]: /es/tracing/other_telemetry/connect_logs_and_traces/
[5]: /es/tracing/other_telemetry/connect_logs_and_traces/nodejs/
[6]: /es/tracing/other_telemetry/connect_logs_and_traces/python/
[7]: https://hub.docker.com/r/datadog/serverless-init
[8]: https://gallery.ecr.aws/datadog/serverless-init
[9]: /es/integrations/container/
[10]: https://docs.aws.amazon.com/lambda/latest/dg/microvms-images-snapshots.html
[11]: https://docs.aws.amazon.com/lambda/latest/dg/lambda-microvms-guide.html
[12]: https://firecracker-microvm.github.io/