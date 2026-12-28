---
description: Conecte los hallazgos de configuración incorrecta de Cloud Security con
  la infraestructura como código (IaC) que define el recurso afectado para que pueda
  solucionarlos en la fuente.
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: Documentación
  text: Configuraciones erróneas de Cloud Security
- link: /source_code/
  tag: Documentación
  text: Configure Source Code Integration
- link: /security/cloud_security_management/review_remediate/workflows/
  tag: Documentación
  text: Automatice la corrección con Workflow Automation
products:
- icon: cloud-security-management
  name: Configuraciones erróneas de Cloud Security
  url: /security/cloud_security_management/misconfigurations/
title: Ubicaciones del código
---
{{< product-availability >}}

## Descripción general {#overview}

Un hallazgo de configuración incorrecta de Cloud Security comienza desde un recurso en la nube activo, como un bucket de S3. La siguiente pregunta suele ser dónde está definido ese bucket en su base de código, para que pueda corregirlo en la fuente. La ubicación de código responde a eso conectando el hallazgo con la infraestructura como código (IaC) que creó el recurso, para que la corrección se mantenga en lugar de revertirse la próxima vez que se aplique su IaC.

La ubicación de código se aplica solo a los recursos definidos en IaC. Un recurso creado en tiempo de ejecución (a través de la CLI, la consola de la nube o un SDK) no tiene código al cual vincularse.

### Formatos de IaC compatibles {#supported-iac-formats}

- Terraform

### Qué muestra una ubicación de código {#what-a-code-location-shows}

Cuando Datadog resuelve una ubicación de código para un hallazgo, el panel lateral del hallazgo muestra el repositorio, el archivo y la línea que definen el recurso, un enlace a esas líneas en su proveedor de control de código fuente y los propietarios del código responsables del archivo.

{{< img src="security/csm/code_location_misconfiguration.png" alt="Panel lateral de un hallazgo de configuración incorrecta que muestra el repositorio, el archivo, la línea y los propietarios del código que definen el recurso" style="width:100%;" >}}

## Requisitos previos {#prerequisites}

Para ver las ubicaciones de código en sus hallazgos de configuración incorrecta, necesita:

- [Cloud Security Misconfigurations][1] habilitada para las cuentas de nube que desea escanear, de modo que se generen los hallazgos.
- [Source Code Integration][2] conectado a los repositorios que contienen su IaC. Datadog indexa los archivos de IaC compatibles en sus repositorios conectados para determinar dónde se define cada recurso.

Una vez configurados ambos, Datadog resuelve automáticamente las ubicaciones de código para los recursos compatibles. La cobertura aumenta a medida que conecta más repositorios que administran su infraestructura en la nube.

## Mejore la cobertura de la ubicación de código {#improve-code-location-coverage}

Datadog resuelve las ubicaciones de código de manera más confiable cuando puede leer el estado que mantiene su herramienta de IaC. Los estados asignan cada recurso en su cuenta de nube al bloque de código que lo declara, lo que le da a Datadog una coincidencia definitiva. Sin ese estado, Datadog infiere la coincidencia a partir de los nombres y atributos de los recursos, y resuelve las ubicaciones de código para menos hallazgos.

### Archivos de estado de Terraform {#terraform-state-files}

Si almacena estados de Terraform en Amazon S3, habilite [Agentless Scanning][9]. Agentless Scanning ya tiene el acceso de lectura necesario para localizar archivos de estado en sus buckets de S3, por lo que no se requiere configuración adicional. Datadog lee solo los campos necesarios para resolver las ubicaciones de código de cada archivo de estado.

## Ver la ubicación del código para un hallazgo {#view-the-code-location-for-a-finding}

1. Navegue a la página de [Hallazgos de configuraciones incorrectas][3].
2. Seleccione un hallazgo para abrir su panel lateral.
3. En la sección **Where (IAC)**, revise el repositorio, el archivo y la línea donde se define el recurso.
4. Haga clic en el archivo para abrir las líneas exactas en su proveedor de control de código fuente, o revise los responsables del código indicados para identificar al equipo responsable del archivo.

## Filtrar hallazgos por ubicación de código {#filter-findings-by-code-location}

Para enfocarse en los hallazgos que Datadog puede rastrear hasta el código fuente, busque `@code_location.filename:*` en la página de hallazgos de configuraciones incorrectas. Esto devuelve todas las configuraciones incorrectas para las que se ha identificado una ubicación en el código; en la práctica, muestra lo que puede corregir en el código.

Puede restringir aún más los resultados. Por ejemplo:

- `@code_location.filename:*.tf` devuelve hallazgos cuyas ubicaciones de código están en archivos de Terraform.
- `@code_location.filename:*network*` devuelve hallazgos definidos en sus módulos de red.

## Remediar en el código fuente {#remediate-in-source-code}

Después de localizar el código que define un recurso configurado incorrectamente, puede remediarlo de varias maneras:

- **Remediate with AI**: Haga clic en **Remediate with AI** en el hallazgo para encargar la corrección a [Bits Code][7] o copiar una instrucción de corrección en el agente de programación que ya utiliza. Consulte [Remediate with AI][8].
- **Asigne la corrección al equipo adecuado**: utilice los propietarios del código que se muestran en el hallazgo para asignar la corrección al equipo responsable del archivo, o [cree un ticket][4] en su herramienta de gestión de tickets.
- **Automatice la corrección**: utilice [Workflow Automation][5] para crear flujos de trabajo de corrección automatizados, con o sin aprobación humana.

Si una configuración incorrecta no se aplica a su entorno o es un riesgo aceptado, puede [silenciarla][6] en su lugar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/cloud_security_management/misconfigurations/
[2]: /es/source_code/
[3]: https://app.datadoghq.com/security/csm/misconfigurations-and-attack-paths
[4]: /es/security/ticketing_integrations/
[5]: /es/security/cloud_security_management/review_remediate/workflows/
[6]: /es/security/cloud_security_management/review_remediate/mute_issues/
[7]: /es/bits_ai/bits_code/
[8]: /es/security/cloud_security_management/review_remediate/remediate_with_ai/
[9]: /es/security/cloud_security_management/setup/agentless_scanning/