---
further_reading:
- link: profiler/enabling/full_host
  tag: Documentación
  text: Habilitación del Full-Host Profiler
private: true
title: Despliegue del Full-Host Profiler
---
{{< callout url="#" btn_hidden="true" header="Disponibilidad limitada" >}}
El Full-Host Profiler se encuentra en disponibilidad limitada. Pruébelo gratis durante 14 días, a partir de que el generador de perfiles envíe datos por primera vez. Para seguir utilizándolo después de que finalice la prueba, comuníquese con su equipo de cuenta de Datadog.
{{< /callout >}}

Antes de continuar, revise los [entornos compatibles][1] para el Full-Host Profiler.

Seleccione la pestaña que coincida con la forma en que se administra su clúster de Kubernetes. Si el Datadog Agent ya está instalado, incluso con el Collector del Agent, utilice una pestaña de Datadog Agent para que el Agent pueda enriquecer los perfiles con metadatos de infraestructura. De lo contrario, utilice una pestaña de OpenTelemetry.

{{< tabs >}}

{{% tab "Chart de Helm de Datadog" %}}

Utilice esta ruta cuando el Datadog Agent ya esté instalado con Helm, incluso con el Collector del Agent. Si su Agent es administrado por el Datadog Operator, utilice la pestaña **Datadog Operator** en su lugar.

El Full-Host Profiler se ejecuta como un sidecar en el Datadog Agent DaemonSet, y el Agent enriquece los perfiles con metadatos de infraestructura de Datadog.

**Requisito previo**: versión `3.240.2` o posterior del chart de Datadog Agent Helm. Consulte [Instale el Datadog Agent][1].

**Desplegar**:

1. Agregue la configuración del Full-Host Profiler al archivo `values.yaml` para su release de Datadog Agent Helm:

   ```yaml
   datadog:
     hostProfiler:
       enabled: true
       image: "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"
   agents:
     containers:
       hostProfiler:
         # Explicit zero requests avoid reserving CPU or memory on every node,
         # while limits cap runaway usage.
         resources:
           requests:
             cpu: "0"
             memory: "0"
           limits:
             cpu: "500m"
             memory: "1Gi"
   ```

   La imagen de vista previa está disponible en los registros de contenedores de Datadog. Si su clúster extrae imágenes de otro registro de Datadog, reemplace el prefijo `registry.datadoghq.com` con su prefijo de registro preferido. Consulte [Cómo cambiar el registro de contenedores][2].

2. Actualice su release existente de Datadog Agent Helm con los valores actualizados. Adapte este comando a su flujo de trabajo de Helm o GitOps e incluya los archivos de valores existentes que ya utiliza para el release:

   ```shell
   helm upgrade <RELEASE_NAME> datadog/datadog \
     --namespace <NAMESPACE> \
     --values values.yaml
   ```

El chart de Helm de Datadog configura automáticamente las capacidades requeridas y el perfil seccomp.

El Full-Host Profiler infiere la mayor parte de la configuración a partir de la configuración del Datadog Agent. Para anulaciones opcionales, consulte [Configuración para implementaciones del Datadog Agent](#configuration-for-datadog-agent-deployments).

Después de aplicar los valores actualizados, Helm implementa una nueva revisión del Agent DaemonSet con el sidecar del Full-Host Profiler. Espere a que se complete esa implementación antes de verificar los perfiles.

**SELinux**: El chart de Helm de Datadog configura el Full-Host Profiler con el tipo de SELinux `spc_t` de forma predeterminada. Si `spc_t` no está disponible en su entorno, establezca `agents.containers.hostProfiler.securityContext.seLinuxOptions.type` en un tipo equivalente compatible con su distribución y política de seguridad:

```yaml
agents:
  containers:
    hostProfiler:
      securityContext:
        seLinuxOptions:
          type: <SELINUX_TYPE>
```

El tipo de SELinux se aplica al Full-Host Profiler y a su contenedor de inicialización de configuración seccomp. El reemplazo debe proporcionar el acceso al servidor y a los procesos que requiere el Full-Host Profiler.

**AppArmor (opcional)**: AppArmor proporciona un endurecimiento adicional en distribuciones de Linux y clústeres de Kubernetes donde está disponible. El Full-Host Profiler no requiere AppArmor para ejecutarse.

Habilite AppArmor solo si sus nodos lo admiten y usted ya administra perfiles de AppArmor locales en los nodos, los cuales deben cargarse en cada nodo antes de que Kubernetes pueda aplicarlos a un pod.

Para habilitar el perfil proporcionado, cargue [`apparmor-profile`][3] en cada nodo y luego establezca:

```yaml
datadog:
  hostProfiler:
    apparmor: localhost/host-profiler
```

El perfil proporcionado limita lo que el contenedor del Full-Host Profiler puede ejecutar. Permite `objcopy`, que se utiliza para la extracción de símbolos de depuración.

[1]: /es/containers/kubernetes/installation
[2]: /es/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "Datadog Operator" %}}

Utilice esta ruta cuando el Datadog Agent ya esté instalado con el Datadog Operator, incluido el Collector del Agent. Si su Agent está instalado con Helm, utilice la pestaña **Chart de Helm de Datadog** en su lugar.

El Full-Host Profiler se ejecuta como un sidecar en el Datadog Agent DaemonSet, y el Agent enriquece los perfiles con metadatos de infraestructura de Datadog.

**Requisito previo**: Datadog Operator versión `1.25.0` o posterior. Consulte [Instale el Datadog Agent][1].

**Desplegar**:

Actualice su recurso personalizado `DatadogAgent` existente con las siguientes anotaciones y la anulación de contenedor `host-profiler`. Combine este fragmento en su recurso existente en lugar de reemplazar campos no relacionados:

```yaml
metadata:
  annotations:
    # Enable the Full-Host Profiler sidecar and set the preview image.
    agent.datadoghq.com/host-profiler-enabled: "true"
    experimental.agent.datadoghq.com/image-override-config: |
      {"host-profiler": {"name": "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"}}
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          # Required because the Datadog Operator doesn't configure the
          # Full-Host Profiler security context automatically.
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              # Drop default capabilities and add only the ones the Full-Host Profiler needs.
              drop: ["ALL"]
              add: ["BPF", "PERFMON", "SYS_PTRACE", "SYS_RESOURCE", "DAC_READ_SEARCH", "SYSLOG", "CHECKPOINT_RESTORE", "IPC_LOCK"]
            # Keep AppArmor unconfined so it doesn't block cross-process access.
            appArmorProfile:
              type: Unconfined
            # Use spc_t, or an equivalent type, so SELinux permits the required host and process access.
            seLinuxOptions:
              type: spc_t
          # Explicit zero requests avoid reserving CPU or memory on every node,
          # while limits cap runaway usage.
          resources:
            requests:
              cpu: "0"
              memory: "0"
            limits:
              cpu: "500m"
              memory: "1Gi"
```

La imagen de vista previa está disponible en los registros de contenedores de Datadog. Si su clúster extrae imágenes de otro registro de Datadog, reemplace el prefijo `registry.datadoghq.com` en la anulación de imagen con su prefijo de registro preferido. Consulte [Cómo cambiar el registro de contenedores][2].

Aplique el recurso personalizado `DatadogAgent` actualizado a través de su flujo de trabajo habitual.

El Full-Host Profiler infiere la mayor parte de la configuración a partir de la configuración del Datadog Agent. Para anulaciones opcionales, consulte [Configuración para implementaciones del Datadog Agent](#configuration-for-datadog-agent-deployments).

Después de aplicar el recurso personalizado actualizado, el Datadog Operator implementa una nueva revisión del Agent DaemonSet con el sidecar del Full-Host Profiler. Espere a que se complete esa implementación antes de verificar los perfiles.

**Seccomp (opcional)**: Seccomp proporciona un endurecimiento adicional al restringir las llamadas al sistema disponibles para el contenedor del Full-Host Profiler. No es necesario para que se ejecute en esta versión preliminar.

El Datadog Operator no instala ni configura el perfil seccomp del Full-Host Profiler.

Habilite seccomp solo si ya administra perfiles seccomp locales en los nodos o si desea agregar el endurecimiento adicional manualmente. El perfil está disponible en `/etc/dd-host-profiler/seccomp.json` dentro de la imagen del Full-Host Profiler y debe copiarse a `/var/lib/kubelet/seccomp/host-profiler.json` en cada nodo.

Luego, agregue `seccompProfile` a la misma anulación de contenedor `host-profiler` en su recurso personalizado `DatadogAgent`:

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          securityContext:
            seccompProfile:
              type: Localhost
              localhostProfile: host-profiler.json
```

**AppArmor (opcional)**: AppArmor proporciona un endurecimiento adicional en distribuciones de Linux y clústeres de Kubernetes donde está disponible. El Full-Host Profiler no requiere AppArmor para ejecutarse.

Habilite AppArmor solo si sus nodos lo admiten y usted ya administra perfiles de AppArmor locales en los nodos, los cuales deben cargarse en cada nodo antes de que Kubernetes pueda aplicarlos a un pod.

Para habilitar el perfil proporcionado, cargue [`apparmor-profile`][3] en cada nodo, luego agregue `appArmorProfileName` a la anulación de contenedor `host-profiler` en su recurso personalizado `DatadogAgent`:

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          appArmorProfileName: localhost/host-profiler
```

El perfil proporcionado limita lo que el contenedor del Full-Host Profiler puede ejecutar. Permite `objcopy`, que se utiliza para la extracción de símbolos de depuración.

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes
[2]: /es/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "Chart de Helm de OpenTelemetry" %}}

Utilice esta ruta cuando su clúster no ejecute el Datadog Agent y usted administre las implementaciones con Helm. Si el Datadog Agent ya está instalado, incluido el Collector del Agent, utilice una pestaña del Datadog Agent en su lugar.

El Full-Host Profiler se ejecuta de forma independiente y envía perfiles directamente a Datadog. Esta ruta implementa el OpenTelemetry Collector como un DaemonSet, que es el modo recomendado.

**Requisitos previos**:

- [Chart de Helm de OpenTelemetry Collector][1] versión `0.152.1` o posterior.
- Un namespace para el Full-Host Profiler. Puede reutilizar un namespace existente o crear uno dedicado.
- Una clave de API de Datadog disponible para el Collector como `DD_API_KEY`.

Los valores de ejemplo leen `DD_API_KEY` desde un Kubernetes Secret llamado `datadog-secret`, utilizando la clave `api-key`, en el mismo namespace que el lanzamiento de Helm. Si utiliza otro mecanismo de gestión de secretos, adapte los archivos de configuración en consecuencia.

**Nota**: No coloque la clave de API en texto plano directamente en los valores de Helm o en la configuración del Collector, ya que podrían almacenarse en el clúster.

**Adapte los archivos de valores de Helm**: antes de implementar, actualice los archivos de valores de Helm proporcionados para su entorno. Estos archivos se pasan al Helm chart de OpenTelemetry Collector con `--values`:

1. En [`collector-values.yaml`][2]:
   - Establezca `DD_SITE` si su sitio de Datadog no es `datadoghq.com`. Consulte [sitios de Datadog][3].
   - Adapte la referencia del secreto `DD_API_KEY` si no utiliza el Kubernetes Secret `datadog-secret` de ejemplo.
   - Para utilizar otro registro de contenedores de Datadog, reemplace el prefijo `registry.datadoghq.com` en la imagen del Full-Host Profiler con su prefijo de registro preferido. Consulte [Cambiar su registro de contenedores][4].
   - Revise la configuración restante de los pods, incluyendo las solicitudes y límites de recursos. Para conocer todos los valores admitidos, consulte los [valores del Helm chart de OpenTelemetry Collector][5].
   - Para etiquetar perfiles con el nombre del clúster de Kubernetes, consulte **Nombre del clúster de Kubernetes (opcional)** más adelante en esta pestaña
2. En [`collector-config-values.yaml`][6]:
   - Revise las canalizaciones del OpenTelemetry Collector y la configuración de exportación de Datadog.
   - Adáptelo como cualquier otra [configuración de OpenTelemetry Collector][7].
3. Elija un archivo de valores de política de red:
   - Si su clúster aplica Kubernetes NetworkPolicy, utilice [`network-policy-values.yaml`][8] de forma predeterminada.
   - Si su clúster utiliza Cilium y desea una aplicación de salida con alcance FQDN, utilice [`cilium-network-policy-values.yaml`][9] en su lugar.

Si su clúster no aplica recursos de NetworkPolicy, estos valores no restringen la salida. Utilice los controles de red compatibles de su clúster en su lugar.

**Nombre del clúster de Kubernetes (opcional)**: Para etiquetar perfiles con el nombre del clúster de Kubernetes, configure `presets.resourceDetection.enabled: true` en [`collector-values.yaml`][2] y habilite el detector que necesite:

- **Explícito**: Establezca `presets.resourceDetection.env.enabled: true`, y configure la variable de entorno `OTEL_RESOURCE_ATTRIBUTES` bajo `extraEnvs` en `k8s.cluster.name=<CLUSTER_NAME>`.
- **Automático**: Habilite el detector `eks`, `aks` o `gcp`. El ajuste preestablecido habilita `k8s.cluster.name` para estos detectores.

Los requisitos del detector de nube varían según el proveedor. Consulte la [documentación de detección de recursos de OpenTelemetry][10] para habilitar uno.

**Métricas de estado del Collector (opcional)**: Las métricas de estado del Collector no se envían a Datadog de forma predeterminada porque pueden generar cargos adicionales. Cada servidor emite estas métricas, lo que podría afectar la facturación de Infrastructure Monitoring, dependiendo de su plan y de si Datadog ya factura ese servidor. Consulte la [facturación de servidores][11] y los [detalles de uso][12].

Para enviarlas, establezca el nivel de métricas del Collector en `normal` en su configuración del Collector:

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**Desplegar**:

El siguiente ejemplo utiliza el archivo de valores de Kubernetes NetworkPolicy. Si su clúster utiliza Cilium, reemplace `network-policy-values.yaml` con `cilium-network-policy-values.yaml` antes de ejecutarlo.

```shell
helm upgrade --install <RELEASE_NAME> open-telemetry/opentelemetry-collector \
  --namespace <NAMESPACE> \
  --values collector-values.yaml \
  --values collector-config-values.yaml \
  --values network-policy-values.yaml
```

Los valores de Helm proporcionados configuran automáticamente las capacidades requeridas y el perfil seccomp. Un contenedor de inicialización instala el perfil seccomp en cada nodo, por lo que no se requiere una configuración manual de seccomp.

Después de aplicar los valores, Helm implementa un DaemonSet del Collector de OpenTelemetry con el Full-Host Profiler. Espere a que se complete esa implementación antes de verificar los perfiles.

**AppArmor (opcional)**: AppArmor proporciona un endurecimiento adicional en distribuciones de Linux y clústeres de Kubernetes donde está disponible. El Full-Host Profiler no requiere AppArmor para ejecutarse.

Habilite AppArmor solo si sus nodos lo admiten y usted ya administra perfiles de AppArmor locales en los nodos, los cuales deben cargarse en cada nodo antes de que Kubernetes pueda aplicarlos a un pod.

Para habilitar el perfil proporcionado, cargue [`apparmor-profile`][13] en cada nodo, luego actualice `securityContext` en [`collector-values.yaml`][2]:

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

El perfil proporcionado limita lo que el contenedor del Full-Host Profiler puede ejecutar. Permite `objcopy`, que se utiliza para la extracción de símbolos de depuración.

[1]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-values.yaml
[3]: /es/getting_started/site/
[4]: /es/containers/guide/changing_container_registry/
[5]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-config-values.yaml
[7]: https://opentelemetry.io/docs/collector/configuration/
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/network-policy-values.yaml
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/cilium-network-policy-values.yaml
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[11]: /es/account_management/billing/#hosts
[12]: /es/account_management/plan_and_usage/usage_details/
[13]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Operator" %}}

Utilice esta ruta cuando su clúster no ejecute el Datadog Agent y utilice OpenTelemetry Operator para administrar las implementaciones del Collector. Si el Datadog Agent ya está instalado, incluido el Collector del Agent, utilice una pestaña del Datadog Agent en su lugar.

El Full-Host Profiler se ejecuta de forma independiente y envía perfiles directamente a Datadog. Esta ruta utiliza la implementación recomendada de DaemonSet del Collector de OpenTelemetry.

**Requisitos previos**:

- [OpenTelemetry Operator][1] instalado.
- Un namespace para el Full-Host Profiler. Puede reutilizar un namespace existente o crear uno dedicado.
- Una clave de API de Datadog disponible para el Collector como `DD_API_KEY`.

Los manifiestos de ejemplo leen `DD_API_KEY` de un Kubernetes Secret llamado `datadog-secret`, usando la clave `api-key`, en el mismo namespace que el recurso personalizado `OpenTelemetryCollector`. Si utiliza otro mecanismo de gestión de secretos, adapte [`collector.yaml`][2] en consecuencia.

**Nota**: No coloque la clave de API sin procesar directamente en la configuración del Collector, ya que podría almacenarse en el clúster.

**Adapte los manifiestos**: Antes de implementar, actualice los manifiestos proporcionados para su entorno:

1. En [`rbac.yaml`][3]:
   - Si utiliza un namespace distinto de `host-profiler`, actualice el namespace del subject `ClusterRoleBinding`.
   - Si cambia el nombre de `OpenTelemetryCollector`, actualice el nombre de la cuenta de servicio en el sujeto `ClusterRoleBinding`.
2. En [`collector.yaml`][2]:
   - Establezca `metadata.namespace` en el namespace que haya elegido.
   - Establezca `DD_SITE` si su sitio de Datadog no es `datadoghq.com`. Consulte [Sitios de Datadog][4].
   - Adapte la referencia del secreto `DD_API_KEY` si no utiliza el Kubernetes Secret `datadog-secret` de ejemplo.
   - Para utilizar otro registro de contenedores de Datadog, reemplace el prefijo `registry.datadoghq.com` en la imagen del Full-Host Profiler con su prefijo de registro preferido. Consulte [Cambiar su registro de contenedores][5].
   - Revise las solicitudes y límites de recursos en `spec.resources`.
   - Revise la configuración del OpenTelemetry Collector en `spec.config`. Adáptela como cualquier otra [configuración de OpenTelemetry Collector][6].
   - Para etiquetar perfiles con el nombre del clúster de Kubernetes, consulte **Nombre del clúster de Kubernetes** (opcional) más adelante en esta pestaña.
3. Elija un manifiesto de política de red:
   - Si su clúster aplica NetworkPolicy de Kubernetes, utilice [`network-policy.yaml`][7] de forma predeterminada.
   - Si su clúster utiliza Cilium y desea aplicar restricciones al tráfico saliente según el FQDN, utilice [`cilium-network-policy.yaml`][8] en su lugar.
   - Si cambia el espacio de nombres o el nombre de `OpenTelemetryCollector`, actualice los metadatos de la política y los selectores de pod.

Si su clúster no aplica recursos NetworkPolicy, estos manifiestos no restringen la salida. Utilice en su lugar los controles de red que admite su clúster.

**Nombre del clúster de Kubernetes (opcional)**: Para etiquetar perfiles con el nombre del clúster de Kubernetes, elimine los marcadores de comentario de un detector y de su configuración en `resourcedetection` en [`collector.yaml`][2]:

- **Explícito**: Quite el comentario al detector `env` y quite el comentario a la variable de entorno `OTEL_RESOURCE_ATTRIBUTES` en `spec.env`, establecida en `k8s.cluster.name=<CLUSTER_NAME>`.
- **Automático**: Quite el comentario al detector `eks`, `aks` o `gcp` y a su bloque de configuración.

Los requisitos del detector de nube varían según el proveedor. Consulte la [documentación de detección de recursos de OpenTelemetry][9] para habilitar uno.

**Métricas de salud del Collector (opcional)**: Las métricas de salud del Collector no se envían a Datadog de forma predeterminada porque pueden generar cargos adicionales. Cada servidor emite estas métricas, lo que podría afectar la facturación de Infrastructure Monitoring, dependiendo de su plan y de si Datadog ya factura ese servidor. Consulte [facturación de servidores][10] y [detalles de uso][11].

Para enviarlas, establezca el nivel de métricas del Collector en `normal` en la configuración de su Collector:

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**Desplegar**:

Aplique los manifiestos adaptados a través de su flujo de trabajo habitual de Kubernetes:

```shell
kubectl apply -f rbac.yaml
kubectl apply -f collector.yaml
kubectl apply -f network-policy.yaml
```

Si su clúster utiliza Cilium, aplique [`cilium-network-policy.yaml`][8] en lugar de [`network-policy.yaml`][7].

Los manifiestos proporcionados configuran automáticamente las capacidades requeridas y el perfil seccomp. Un contenedor de inicialización instala el perfil seccomp en cada nodo, por lo que no se requiere una configuración manual de seccomp.

Después de aplicar los manifiestos, OpenTelemetry Operator reconcilia el recurso personalizado y despliega un DaemonSet de OpenTelemetry Collector con el Full-Host Profiler. Espere a que se complete ese despliegue antes de verificar los perfiles.

**AppArmor (opcional)**: AppArmor proporciona un refuerzo de seguridad adicional en las distribuciones de Linux y los clústeres de Kubernetes donde está disponible. El Full-Host Profiler no requiere AppArmor para ejecutarse.

Habilite AppArmor solo si sus nodos lo admiten y usted ya administra perfiles de AppArmor locales en los nodos, los cuales deben cargarse en cada nodo antes de que Kubernetes pueda aplicarlos a un pod.

Para habilitar el perfil proporcionado, cargue [`apparmor-profile`][12] en cada nodo, luego actualice `securityContext` en [`collector.yaml`][2]:

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

El perfil proporcionado limita lo que el contenedor del Full-Host Profiler puede ejecutar. Permite `objcopy`, que se utiliza para la extracción de símbolos de depuración.

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/collector.yaml
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/rbac.yaml
[4]: /es/getting_started/site/
[5]: /es/containers/guide/changing_container_registry/
[6]: https://opentelemetry.io/docs/collector/configuration/
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/network-policy.yaml
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/cilium-network-policy.yaml
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[10]: /es/account_management/billing/#hosts
[11]: /es/account_management/plan_and_usage/usage_details/
[12]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{< /tabs >}}

## Configuración para despliegues del Datadog Agent {#configuration-for-datadog-agent-deployments}

En las rutas del chart de Helm de Datadog y del Datadog Operator, el Full-Host Profiler se ejecuta como un sidecar en el Agent DaemonSet e infiere la mayor parte de su configuración del Agent.

### Configuración de ingesta de Datadog {#datadog-intake-configuration}

En despliegues agrupados, el Full-Host Profiler utiliza la configuración del Datadog Agent para determinar a dónde enviar los perfiles y los símbolos de depuración. En la mayoría de los casos, no necesita configurar el sitio de Datadog, la clave de API ni los puntos de conexión de ingesta de perfiles por separado para el Full-Host Profiler.

El Full-Host Profiler utiliza:

- `apm_config.profiling_dd_url`, cuando está configurado, como la URL de ingesta de perfiles preferida
- `site`, cuando `apm_config.profiling_dd_url` no está configurado
- `api_key` para el sitio principal de Datadog
- `apm_config.profiling_additional_endpoints`, cuando está configurado, para enviar perfiles a sitios adicionales de Datadog con sus respectivas claves de API

Si su Agent está configurado para enviar perfiles a varios puntos de conexión de Datadog, el Full-Host Profiler utiliza los destinos correspondientes para la exportación de perfiles y la carga de símbolos de depuración.

### Anulaciones opcionales {#optional-overrides}

La mayoría de los despliegues agrupados no necesitan estos ajustes. Úselos para exponer los datos de salud del Full-Host Profiler, recopilar diagnósticos o seguir las instrucciones del soporte técnico de Datadog. Establezca estos ajustes en la configuración del Datadog Agent para el chart de Helm de Datadog o para el Datadog Operator. Por ejemplo, para habilitar las métricas de salud:

**Chart de Helm de Datadog** (`values.yaml`):

```yaml
agents:
  containers:
    hostProfiler:
      env:
        - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
          value: "true"
```

**Datadog Operator** (recurso personalizado `DatadogAgent`):

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          env:
            - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
              value: "true"
```

#### Métricas de salud {#health-metrics}

| Nombre                                  | Valores | Predeterminado          | Descripción |
|:--------------------------------------|:-------|:-----------------|:------------|
| `hostprofiler.health_metrics.enabled` | bool   | `false`          | Envía métricas de salud internas del Full-Host Profiler a Datadog. Estas podrían contabilizarse como [métricas personalizadas][2]. Se envían solo cuando [`infrastructure_mode`][3] es `full` o `basic`. |
| `hostprofiler.health_metrics.target`  | string | `127.0.0.1:8889` | Dirección utilizada para el punto de conexión de métricas internas de Prometheus del Full-Host Profiler. Cambie esto solo si la dirección predeterminada entra en conflicto con otro servicio. |

#### Diagnósticos {#diagnostics}

| Nombre                                    | Valores                        | Predeterminado                         | Descripción |
|:----------------------------------------|:------------------------------|:--------------------------------|:------------|
| `hostprofiler.hpflare.port`             | int                           | `7778`                          | Puerto local utilizado para recopilar diagnósticos de flare del Full-Host Profiler. Cambie esto solo si el puerto predeterminado entra en conflicto con otro servicio. |
| `hostprofiler.debug.exporter.verbosity` | `basic`, `normal`, `detailed` | _(deshabilitado)_                    | Habilita el exportador de depuración de OpenTelemetry para la resolución de problemas. Consulte la [documentación de verbosidad del exportador de depuración][4]. Úselo temporalmente, ya que puede aumentar el volumen de registros. |
| `hostprofiler.debug.ebpf_logs`          | bool                          | `false`                         | Habilita el registro detallado del generador de perfiles eBPF. |
| `hostprofiler.log_file`                 | string                        | `${log_path}/host-profiler.log` | Ruta al archivo de registro del Full-Host Profiler. `${log_path}` se resuelve en el directorio de registros configurado del Agent. |

#### Configuración avanzada de exportación {#advanced-export-settings}

| Nombre                                   | Valores                   | Predeterminado   | Descripción |
|:---------------------------------------|:-------------------------|:----------|:------------|
| `hostprofiler.reporter_interval`       | duration                 | `60s`     | Intervalo entre informes de perfil. Debe ser de al menos `60s`; se rechazan los intervalos más cortos. |
| `hostprofiler.additional_http_headers` | map[string]string        | _(vacío)_ | Agrega encabezados personalizados a las solicitudes de exportación de perfiles, por ejemplo, cuando lo requiere un proxy o puerta de enlace de salida. |
| `hostprofiler.send_error_frames`       | bool                     | `false`   | Incluye en los perfiles marcos de error al desenrollar la pila para facilitar la resolución de problemas. |
| `hostprofiler.include_env_vars`        | cadena (separada por comas) | _(vacío)_ | Recopila variables de entorno adicionales de los procesos perfilados, además de la recopilación de metadatos predeterminada. Incluya solo las variables cuyos valores sean seguros para enviar con los perfiles. No incluya secretos. |
| `hostprofiler.filter_min_process_age`  | duración                 | `0s`      | Omite el perfilado de los procesos cuya antigüedad es menor que esta duración para filtrar los procesos de corta duración. `0s` deshabilita el filtro. |

#### Cargador de símbolos {#symbol-uploader}

| Nombre                                                       | Valores | Predeterminado | Descripción |
|:-----------------------------------------------------------|:-------|:--------|:------------|
| `hostprofiler.symbol_uploader.enabled`                     | bool   | `true`  | Sube los símbolos de depuración a Datadog utilizando los destinos de ingesta de perfilado y las claves de API del Agent. Deshabilitarlo puede dejar los frames nativos y de Go sin resolver. |
| `hostprofiler.symbol_uploader.report.interval`             | int    | `300`   | Intervalo, en segundos, en el que Full-Host Profiler registra los informes de carga de símbolos. Máximo: `86400` (24 horas). Los valores fuera del intervalo de `1` a `86400` vuelven al valor predeterminado. |
| `hostprofiler.symbol_uploader.report.max_paths_per_report` | int    | `100`   | Número máximo de rutas binarias conservadas por informe de carga de símbolos, por nivel de registro. Máximo: `100000`. Los valores fuera del intervalo de `1` a `100000` vuelven al valor predeterminado. |

#### Autoperfilado (solo para diagnósticos de Datadog Support) {#self-profiling-datadog-support-diagnostics-only}

Deje el autoperfilado deshabilitado a menos que Datadog Support le pida que lo habilite.

| Nombre                                | Valores | Predeterminado                     | Descripción                                                                                                        |
|:--------------------------------------|:-------|:-------------------------------|:-----------------------------------------------------------------------------------------------------------------------|
| `hostprofiler.ddprofiling.enabled`  | bool   | `false`                       | Habilita la generación de perfiles de Datadog para el propio proceso de Full-Host Profiler. Esto no controla la generación de perfiles de sus cargas de trabajo. |
| `hostprofiler.ddprofiling.period`   | int    | `60` segundos cuando está habilitado     | Intervalo de recopilación de autoperfilado. Se utiliza solo cuando `hostprofiler.ddprofiling.enabled` es `true`.                       |
| `hostprofiler.ddprofiling.port`     | int    | `7501`                        | Puerto local utilizado por el servidor HTTP de autoperfilado. Se utiliza solo cuando `hostprofiler.ddprofiling.enabled` es `true`. Cambie esto solo si el puerto predeterminado entra en conflicto con otro servicio. |

## Después de la implementación {#after-deployment}

Los perfiles aparecen en la página [Datadog Profiler][5] unos minutos después de la implementación. Si los perfiles no aparecen, comuníquese con [Datadog Support][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/profiler/enabling/full_host/#supported-environments
[2]: /es/metrics/custom_metrics/
[3]: /es/agent/configuration/infrastructure-modes/
[4]: https://pkg.go.dev/go.opentelemetry.io/collector/exporter/debugexporter#readme-verbosity-levels
[5]: https://app.datadoghq.com/profiling
[6]: /es/help/