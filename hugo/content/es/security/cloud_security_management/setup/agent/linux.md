---
aliases:
- /es/security/cloud_security_management/setup/csm_cloud_workload_security/agent/linux
- /es/security/cloud_security_management/setup/csm_pro/agent/linux/
- /es/security/cloud_security_management/setup/csm_enterprise/agent/linux/
code_lang: linux
code_lang_weight: 80
title: Configuración de Cloud Security en Linux
type: multi-code-lang
---
Utilice las siguientes instrucciones para habilitar Misconfigurations y Cloud Security Vulnerabilities.

{{< partial name="security-platform/CSW-billing-note.html" >}}


## Requisitos previos {#prerequisites}

- Datadog Agent versión `7.46` o superior.

## Instalación {#installation}

Para una implementación basada en paquetes, [instale el paquete de Datadog][6] con su administrador de paquetes y, a continuación, actualice los archivos indicados abajo.

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true

# Vulnerabilities are evaluated and scanned against your containers and hosts every hour.
sbom:
  enabled: true
  # Set to true to enable container image vulnerability scanning
  container_image:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Set to true to enable host vulnerability scanning
  host:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Enables runtime package prioritization (Agent 7.79+)
  # See Runtime Package Prioritization section below.
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

**Nota**: `enrichment.usage.enabled: true` requiere Datadog Agent **7.79.0 o posterior**. Consulte la sección [Runtime Package Prioritization](#runtime-package-prioritization) para conocer los requisitos.

Si `/etc/datadog-agent/security-agent.yaml` no existe, créelo a partir del archivo de ejemplo incluido con el Agent y otorgue acceso de lectura al grupo `dd-agent`:

```shell
sudo cp /etc/datadog-agent/security-agent.yaml.example /etc/datadog-agent/security-agent.yaml
sudo chmod 640 /etc/datadog-agent/security-agent.yaml
sudo chgrp dd-agent /etc/datadog-agent/security-agent.yaml
```

Luego, habilite Misconfigurations en `security-agent.yaml`:

{{< code-block lang="bash" filename="/etc/datadog-agent/security-agent.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true
{{< /code-block >}}

**Nota**: El analizador `languages` requiere Datadog Agent **7.70 o posterior**. Cuando está habilitado, detecta vulnerabilidades en bibliotecas de aplicaciones gestionadas por administradores de paquetes como npm, pip, Maven/Gradle, NuGet, Go modules, Cargo y Bundler, además de paquetes del SO. Cuando se omite el campo `analyzers`, solo se escanean los paquetes del SO para las imágenes de contenedor. Consulte [Administradores de paquetes de bibliotecas de aplicaciones compatibles](#supported-application-library-package-managers) para obtener la lista completa.

### Administradores de paquetes de bibliotecas de aplicaciones compatibles {#supported-application-library-package-managers}

{{% csm-language-package-managers %}}

## Runtime Package Prioritization {#runtime-package-prioritization}

{{% csm-runtime-package-prioritization %}}

Agregue el bloque `enrichment` a la sección `sbom` de su archivo `datadog.yaml`:

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
sbom:
  enabled: true
  container_image:
    enabled: true
  # Enables runtime package prioritization (Agent 7.79+)
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

Reinicie el Agent después de aplicar los cambios.

Para verificar la configuración, filtre los hallazgos de vulnerabilidades por [señales de tiempo de ejecución][9].

**Notas**:

- También puede utilizar el siguiente [script de instalación del Agent][5] para habilitar automáticamente Misconfigurations:

  ```shell
  DD_COMPLIANCE_CONFIG_ENABLED=true DD_API_KEY=<DATADOG_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
  ```

- El script de instalación del Agent no habilita las pruebas de referencia del servidor ni Cloud Security Vulnerabilities. Si utiliza el script, actualice manualmente el archivo `datadog.yaml` para habilitar `host_benchmarks` para Misconfigurations, y `sbom` y `container_image` para Cloud Security Vulnerabilities.

[5]: /es/getting_started/agent/#installation
[6]: /es/agent/?tab=Linux
[9]: /es/security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/#filter-findings-by-runtime-signals