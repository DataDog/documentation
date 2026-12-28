---
algolia:
  tags:
  - ebpf
  - ebpf profiler
  - full-host profiler
  - full host profiler
  - host profiler
  - opentelemetry ebpf profiler
  - otel profiler
  - otel ebpf
aliases:
- /es/profiler/enabling/ebpf/
- /es/profiler/ebpf/
description: Habilite el Datadog Full-Host Profiler, basado en el OpenTelemetry (OTel)
  eBPF Profiler, para recopilar perfiles de CPU en todos los procesos de los nodos
  de Kubernetes.
further_reading:
- link: getting_started/profiler
  tag: Documentación
  text: Primeros pasos con Continuous Profiler
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: Blog
  text: Avance hacia OpenTelemetry a su propio ritmo con Datadog OpenTelemetry (DDOT)
title: Habilitación del Full-Host Profiler
---
{{< callout url="#" btn_hidden="true" header="Disponibilidad limitada" >}}
Full-Host Profiler tiene disponibilidad limitada. Pruébelo gratis durante 14 días, a partir de la primera vez que el profiler envíe datos. Para seguir utilizándolo después de que finalice la prueba, comuníquese con su equipo de cuenta de Datadog.
{{< /callout >}}

El Full-Host Profiler recopila perfiles de CPU en todos los procesos de un nodo de Kubernetes sin modificar ni reiniciar sus aplicaciones. Se ejecuta como un DaemonSet y está basado en el [OpenTelemetry eBPF Profiler][1].

## Casos de uso {#use-cases}

Utilice el Full-Host Profiler para:

- **Obtenga visibilidad de CPU en toda la flota**: Perfile cada proceso en un clúster sin instrumentar cada servicio.
- **Perfile cargas de trabajo nativas y de terceros**: Perfile servicios en C, C++ y Rust, además de componentes de terceros o de código abierto como proxies y bases de datos.
- **Depure a través de los límites del tiempo de ejecución**: Siga el uso de CPU desde Python, Java o Node.js hasta las bibliotecas nativas y el kernel.
- **Utilice la generación de perfiles basada en OpenTelemetry**: Exporte perfiles a través de OTLP junto con el Datadog Agent o de forma independiente con OpenTelemetry Helm u Operator.

## Entornos compatibles {#supported-environments}

| Requisito | Compatible |
|---|---|
| Sistema operativo | Linux |
| Kernel | 5.10 o posterior |
| Arquitectura de CPU | `amd64` o `arm64` |
| Carga de trabajo de Kubernetes | DaemonSet a nivel de servidor con `hostPID: true` (Kubernetes autogestionado, EKS en EC2, GKE Standard, grupos de nodos de VM de AKS) |
| Versión de Kubernetes | 1.30 o posterior para ejemplos independientes de OpenTelemetry |

**No compatible**: instalaciones directas en servidores o VM, Docker sin Kubernetes, entornos de ejecución serverless y modos de Kubernetes sin DaemonSets a nivel de servidor (como EKS en Fargate, GKE Autopilot y nodos virtuales de AKS).

### Lenguajes y entornos de ejecución compatibles {#supported-languages-and-runtimes}

El Full-Host Profiler perfila binarios compilados y entornos de ejecución gestionados o interpretados sin cambios en el código ni opciones del compilador:

- **Compilados y nativos**: C, C++, Rust, Go y Zig, además del kernel de Linux y bibliotecas del sistema (consulte [Símbolos de depuración](#debug-symbols)).
- **Gestionados e interpretados**: JVM (HotSpot), Python, Ruby, PHP, Node.js (V8), .NET, Perl y Erlang.

## Despliegue {#deployment}

Elija la ruta de implementación que coincida con su clúster de Kubernetes:

{{< tabs >}}
{{< tab "Datadog Agent" >}}

<p>Utilice esta ruta si su clúster ya ejecuta el Datadog Agent (incluso con el Collector del Agent). El Full-Host Profiler se ejecuta como un sidecar en el Agent DaemonSet para que el Agent enriquezca los perfiles con metadatos de infraestructura.</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/helm.md" tag="GitHub" >}}Guía del Helm chart de Datadog{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/bundled/operator.md" tag="GitHub" >}}Guía del Datadog Operator{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< tab "OpenTelemetry" >}}

<p>Utilice esta ruta para implementar con herramientas de OpenTelemetry, sin necesidad del Datadog Agent. El Full-Host Profiler se ejecuta como su propio DaemonSet de OpenTelemetry Collector y puede ejecutarse junto con otras distribuciones de Collector. Los ejemplos requieren Kubernetes 1.30 o posterior.</p>

{{< whatsnext desc=" " >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/helm.md" tag="GitHub" >}}Guía del Helm chart de OpenTelemetry{{< /nextlink >}}
{{< nextlink href="https://github.com/DataDog/datadog-agent/blob/821030c6b54100dc7aa7692eee95019866a22f33/cmd/host-profiler/deploy/standalone/operator.md" tag="GitHub" >}}Guía del OpenTelemetry Operator{{< /nextlink >}}
{{< /whatsnext >}}

{{< /tab >}}
{{< /tabs >}}

### Uso de recursos {#resource-usage}

En las pruebas de Datadog en clústeres de Kubernetes densos, el Full-Host Profiler promedia alrededor de 15m de CPU y 350 MB de memoria por nodo (el uso real depende de la densidad del nodo, la rotación de procesos y el procesamiento de símbolos de depuración). Los ejemplos de implementación establecen límites de contenedor predeterminados de `500m` de CPU y `1Gi` de memoria; consulte [¿Qué sobrecarga debo esperar?][2] para obtener orientación sobre el ajuste.

## Después de implementar {#after-deploying}

Los perfiles aparecen en la página [Datadog Profiler][3] en unos minutos. Para comenzar a investigar el rendimiento con Continuous Profiler, consulte [Getting Started with Profiler][4].

### Nomenclatura de servicios {#service-naming}

<div class="alert alert-info">Establezca <b>OTEL_SERVICE_NAME</b> o <b>DD_SERVICE</b> en cada carga de trabajo que desee identificar por separado. Si ambos están configurados, Datadog utiliza <b>DD_SERVICE</b>.</div>

Si no establece un nombre de servicio, el profiler recurre al nombre del binario. Para lenguajes interpretados, este es el nombre del intérprete (como `java` o `python`), por lo que se agrupan varios servicios que usan el mismo entorno de ejecución.

También puede establecer `DD_ENV` y `DD_VERSION`, o `deployment.environment.name` y `service.version` en `OTEL_RESOURCE_ATTRIBUTES`, para filtrar perfiles por entorno y versión. Para obtener detalles completos sobre la precedencia, consulte [¿Cómo asigna nombres a los servicios el Full-Host Profiler?][5].

### Símbolos de depuración {#debug-symbols}

Para lenguajes compilados como C, C++, Rust y Go, se requieren símbolos de depuración para que los nombres de las funciones aparezcan en los perfiles.

El Full-Host Profiler carga los símbolos de depuración en Datadog cuando están disponibles localmente. Si se eliminaron los símbolos de sus binarios de producción, consulte [Carga de símbolos de depuración][6].

## Security {#security}

Para perfilar cada proceso en un nodo, el Full-Host Profiler necesita visibilidad de los procesos a nivel del servidor, pero no se ejecuta como un contenedor privilegiado. Las guías de implementación limitan su acceso con:

- **Privilegios mínimos**: Se ejecuta con `hostPID: true`, elimina las capacidades predeterminadas de Linux y agrega solo lo necesario para la perfilación con eBPF (sin `CAP_SYS_ADMIN`).
- **Contenedor reforzado**: Utiliza un sistema de archivos raíz de solo lectura, aplica un perfil seccomp de denegación predeterminada y se ejecuta como un usuario no root en los ejemplos de implementación.
- **AppArmor opcional**: Proporciona un perfil para restringir la ejecución de binarios.

Para obtener la lista completa de capacidades de Linux, notas sobre SELinux y políticas de red, consulte [¿Qué privilegios de seguridad requiere el Full-Host Profiler?][7].

## Relación con OpenTelemetry {#relationship-to-opentelemetry}

El Full-Host Profiler es una distribución de OpenTelemetry Collector basada en el [OpenTelemetry eBPF Profiler][1] que exporta perfiles a través del Protocolo de OpenTelemetry (OTLP).

La señal OTLP Profiles está en fase [alfa][8], y tanto la señal como el eBPF Profiler upstream siguen en desarrollo activo, por lo que las versiones upstream pueden introducir cambios que rompan la compatibilidad o afecten el rendimiento. Datadog contribuye activamente al desarrollo upstream de la señal OTLP Profiles, OpenTelemetry eBPF Profiler y las especificaciones de intercambio de contexto de [procesos][9] e [hilos][10] que sientan las bases para la correlación de trazas con perfiles.

Basándose en estos componentes upstream, la distribución de Datadog cuenta con soporte de Datadog para su uso en producción y añade:

- **Valores predeterminados probados a escala**: Configuración probada para verificar la sobrecarga y la estabilidad en miles de servidores.
- **Carga automática de símbolos de depuración**: Carga símbolos de depuración locales para binarios de C, C++, Go y Rust sin necesidad de un paso de CI independiente (consulte [Símbolos de depuración](#debug-symbols)).
- **Configuración de contenedor reforzado**: Compatibilidad con usuarios no root, un perfil seccomp y un perfil opcional de AppArmor (consulte [Security](#security)).

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-ebpf-profiler
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-overhead-should-i-expect
[3]: https://app.datadoghq.com/profiling
[4]: /es/getting_started/profiler/
[5]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#how-does-the-host-profiler-name-services
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#do-i-need-debug-symbols
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/faq.md#what-security-privileges-does-the-host-profiler-require
[8]: https://opentelemetry.io/blog/2026/profiles-alpha/
[9]: https://github.com/open-telemetry/opentelemetry-specification/pull/4719
[10]: https://github.com/open-telemetry/opentelemetry-specification/pull/4947