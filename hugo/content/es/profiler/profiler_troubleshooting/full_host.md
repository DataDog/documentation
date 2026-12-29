---
further_reading:
- link: profiler/enabling/full_host
  tag: Documentación
  text: Habilitación de Full-Host Profiler
- link: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
  tag: Código fuente
  text: Instrucciones de implementación de Full-Host Profiler
private: true
title: Solución de problemas de Full-Host Profiler
---
Utilice esta página para diagnosticar problemas comunes de Full-Host Profiler, como pods que no inician, perfiles que no aparecen en Datadog y nombres de funciones que faltan. Los pasos cubren las rutas de implementación de Datadog Agent y de OpenTelemetry.

## Encuentre los registros de Full-Host Profiler {#find-the-full-host-profiler-logs}

Confirme que los pods con Full-Host Profiler se estén ejecutando en los nodos esperados:

```shell
kubectl get pods -n <NAMESPACE> -o wide
```

Si utiliza una ruta de implementación de Datadog Agent, Full-Host Profiler se ejecuta como un contenedor sidecar en el Agent DaemonSet. Si utiliza una ruta de implementación de OpenTelemetry, se ejecuta en su propio DaemonSet de OpenTelemetry Collector.

Revise los registros de la ruta de implementación que utilizó.

Para las rutas de implementación de Datadog Agent, utilice el contenedor sidecar de Full-Host Profiler:

```shell
kubectl logs -n <NAMESPACE> <DATADOG_AGENT_POD_NAME> -c host-profiler
```

Para las rutas de implementación de OpenTelemetry, el pod tiene un solo contenedor:

```shell
kubectl logs -n <NAMESPACE> <POD_NAME>
```

Busque errores de clave de API, errores de punto de conexión, errores de red, errores de permisos o fallas en la validación de la configuración del Collector.

## El pod no inicia {#pod-does-not-start}

Inspeccione los eventos del pod:

```shell
kubectl describe pod -n <NAMESPACE> <POD_NAME>
```

Causas comunes:

- **Errores de extracción de imagen**: Verifique que la etiqueta de imagen de vista previa en sus valores o manifiestos sea correcta y que el clúster pueda extraer desde `registry.datadoghq.com`.
- **Falta el secreto de la clave de API**: Para las rutas de implementación de OpenTelemetry de ejemplo, asegúrese de que el secreto `datadog-secret` exista en el mismo espacio de nombres que Full-Host Profiler y contenga la clave `api-key`. Para verificar que la clave exista sin mostrar su valor:

  ```shell
  kubectl get secret -n <NAMESPACE> datadog-secret \
    -o jsonpath='{.data.api-key}' | wc -c
  ```

  Un valor mayor que `0` significa que la clave codificada está presente.

- **Política de seguridad del clúster**: La generación de perfiles eBPF de todo el servidor requiere acceso a nivel del servidor, incluidos `hostPID: true`, los montajes del kernel del servidor y las capacidades de Linux relacionadas con eBPF. Si su clúster utiliza Pod Security Admission, OPA Gatekeeper, Kyverno u otro controlador de admisión, asegúrese de que permita la configuración de la ruta de despliegue que está utilizando. El Full-Host Profiler no se ejecuta como un contenedor privilegiado.
- **Errores de perfil de SELinux**: Los ejemplos de despliegue utilizan el tipo de SELinux `spc_t`. Si ese tipo no está disponible en su entorno, reemplácelo con un tipo equivalente compatible con su distribución y política de seguridad. Consulte las [instrucciones de despliegue del Full-Host Profiler][1] para la configuración `seLinuxOptions` de su ruta de despliegue. El reemplazo debe permitir el acceso al servidor y a los procesos que requiere el Full-Host Profiler.
- **Errores de perfil de Seccomp o AppArmor**: En las rutas de despliegue de OpenTelemetry, un contenedor de inicialización instala el perfil de seccomp automáticamente. Si el pod está atascado en la inicialización, inspeccione los registros del contenedor de inicialización. En la ruta de vista previa del Datadog Operator, seccomp es opcional y debe aprovisionarse manualmente si lo habilita. AppArmor es opcional; si lo habilita, asegúrese de que el perfil esté cargado en cada nodo donde pueda ejecutarse el Full-Host Profiler.
- **Entorno no compatible**: Esta vista previa requiere nodos de Kubernetes que admitan DaemonSets a nivel de servidor. Los entornos Serverless, de nodos virtuales y de nodos restringidos no son compatibles. Consulte [Entornos compatibles][2].

## Los perfiles no aparecen en Datadog {#profiles-do-not-appear-in-datadog}

Los perfiles suelen aparecer en la página [Datadog Profiler][3] unos minutos después de que se complete el despliegue.

Si no aparecen perfiles:

1. Confirme que los pods del Full-Host Profiler se estén ejecutando en los nodos que espera.
2. Revise los registros del Full-Host Profiler en busca de errores de exportación o configuración.
3. Verifique que `DD_SITE` coincida con su sitio de Datadog. Por ejemplo, use `datadoghq.com`, `datadoghq.eu` u otro [sitio de Datadog][4] compatible.
4. Verifique que la clave de API de Datadog esté disponible para el Full-Host Profiler. Las rutas de despliegue de OpenTelemetry la leen desde el secreto configurado. Las rutas de despliegue del Datadog Agent utilizan la configuración del Agent de forma predeterminada.
5. Asegúrese de que el clúster permita el tráfico saliente hacia `https://otlp.<DD_SITE>`. Si habilitó NetworkPolicy o CiliumNetworkPolicy, confirme que permite el tráfico saliente de OTLP hacia Datadog.
6. En la interfaz de usuario del Datadog Profiler, verifique los filtros seleccionados de rango de tiempo, entorno, servicio y servidor.

## Los perfiles faltan o están agrupados bajo el servicio incorrecto {#profiles-are-missing-or-grouped-under-the-wrong-service}

Si los perfiles aparecen para algunas cargas de trabajo pero no para un proceso específico:

- Asegúrese de que la carga de trabajo se ejecute en un nodo donde el DaemonSet del Full-Host Profiler esté programado.
- Asegúrese de que el proceso se ejecute el tiempo suficiente para ser muestreado y exportado. Es posible que los procesos de corta duración no aparezcan de inmediato.
- Establezca `OTEL_SERVICE_NAME` o `DD_SERVICE` en la carga de trabajo para que los perfiles aparezcan bajo el servicio esperado. Si no se establece ninguna variable de entorno, el Full-Host Profiler infiere el nombre del servicio a partir del nombre del binario, como `java` o `python` para cargas de trabajo interpretadas.
- Establezca `DD_ENV` y `DD_VERSION` para un filtrado más completo en la interfaz de usuario del Datadog Profiler.

## Faltan nombres de funciones o son difíciles de leer {#function-names-are-missing-or-hard-to-read}

Para lenguajes compilados como C, C++, Rust y Go, se requieren símbolos de depuración para obtener nombres de funciones legibles.

El Full-Host Profiler carga los símbolos de depuración a Datadog cuando están disponibles localmente. Si se han eliminado los símbolos de depuración de sus binarios de producción, cargue por separado los símbolos desde sus artefactos de compilación. Consulte [Símbolos de depuración][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
[2]: /es/profiler/enabling/full_host/#supported-environments
[3]: https://app.datadoghq.com/profiling
[4]: /es/getting_started/site/
[5]: /es/profiler/enabling/full_host/#debug-symbols