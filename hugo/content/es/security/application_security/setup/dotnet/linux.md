---
code_lang: linux
code_lang_weight: 30
further_reading:
- link: /security/application_security/how-it-works/
  tag: Documentación
  text: Cómo funciona App and API Protection
- link: /security/default_rules/?category=cat-application-security
  tag: Documentación
  text: Reglas de protección de aplicaciones y API listas para usar
- link: /security/application_security/troubleshooting
  tag: Documentación
  text: Solución de problemas de protección de aplicaciones y API
title: Configure App and API Protection para .NET en Linux
type: multi-code-lang
---
{{% aap/aap_and_api_protection_dotnet_setup_options platform="linux" %}}
{{% aap/aap_and_api_protection_dotnet_overview %}}

## Requisitos previos {#prerequisites}

- Sistema operativo Linux
- aplicación .NET
- Privilegios de root o sudo
- Systemd (para la gestión de servicios)
- Su clave de API de Datadog
- Datadog .NET SDK (consulte los requisitos de versión [aquí][1])

## 1. Instale el Datadog Agent {#1-installing-the-datadog-agent}

Instale el Datadog Agent siguiendo las [instrucciones de configuración para hosts Linux][2].

## 2. Habilite la supervisión de App and API Protection {#2-enabling-app-and-api-protection-monitoring}

{{% aap/aap_and_api_protection_dotnet_navigation_menu %}}
{{% appsec-remote-config-activation %}}

### Habilite manualmente la supervisión de App and API Protection {#manually-enabling-app-and-api-protection-monitoring}

**Consulte el [paquete de Datadog .NET Tracer][3]** para conocer la versión más reciente disponible para descargar.

{{< tabs >}}
{{% tab "Plataformas AMD 64" %}}

**Descargue e instale** el *paquete de Datadog .NET Tracer* más reciente que sea compatible con su sistema operativo y arquitectura.

<div class="alert alert-danger">
  <strong>Nota sobre la versión:</strong> reemplace <strong>&#60;TRACER_VERSION&#62;</strong> con la versión de tres componentes más reciente de la biblioteca (p. ej., 3.21.0)
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

Ejecute el siguiente comando para instalar el paquete y crear el directorio de registros del tracer de .NET `/var/log/datadog/dotnet` con los permisos adecuados:

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz && /opt/datadog/createLogPath.sh
```
{{% /tab %}}
{{% tab "Plataformas ARM 64" %}}

**Descargue e instale** el *paquete de Datadog .NET Tracer* más reciente que sea compatible con su sistema operativo y arquitectura.

<div class="alert alert-danger">
  <strong>Nota sobre la versión:</strong> reemplace <strong>&#60;TRACER_VERSION&#62;</strong> con la versión de tres componentes más reciente de la biblioteca (p. ej., 3.21.0)
</div>

```bash
wget -O datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz 'https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>'
```

Ejecute el siguiente comando para instalar el paquete y crear el directorio de registros del tracer de .NET `/var/log/datadog/dotnet` con los permisos adecuados:

```bash
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.arm64.tar.gz && /opt/datadog/createLogPath.sh
```

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger">
  Si tiene problemas al instalar el SDK, consulte la <a href="/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/?tab=linux">guía de instalación del Tracer</a>
  <em>Nota sobre la versión:</em> reemplace <em>&lt;TRACER_VERSION&gt;</em> con la versión de tres componentes más reciente de la biblioteca (p. ej., 3.21.0)
</div>


{{% collapse-content title="APM Tracing habilitado" level="h4" %}}
Establezca las variables de entorno requeridas e inicie su aplicación .NET:

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
```
{{% /collapse-content %}}

{{% collapse-content title="APM Tracing deshabilitado" level="h4" %}}
Para deshabilitar el rastreo de APM mientras mantiene habilitada App and API Protection, debe establecer la variable de rastreo de APM en false.

```bash
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog
export DD_SERVICE=<MY_SERVICE>
export DD_ENV=<MY_ENV>
export DD_APPSEC_ENABLED=true
export DD_APM_TRACING_ENABLED=false
```

{{% /collapse-content %}}

## 3. Ejecute su aplicación {#3-run-your-application}

Inicie su aplicación .NET con la configuración anterior.

{{% aap/aap_and_api_protection_verify_setup %}}

## Solución de problemas {#troubleshooting}

Si encuentra problemas al configurar App and API Protection para su aplicación .NET, consulte la [guía de solución de problemas de App and API Protection para .NET][4].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/application_security/setup/compatibility/dotnet
[2]: /es/agent/?tab=Linux
[3]: https://github.com/DataDog/dd-trace-dotnet/releases
[4]: /es/security/application_security/setup/dotnet/troubleshooting