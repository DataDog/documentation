---
description: Cambie un OpenTelemetry Collector upstream en Kubernetes al DDOT Collector
  modificando su imagen de contenedor y vuelva al Collector upstream de la misma manera.
further_reading:
- link: /opentelemetry/setup/ddot_collector/
  tag: Documentación
  text: DDOT Collector
- link: /opentelemetry/setup/ddot_collector/kubernetes/
  tag: Documentación
  text: Instale el DDOT Collector en Kubernetes
title: Migre al DDOT Collector
---
{{< callout header="false" btn_hidden="true" >}}
El DDOT Collector está en Preview.
{{< /callout >}}

## Descripción general {#overview}

Cambie un OpenTelemetry Collector upstream en Kubernetes al [DDOT Collector][1] modificando su imagen de contenedor. Usted mantiene la configuración de su canalización. Para revertir el cambio, restaure la imagen original.

Su exportador permanece igual. Los Pipelines que utilizan el exportador OTLP HTTP siguen funcionando después del cambio, y pasar al Datadog Exporter, que Datadog recomienda para el DDOT Collector, es opcional.

Para configurar un nuevo Collector en su lugar, consulte [Instale el DDOT Collector en Kubernetes][2]. Para ejecutar su canalización junto con el Datadog Agent, consulte [Migre al Collector del Agent][3].

## Antes de cambiar {#before-you-switch}

1. Verifique que el DDOT Collector incluya todos los componentes que utiliza su configuración. Compare los receptores, procesadores, exportadores, conectores y extensiones en su configuración con los [componentes incluidos][4]. Si su configuración utiliza un componente que el DDOT Collector no incluye, el Collector no se inicia.
1. Almacene su clave de API de Datadog en un secreto de Kubernetes, como se describe en [Almacene su clave de API de Datadog][5]. El DDOT Collector envía datos sobre sí mismo y su servidor a Datadog, por lo que necesita la clave de API incluso si sus canalizaciones no utilizan el Datadog Exporter.
1. Agregue estas variables al entorno del Collector: `spec.env` para el Operator, `extraEnvs` para el chart de Helm del Collector, o `collectors.<COLLECTOR_NAME>.env` para kube-stack. No necesita cambiar la configuración de su canalización:

   ```yaml
   - name: DD_API_KEY
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: api-key
   - name: DD_SITE
     valueFrom:
       secretKeyRef:
         name: datadog-secret
         key: site
   - name: K8S_NODE_NAME
     valueFrom:
       fieldRef:
         fieldPath: spec.nodeName
   - name: DD_HOSTNAME
     value: $(K8S_NODE_NAME)-<CLUSTER_NAME>
   ```

   `DD_HOSTNAME` asigna a cada nodo un nombre de servidor consistente. Sin él, el Collector se cierra si no puede detectar un nombre de servidor, como en un nodo sin metadatos del proveedor de nube. Mantenga `K8S_NODE_NAME` por encima de `DD_HOSTNAME`, porque Kubernetes expande `$(K8S_NODE_NAME)` solo a partir de variables definidas anteriormente en la lista. Reemplace `<CLUSTER_NAME>` con el nombre de su clúster.

   Con cualquiera de los charts de Helm (Collector o kube-stack), omita `K8S_NODE_NAME` y establezca `DD_HOSTNAME` en `$(OTEL_K8S_NODE_NAME)-<CLUSTER_NAME>`. Ambos charts definen `OTEL_K8S_NODE_NAME` antes de sus entradas.

1. Elija una etiqueta de imagen, luego reemplace `<DDOT_VERSION>` con ella en los siguientes pasos. Para ver las etiquetas disponibles, consulte [datadog/ddot-collector][6] en Docker Hub.

   La versión más reciente es `{{% version key="ddot_version" %}}`, which is based on OpenTelemetry Collector `v{{% version key="collector_version" %}}`. Para mantener la versión del OpenTelemetry Collector que ya está ejecutando, elija la versión de DDOT correspondiente en [OpenTelemetry Collector versions][8].

   Utilice la versión 7.84.0 o posterior. Las versiones anteriores pueden fallar al iniciarse cuando su configuración no utiliza el Datadog Exporter.

## Cambie la imagen {#change-the-image}

{{< tabs >}}
{{% tab "Operador" %}}
En su recurso `OpenTelemetryCollector`, establezca `spec.image`. Esto cambia solo este Collector:

```yaml
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: <COLLECTOR_NAME>
spec:
  image: datadog/ddot-collector:<DDOT_VERSION>
```

Aplique el cambio:

```shell
kubectl apply -f <COLLECTOR_FILE>
```
{{% /tab %}}
{{% tab "Helm" %}}
1. En su archivo de valores del chart de Collector, establezca `image.repository` y `image.tag`:

   ```yaml
   image:
     repository: datadog/ddot-collector
     tag: <DDOT_VERSION>
   ```

1. Si su archivo de valores establece `command.name`, elimínelo. La imagen del DDOT Collector no incluye los binarios upstream, como `otelcol-contrib`.
1. Busque el nombre de su release y la versión del chart. La columna `CHART` muestra la versión, como `opentelemetry-collector-{{% version key="otel_collector_chart_version" %}}`:

   ```shell
   helm list
   ```

1. Actualice el release. Establezca `--version` en la versión del chart que ya está ejecutando, para que la actualización solo cambie la imagen:

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-collector \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```
{{% /tab %}}
{{% tab "Kube-stack" %}}
1. En su archivo de valores `opentelemetry-kube-stack`, establezca la imagen del Collector predeterminada del Operator:

   ```yaml
   opentelemetry-operator:
     manager:
       collectorImage:
         repository: datadog/ddot-collector
         tag: <DDOT_VERSION>
   ```

   Esta imagen se aplica a cada Collector del release que no establezca su propio `image`.

1. Busque el nombre de su release y la versión del chart. La columna `CHART` muestra la versión:

   ```shell
   helm list
   ```

1. Actualice el release. Establezca `--version` en la versión del chart que ya está ejecutando, para que la actualización solo cambie la imagen:

   ```shell
   helm upgrade <RELEASE_NAME> open-telemetry/opentelemetry-kube-stack \
     --version <CHART_VERSION> -f <VALUES_FILE>
   ```

El Operator se reinicia y luego actualiza cada Collector. Esto puede tomar un minuto.
{{% /tab %}}
{{< /tabs >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">Para FED, use la etiqueta <code>&lt;DDOT_VERSION&gt;-fips</code> para la imagen DDOT compatible con FIPS. Consulte <a href="/agent/configuration/fips-compliance/">cumplimiento de FIPS</a>.</div>
{{% /site-region %}}

## Verifique el cambio {#check-the-switch}

1. Espere a que los nuevos pods se ejecuten. Reemplace `<DAEMONSET_NAME>` con el nombre del DaemonSet de su Collector:
   - Operator: `<COLLECTOR_NAME>-collector`
   - Chart de Helm del Collector: `<RELEASE_NAME>-opentelemetry-collector-agent`
   - Kube-stack: `<RELEASE_NAME>-<COLLECTOR_NAME>-collector`

   ```shell
   kubectl rollout status daemonset/<DAEMONSET_NAME> --timeout=5m
   ```

1. Verifique que los pods ejecuten la imagen del DDOT Collector:

   ```shell
   kubectl get daemonset <DAEMONSET_NAME> -o jsonpath='{.spec.template.spec.containers[0].image}'
   ```

1. Verifique que sus datos lleguen a Datadog, como se describe en [Verificar la configuración][7]. Si los pods no se inician, consulte [Solución de problemas](#troubleshooting).

## Volver a la configuración anterior {#switch-back}

Restaure la imagen que utilizó anteriormente y aplique el cambio de la misma manera: con `kubectl apply` para el Operator o `helm upgrade` para un chart de Helm. Para el Operator, también puede eliminar `spec.image` para usar la imagen predeterminada del Operator. Si eliminó `command.name` de los valores del chart del Collector, restáurelo.

Las variables que agregó para el DDOT Collector, como `DD_HOSTNAME`, pueden permanecer. El Collector upstream las ignora.

## Solución de problemas {#troubleshooting}

Revise los registros del Collector para ver estos errores:

```shell
kubectl logs daemonset/<DAEMONSET_NAME>
```

`'receivers' unknown type: "<NAME>"`
: Su configuración utiliza un componente que el DDOT Collector no incluye. El error nombra el tipo de componente, como `receivers` o `exporters`. Elimine el componente o vuelva a la configuración anterior.

`panic: config was not properly validated`
: El Collector no puede encontrar su clave de API. Verifique que `DD_API_KEY` esté configurado desde su secreto y que el secreto esté en el espacio de nombres del Collector.

`unable to reliably determine the host name`
: Configure `DD_HOSTNAME`, como se describe en [Antes de cambiar](#before-you-switch). Si `DD_HOSTNAME` está configurado pero el error continúa, verifique que su valor no contenga un `$(K8S_NODE_NAME)` o `$(OTEL_K8S_NODE_NAME)` sin expandir.

`exec: "/otelcol-contrib": stat /otelcol-contrib: no such file or directory`
: Los valores del chart del Collector establecen `command.name`. Elimínelo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/opentelemetry/setup/ddot_collector/
[2]: /es/opentelemetry/setup/ddot_collector/kubernetes/
[3]: /es/opentelemetry/migrate/ddot_collector/
[4]: /es/opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
[5]: /es/opentelemetry/setup/ddot_collector/kubernetes/#store-your-datadog-api-key
[6]: https://hub.docker.com/r/datadog/ddot-collector/tags
[7]: /es/opentelemetry/setup/ddot_collector/kubernetes/#verify-the-setup
[8]: /es/opentelemetry/setup/ddot_collector/#opentelemetry-collector-versions