---
description: Utilice OpenTelemetry Operator y un recurso de instrumentación para inyectar
  SDK de DDOT o SDK de OpenTelemetry upstream en cargas de trabajo de Kubernetes anotadas,
  sin cambiar sus aplicaciones ni sus imágenes.
further_reading:
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: Sitio externo
  text: Instrumentación automática de OpenTelemetry Operator
- link: /opentelemetry/instrument/manually_managed_sdks/
  tag: Documentación
  text: SDK administrados manualmente
- link: /opentelemetry/instrument/configuration/
  tag: Documentación
  text: Soporte de variables de entorno de OpenTelemetry
title: Inyección automática con OpenTelemetry Operator
---
## Descripción general {#overview}

En Kubernetes, [OpenTelemetry Operator][1] instrumenta sus aplicaciones sin cambios en su código ni en sus imágenes. Usted anota sus cargas de trabajo y OpenTelemetry Operator inyecta el SDK de OpenTelemetry cuando se inician sus pods. Usted gestiona la configuración en un solo lugar: un recurso personalizado `Instrumentation`, un tipo de recurso de Kubernetes que define OpenTelemetry Operator.

El recurso `Instrumentation` también establece qué SDK de OpenTelemetry inyecta OpenTelemetry Operator: un SDK de DDOT o un SDK de OpenTelemetry upstream. Ambos siguen las convenciones semánticas de OpenTelemetry, envían su telemetría a través de OTLP y utilizan la configuración estándar de OpenTelemetry:

- **SDK de DDOT** (vista previa, recomendados): Establezca las imágenes de los SDK de DDOT y las variables de entorno que los activan. Los SDK de DDOT añaden capacidades específicas de Datadog como Live Debugger, Dynamic Instrumentation, Database Monitoring a nivel de consulta SQL, Data Streams Monitoring y Continuous Profiler.
- **SDK de OpenTelemetry upstream**: Mantenga las imágenes predeterminadas del proyecto OpenTelemetry.

Para cada carga de trabajo, OpenTelemetry Operator inyecta uno de los siguientes:

- **El SDK de OpenTelemetry y su configuración**: Utilice la anotación `instrumentation.opentelemetry.io/inject-<language>` para aplicaciones Java, .NET, Node.js y Python.
- **Solo la configuración del SDK de OpenTelemetry**: Utilice la anotación `instrumentation.opentelemetry.io/inject-sdk` para cargas de trabajo que ya incluyen su SDK de OpenTelemetry. Esto cubre aplicaciones con un [SDK de OpenTelemetry administrado manualmente][15] y aplicaciones creadas con su SDK de OpenTelemetry en tiempo de compilación, como las aplicaciones Go (consulte la [página de Go][2]). Estas cargas de trabajo obtienen solo la configuración común del recurso `Instrumentation`, como `spec.env` y `spec.exporter`.

{{< tabs >}}
{{% tab "DDOT" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.png" alt="OpenTelemetry Operator inyecta el SDK de DDOT, la versión de Datadog de los SDK de OpenTelemetry, o solo su configuración, en sus aplicaciones. El SDK de DDOT envía trazas, métricas y registros a través de OTLP al DDOT Collector, que los envía a Datadog y, opcionalmente, a otros backends de OTLP. Un Datadog Agent para los complementos, que no recopila telemetría central de OpenTelemetry, actúa como proxy de Remote Configuration para los SDK de DDOT y envía los datos de los complementos a Datadog." style="width:100%;" >}}

OpenTelemetry Operator solo configura las cargas de trabajo. Los SDK de DDOT envían sus trazas, métricas y registros a través de OTLP al OpenTelemetry Collector. Para usar los complementos, Datadog recomienda que también se conecten a un [Datadog Agent para los complementos](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), el cual actúa como proxy de Remote Configuration y transporta los datos de los complementos.

{{% /tab %}}
{{% tab "OpenTelemetry upstream" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.png" alt="OpenTelemetry Operator inyecta el SDK de OpenTelemetry upstream, o solo su configuración, en sus aplicaciones. El SDK de OpenTelemetry upstream envía trazas, métricas y registros a través de OTLP al OpenTelemetry Collector upstream, el cual los envía a Datadog y, opcionalmente, a otros backends de OTLP." style="width:100%;" >}}

OpenTelemetry Operator solo configura las cargas de trabajo. Los SDK de OpenTelemetry upstream envían sus trazas, métricas y registros a través de OTLP al OpenTelemetry Collector.

{{% /tab %}}
{{< /tabs >}}

## Requisitos previos {#prerequisites}

- Un clúster de Kubernetes y `kubectl` acceso a él con permisos para instalar componentes en todo el clúster.
- [Helm][20].
- Una [clave de API de Datadog][21].
- Su [sitio de Datadog][23]: {{< region-param key="dd_site" code="true" >}}.

## Instale los componentes {#install-the-components}

Instale OpenTelemetry Operator y los OpenTelemetry Collectors de una de estas tres maneras. Con los SDK de DDOT, Datadog también recomienda un Datadog Agent para sus complementos. Si algunos de estos componentes ya están instalados en su clúster, Datadog recomienda que el agente de codificación los adapte. Para adaptarlos usted mismo, consulte [Con su propio OpenTelemetry Operator](#with-your-own-opentelemetry-operator).

### Con un agente de codificación (recomendado) {#with-a-coding-agent-recommended}

<span id="install-or-adapt-with-your-coding-agent-recommended"></span>
<span id="install-or-adapt-with-a-coding-agent"></span>
<span id="adapt-an-existing-setup"></span>
<span id="adapt-to-ddot-with-a-coding-agent"></span>

Utilice un agente de codificación, como Claude Code, Codex o Cursor, con la skill `dd-apm`.

<div class="alert alert-info">El <code>dd-apm</code> La skill configura solo componentes DDOT, como los SDK de DDOT y el DDOT Collector. Para una configuración upstream, utilice el <a href="#install-with-the-opentelemetry-kube-stack-installer">instalador de OpenTelemetry Kube Stack</a> con los componentes upstream.</div>

{{< skill-callout
    title="Configure OpenTelemetry con un agente de codificación"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Apunte `kubectl` al clúster de destino. Comience con un clúster que no sea de producción. Luego, inicie su agente de codificación desde la raíz del repositorio que contiene las aplicaciones y su configuración de implementación, y proporciónele este prompt:

{{< skill-callout
    title="Escriba un prompt para su agente de codificación"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Configure Datadog APM con OpenTelemetry en mi clúster de Kubernetes para las aplicaciones en este repositorio
{{< /skill-callout >}}

El mismo prompt funciona para una configuración nueva y para una migración. La skill inspecciona primero el repositorio y el clúster, y le pide que apruebe cada cambio.

Sus aplicaciones pueden no tener instrumentación, tener SDK de OpenTelemetry, SDK de Datadog o una combinación. La skill mantiene la instrumentación de OpenTelemetry que ya está implementada. Consulte también [Migrar instrumentación existente][19].

- **En un clúster sin configuración de OpenTelemetry**: La skill ejecuta el [instalador de OpenTelemetry Kube Stack](#install-with-the-opentelemetry-kube-stack-installer), que instala los SDK de OpenTelemetry a través de OpenTelemetry Operator y los OpenTelemetry Collectors.
- **En un clúster con una configuración existente**: La skill adapta los OpenTelemetry Collectors, el recurso `Instrumentation` y la configuración del SDK de OpenTelemetry.

Luego, la skill verifica la configuración y soluciona los fallos.

### Con el instalador de OpenTelemetry Kube Stack {#with-the-opentelemetry-kube-stack-installer}

<span id="install-with-the-opentelemetry-kube-stack-installer"></span>
<span id="install-with-the-opentelemetry-kube-stack-installer-recommended"></span>

Para instalar los componentes usted mismo, utilice el instalador de OpenTelemetry Kube Stack de Datadog, el cual está construido sobre el [chart de Helm de OpenTelemetry Kube Stack][16]. El instalador es compatible con DDOT y los componentes upstream. Una instalación configura dos cosas:

- **Instrumentación automática de sus cargas de trabajo**: El instalador despliega OpenTelemetry Operator con un recurso `Instrumentation` y un `daemon` OpenTelemetry Collector. Este DaemonSet recibe la telemetría de los pods y la enriquece con sus metadatos de Kubernetes y del servidor.
- **Monitoreo de Kubernetes**: Los OpenTelemetry Collectors también monitorean su clúster. El `daemon` OpenTelemetry Collector recopila las métricas del servidor y del kubelet y los registros de contenedor de cada nodo. Un `cluster` OpenTelemetry Collector recopila las métricas a nivel de clúster y los eventos de Kubernetes.

El instalador también instala cert-manager si su clúster no lo tiene. Para DDOT, también instala un Datadog Agent para los complementos del SDK de DDOT de forma predeterminada. Datadog recomienda este Datadog Agent para los complementos, pero es opcional. Sin él (`DD_AGENT_ENABLED=false`), los SDK de DDOT siguen enviando sus trazas, métricas y registros al OpenTelemetry Collector. La instalación upstream no instala un Datadog Agent.

Para usar el instalador:

1. Instale los componentes de una de estas maneras:
   - Siga los pasos 1 y 2 del [inicio rápido de Kubernetes][25].
   - [Instale OpenTelemetry en Kubernetes][24] desde la interfaz de usuario de Datadog, lo cual genera los comandos para su clúster.
2. [Anote sus cargas de trabajo](#annotate-your-workloads).

Para conocer las opciones del instalador, los pasos de verificación y la desinstalación, consulte el [README del instalador][6].

### Con su propio OpenTelemetry Operator {#with-your-own-opentelemetry-operator}

<span id="set-up-the-opentelemetry-operator-yourself"></span>

<span id="create-the-instrumentation-resource"></span>

Para usar un OpenTelemetry Operator y OpenTelemetry Collectors ya instalados en su clúster, o para instalarlos sin el instalador de OpenTelemetry Kube Stack:

1. Siga los pasos de [Use su propio OpenTelemetry Operator][22]. Esa página cubre el DaemonSet de OpenTelemetry Collector, el Datadog Agent para los complementos del SDK de DDOT y el recurso `Instrumentation`.
2. [Anote sus cargas de trabajo](#annotate-your-workloads).

## Anote sus cargas de trabajo {#annotate-your-workloads}

Agregue lo siguiente a la plantilla de pod de cada carga de trabajo. Son los mismos para ambos tipos de SDK de OpenTelemetry:

- La anotación de inyección para el lenguaje de la aplicación.
- Anotaciones para los atributos de recursos del servicio.
- Una etiqueta que excluye la carga de trabajo de la inyección de Datadog Admission Controller.

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject the OpenTelemetry SDK: inject-java, inject-dotnet, inject-nodejs, or inject-python.
        # The value is the <namespace>/<name> of the Instrumentation resource: here, the installer's one
        instrumentation.opentelemetry.io/inject-java: opentelemetry-operator-system/opentelemetry-kube-stack
        # Service name and log source, as OpenTelemetry resource attributes.
        # The service version comes from the container image tag.
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: java
      labels:
        # Prevent double instrumentation: the Datadog Admission Controller (Datadog Operator, Single Step
        # Instrumentation) doesn't inject a Datadog SDK into this pod. It must be a label, with the value in quotes.
        admission.datadoghq.com/enabled: "false"
```

El valor de la anotación de inyección es el recurso `Instrumentation` que aplica OpenTelemetry Operator, como `<namespace>/<name>`. El instalador de OpenTelemetry Kube Stack crea `opentelemetry-kube-stack` en el espacio de nombres `opentelemetry-operator-system`. Si crea su propio recurso `Instrumentation`, utilice su espacio de nombres y nombre. También puede usar `"true"` cuando sea el único recurso `Instrumentation` en el espacio de nombres de la carga de trabajo.

Establezca el atributo de recurso `datadog.log.source` en `java`, `csharp`, `nodejs` o `python`. Activa la [canalización de integración de registros][8] de Datadog que analiza los registros.

Datadog recomienda derivar los atributos de recurso del servicio de las [convenciones de atributos de recurso de Kubernetes][17] de OpenTelemetry. OpenTelemetry Operator sigue estas convenciones cuando inyecta el SDK:

- **`service.name`**: Establézcalo mediante la anotación `resource.opentelemetry.io/service.name`. Sin la anotación, el valor proviene de la etiqueta `app.kubernetes.io/instance` o `app.kubernetes.io/name`, o bien del nombre de la carga de trabajo, como el nombre del Deployment.
- **`service.version`**: Utilice la etiqueta de imagen del contenedor, con una nueva etiqueta para cada versión de la aplicación. OpenTelemetry Operator y el procesador `k8s_attributes` de OpenTelemetry Collector derivan `service.version` de la etiqueta. Cada imagen nueva es una versión nueva, sin necesidad de actualizar la anotación.
- **`service.namespace`** y **`service.instance.id`**: Permita que provengan del espacio de nombres de Kubernetes, y de los nombres del espacio de nombres, pod y contenedor.

OpenTelemetry Operator inyecta el SDK cuando los pods se reinician, por ejemplo, después de `kubectl rollout restart deployment/my-app -n my-namespace`.

Para las cargas de trabajo que ya incluyen su SDK de OpenTelemetry, utilice la anotación `instrumentation.opentelemetry.io/inject-sdk` en lugar de `inject-<language>`, con el mismo valor. Esto incluye aplicaciones de Go y aplicaciones con un SDK de OpenTelemetry administrado manualmente. OpenTelemetry Operator inyecta entonces solo la configuración del recurso `Instrumentation`, como variables de entorno:

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject only the OpenTelemetry SDK configuration: the application already includes its OpenTelemetry SDK
        instrumentation.opentelemetry.io/inject-sdk: opentelemetry-operator-system/opentelemetry-kube-stack
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: go
      labels:
        # Prevent double instrumentation by the Datadog Admission Controller
        admission.datadoghq.com/enabled: "false"
```

Con `inject-sdk`, solo se aplica la lista compartida `env`, no las secciones de lenguaje. En el [ejemplo de DDOT `Instrumentation`](/opentelemetry/instrument/automatic_injection/manual_setup/#create-the-instrumentation-resource), las cargas de trabajo de Go obtienen `DD_LOGS_OTEL_ENABLED=true`. Para una aplicación de .NET, Node.js o Python con un SDK de DDOT administrado manualmente, establezca `DD_LOGS_OTEL_ENABLED=false` en el `env` del contenedor, lo cual tiene prioridad.

## Habilite las capacidades específicas de Datadog {#enable-datadog-specific-capabilities}

Active las capacidades específicas de Datadog de los SDK de DDOT con variables de entorno. Estas incluyen Continuous Profiler, Database Monitoring a nivel de consulta SQL, Data Streams Monitoring, Live Debugger y Dynamic Instrumentation. Establezca las variables en uno de estos lugares:

- **Para cada carga de trabajo**: la lista `env` del recurso `Instrumentation`.
- **Para una carga de trabajo**: la `env` de sus contenedores, la cual tiene prioridad.

Por ejemplo:

```yaml
    # Continuous Profiler
    - name: DD_PROFILING_ENABLED
      value: "true"
    # SQL query-level Database Monitoring: service passes the service name to the database,
    # full also passes the trace context, disabled turns propagation off
    - name: DD_DBM_PROPAGATION_MODE
      value: service
    # Data Streams Monitoring
    - name: DD_DATA_STREAMS_ENABLED
      value: "true"
```

Consulte [Compatibilidad de funciones][9] para conocer las capacidades, sus versiones mínimas y sus requisitos.

## Verifique {#verify}

1. Verifique que los pods tengan el contenedor de inicialización y las variables de entorno del SDK de OpenTelemetry, por ejemplo con `kubectl describe pod <POD_NAME> -n my-namespace`.
2. Verifique la configuración efectiva del SDK. Con los SDK de DDOT, utilice los [registros de inicio][10].
3. Genere tráfico. Luego, encuentre las trazas del servicio en [Trace Explorer][11], sus métricas en [Metrics Explorer][12] y sus registros en [Log Explorer][13].

Para telemetría faltante y otros problemas, consulte [Solucionar problemas de instrumentación de aplicaciones][14].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[2]: /es/opentelemetry/instrument/manually_managed_sdks/go/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[8]: /es/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /es/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[10]: /es/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /es/tracing/trace_explorer/
[12]: /es/metrics/explorer/
[13]: /es/logs/explorer/
[14]: /es/opentelemetry/instrument/troubleshooting/
[15]: /es/opentelemetry/instrument/manually_managed_sdks/
[16]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[17]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[19]: /es/opentelemetry/instrument/migrate/
[20]: https://helm.sh/docs/intro/install/
[21]: https://app.datadoghq.com/organization-settings/api-keys
[22]: /es/opentelemetry/instrument/automatic_injection/manual_setup/
[23]: /es/getting_started/site/
[25]: /es/opentelemetry/getting_started/kubernetes/
[24]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes&telemetry_source=collector