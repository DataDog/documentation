---
description: Instale OpenTelemetry en un clúster de Kubernetes y envíe trazas, métricas
  y registros a Datadog.
further_reading:
- link: /opentelemetry/correlate/
  tag: Documentación
  text: Correlacionar datos de OpenTelemetry
- link: /opentelemetry/config/hostname_tagging/
  tag: Documentación
  text: Nombre del servidor y etiquetado
- link: /opentelemetry/compatibility/
  tag: Documentación
  text: Compatibilidad entre Datadog y OpenTelemetry
title: 'Guía de inicio rápido: OpenTelemetry en Kubernetes'
---
## Descripción general {#overview}

Monitoree sus aplicaciones e infraestructura de Kubernetes en Datadog con OpenTelemetry. Esta guía de inicio rápido instala un Collector, añade instrumentación a su aplicación y le muestra dónde encontrar sus servicios, trazas y registros en Datadog.

<div class="alert alert-info">Para una configuración guiada en Datadog, utilice <a href="https://app.datadoghq.com/signup/setup/plan/opentelemetry">OpenTelemetry onboarding</a> en la aplicación.</div>

Utilice componentes DDOT, que Datadog recomienda y que están en versión preliminar (Preview), o componentes de OpenTelemetry upstream. Los pasos de instalación son los mismos. Seleccione su configuración en la pestaña **DDOT** o **Upstream** en el paso 1. Para comparar ambas, consulte [Elegir una configuración][25].

Esta guía de inicio rápido se ejecuta en Kubernetes, al igual que el Collector de DDOT. En otras plataformas, utilice un Collector de OpenTelemetry upstream o el Datadog Agent. Consulte [Enviar datos de OpenTelemetry a Datadog][17].

## Requisitos previos {#prerequisites}

- Un clúster de Kubernetes con acceso de cluster-admin a través de `kubectl`.
- [Helm][4] v4 o posterior, y `curl`.
- Una [clave de API de Datadog][5].
- Una aplicación que se ejecute en el clúster como un Deployment, escrita en Java, Python, Node.js o .NET.

## 1. Establezca su configuración {#1-set-your-configuration}

Configure estas variables de entorno en la terminal que utilice para el resto de esta guía de inicio rápido:

{{< tabs >}}
{{% tab "DDOT" %}}

**Nota**: Los SDK de DDOT y el Collector de DDOT están en versión preliminar (Preview).

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=ddot
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

El instalador también instala el Datadog Operator y el Datadog Agent en el espacio de nombres `datadog`. Datadog recomienda ejecutar el Datadog Agent junto con DDOT para las capacidades específicas de Datadog de los SDK de DDOT, como Live Debugger, Dynamic Instrumentation, muestreo configurado de forma remota y Continuous Profiler. Sus trazas, métricas y registros siguen enviándose a través de OTLP al Collector. Consulte [Compatibilidad de funciones](/opentelemetry/compatibility/#feature-compatibility). Para omitir el Datadog Agent, establezca también `DD_AGENT_ENABLED=false`. Sin él, esas capacidades no están disponibles.

Para instalar también el [Full-Host Profiler](/profiler/enabling/full_host/) (disponibilidad limitada), establezca `DD_HOST_PROFILER_ENABLED=true`. Requiere nodos Linux con kernel 5.10 o posterior y Kubernetes 1.30 o posterior.

{{% /tab %}}
{{% tab "Upstream" %}}

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
export DD_INSTALL_FLOW=upstream
export K8S_CLUSTER_TYPE="<CLUSTER_TYPE>"
export K8S_CLUSTER_NAME="<CLUSTER_NAME>"
export DEPLOYMENT_ENVIRONMENT_NAME="<ENVIRONMENT>"
```

{{% /tab %}}
{{< /tabs >}}

Reemplace los marcadores de posición:

| Variable | Valor |
|---|---|
| `DD_API_KEY` | Su clave de API de Datadog. |
| `DD_SITE` | El dominio de su [sitio de Datadog][6]. Para {{< region-param key=dd_datacenter code="true" >}}, es {{< region-param key="dd_site" code="true" >}}. |
| `K8S_CLUSTER_TYPE` | `eks`, `gcp`, `aks` o `other`. Para `eks`, `gcp` y `aks`, los Collectors detectan el nombre del clúster, por lo que puede omitir `K8S_CLUSTER_NAME`. |
| `K8S_CLUSTER_NAME` | Establézcalo cuando `K8S_CLUSTER_TYPE` sea `other`. Un nombre para su clúster de Kubernetes, en letras minúsculas, números y guiones. Datadog lo muestra en el Kubernetes Explorer. |
| `DEPLOYMENT_ENVIRONMENT_NAME` | La etiqueta `env` para todos sus datos, como `staging`, en letras minúsculas, números y guiones. Si lo omite, el instalador utiliza `production`. |

## 2. Ejecute el instalador {#2-run-the-installer}

1. Ejecute el instalador:

   ```shell
   DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)"
   ```

2. Espere a que OpenTelemetry Operator esté listo y, luego, obtenga la lista de pods. OpenTelemetry Operator solo instrumenta los pods que se inician después de que esté listo.

   ```shell
   kubectl rollout status deployment/opentelemetry-kube-stack-opentelemetry-operator -n opentelemetry-operator-system --timeout=5m
   kubectl get pods -n opentelemetry-operator-system
   ```

   En uno o dos minutos, estos pods están `Running`: OpenTelemetry Operator, kube-state-metrics, el `cluster` Collector y un `daemon` Collector para cada nodo.

## 3. Instrumente su aplicación {#3-instrument-your-application}

En la ruta DDOT, si su aplicación ya incluye un SDK, consulte [Adaptar una implementación existente][28] antes de agregar la anotación.

1. Agregue la anotación de lenguaje a la plantilla de pod de su Deployment. Reemplace `<DEPLOYMENT_NAME>` y `<NAMESPACE>` con el nombre y el espacio de nombres de su Deployment, y `<LANGUAGE>` con `java`, `python`, `nodejs` o `dotnet`:

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type merge -p '{"spec":{"template":{"metadata":{"annotations":{"instrumentation.opentelemetry.io/inject-<LANGUAGE>":"opentelemetry-operator-system/opentelemetry-kube-stack"}}}}}'
   kubectl rollout status deployment/<DEPLOYMENT_NAME> -n <NAMESPACE> --timeout=5m
   ```

   El parche reinicia los pods con instrumentación: el SDK de DDOT en la ruta DDOT o el SDK de OpenTelemetry upstream en la ruta Upstream. El segundo comando espera a que finalice el reinicio. El SDK envía datos al `daemon` Collector, por lo que no necesita configurar un punto de conexión.

2. Envíe algunas solicitudes a su aplicación para que produzca trazas.

## 4. Verifique sus datos en Datadog {#4-verify-your-data-in-datadog}

Los datos aparecen en unos minutos. `<SERVICE_NAME>` es el nombre de su Deployment, a menos que establezca un nombre de servicio diferente. `<ENVIRONMENT>` es el valor que estableció en el paso 1.

| Verifique | Dónde buscar | Qué ve |
|---|---|---|
| Servicios | [Catálogo][9]: establezca el entorno en `<ENVIRONMENT>` y busque `<SERVICE_NAME>`. | La página de servicio, con solicitudes, errores y latencia. |
| Trazas | [Trace Explorer][10]: busque `service:<SERVICE_NAME> env:<ENVIRONMENT>`. | Trazas que puede abrir para ver sus spans. |
| Registros | [Log Explorer][15]: busque `service:<SERVICE_NAME> env:<ENVIRONMENT>`. | Los registros de su aplicación. |

## Solución de problemas {#troubleshooting}

### No hay datos en Datadog {#no-data-in-datadog}

Verifique que `DD_SITE` coincida con su sitio de Datadog y que su clave de API sea válida. Busque errores de exportación en los registros del `daemon` Collector:

```shell
kubectl logs -n opentelemetry-operator-system daemonset/opentelemetry-kube-stack-daemon-collector | grep -iE "403|401|forbidden|exporting failed"
```

Un `403` o `401` generalmente significa que la clave de API o el sitio son incorrectos.

### Su servicio no aparece {#your-service-doesnt-appear}

Verifique que la anotación nombre el lenguaje de su aplicación. Si es así, es probable que los pods se hayan iniciado antes de que OpenTelemetry Operator estuviera listo. Reinicie el Deployment para que sus pods se inicien con instrumentación:

```shell
kubectl rollout restart deployment <DEPLOYMENT_NAME> -n <NAMESPACE>
```

Para obtener más ayuda, consulte [Solución de problemas de OpenTelemetry][16].

## Cambie su configuración {#change-your-configuration}

El instalador instala el chart de Helm [OpenTelemetry Kube Stack][7] con sus propios archivos de valores. Para cambiar la configuración, coloque sus cambios en un archivo de valores. Luego, con las variables del paso 1 configuradas, ejecute el instalador nuevamente desde la carpeta que contiene su archivo:

```shell
DD_INSTALL_SOURCE=docs bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install)" install my-values.yaml
```

El instalador aplica su archivo sobre sus propios archivos de valores. Para saber qué puede configurar, consulte el [README del instalador][24].

## Próximos pasos {#next-steps}

- **Instrumente más servicios**: Agregue anotaciones a sus Deployments como en el [paso 3](#3-instrument-your-application). Para agregar spans y métricas personalizados, consulte [Instrumente sus aplicaciones][8].
- **Etiquete sus datos**: Aprenda cómo Datadog utiliza `service.name`, `deployment.environment.name` y `service.version` en [Etiquetado unificado de servicios][18].
- **Administre el Collector usted mismo (opcional)**: Para instalar y administrar el Collector con sus propios charts de Helm o la configuración del OpenTelemetry Operator en lugar del instalador, consulte [Instale el Collector DDOT en Kubernetes][19] o [Configure el OpenTelemetry Collector upstream][20].

## Desinstalar {#uninstall}

<div class="alert alert-warning">El script de desinstalación elimina los <code>opentelemetry-operator-system</code>, <code>cert-manager</code>, y <code>datadog</code> namespaces. También elimina las definiciones de recursos personalizados para cert-manager, el OpenTelemetry Operator y el Datadog Operator. Eso elimina todos los recursos coincidentes en el clúster, incluidos los recursos que crearon otras herramientas, como un Datadog Agent que instaló por separado.</div>

1. Elimine la anotación de su Deployment. Sus pods se reinician sin instrumentación:

   ```shell
   kubectl patch deployment <DEPLOYMENT_NAME> -n <NAMESPACE> --type json -p '[{"op":"remove","path":"/spec/template/metadata/annotations/instrumentation.opentelemetry.io~1inject-<LANGUAGE>"}]'
   ```

2. Ejecute el script de desinstalación y escriba `yes` cuando se lo solicite:

   ```shell
   bash -c "$(curl -fsSL https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/uninstall)"
   ```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: https://helm.sh/docs/intro/install/
[5]: /es/account_management/api-app-keys/#api-keys
[6]: /es/getting_started/site/
[7]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[8]: /es/opentelemetry/instrument/
[9]: https://app.datadoghq.com/software
[10]: https://app.datadoghq.com/apm/traces
[15]: https://app.datadoghq.com/logs
[16]: /es/opentelemetry/troubleshooting/
[17]: /es/opentelemetry/setup/
[18]: /es/opentelemetry/correlate/#prerequisite-unified-service-tagging
[19]: /es/opentelemetry/setup/ddot_collector/kubernetes/
[20]: /es/opentelemetry/setup/collector_exporter/?tab=kubernetes
[24]: https://github.com/DataDog/opentelemetry-examples/tree/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[25]: /es/opentelemetry/#choose-a-setup
[28]: https://github.com/DataDog/opentelemetry-examples/blob/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md