---
aliases:
- /es/security_platform/cloud_workload_security/getting_started
- /es/security/cloud_workload_security/getting_started
- /es/security/cloud_workload_security/setup
- /es/security/threats/setup
- /es/security_platform/cspm/getting_started
- /es/security/cspm/getting_started
- /es/security/cspm/setup
- /es/security/misconfigurations/setup
- /es/security/vulnerabilities/setup
- /es/security/infrastructure_vulnerabilities/setup/
- /es/security/cloud_security_management/setup/csm_enterprise
- /es/security/cloud_security_management/setup/csm_cloud_workload_security
- /es/security/cloud_security_management/setup/csm_pro
further_reading:
- link: /security/cloud_security_management/setup/coverage_data_collection_methods
  tag: Documentación
  text: Cobertura de Cloud Security y métodos de recopilación de datos
- link: /security/guide/aws_fargate_config_guide
  tag: Documentación
  text: Guía de configuración de AWS Fargate para Datadog Security
- link: /security/cloud_security_management/guide/agent_variables/
  tag: Guía
  text: Variables del Cloud Security Agent
title: Configuración de Cloud Security
---
## Descripción general {#overview}

Los siguientes recursos contienen información sobre cómo comenzar con Cloud Security:

- [Elegir un método de cobertura y recopilación](#choose-a-coverage-and-collection-method)
- [Habilitar Agentless Scanning](#enable-agentless-scanning) para detectar vulnerabilidades en recursos compatibles sin un Agent en cada recurso
- [Implementar el Unified Datadog Agent](#deploy-the-agent-for-deeper-context) para obtener contexto del servidor y del tiempo de ejecución
- [Implementar mediante integraciones en la nube](#deploy-using-cloud-integrations) para la evaluación de identidad y configuración en la nube
- [Escanear imágenes de contenedor en CI/CD](#container-image-scanning-in-cicd) antes de la implementación
- [Habilitar AWS CloudTrail Logs](#aws-cloudtrail-logs) para obtener contexto adicional de Identity Risks
- [Deshabilitar Cloud Security](#disable-cloud-security)
- [Lecturas adicionales](#further-reading)

## Elegir un método de cobertura y recopilación {#choose-a-coverage-and-collection-method}

Cloud Security utiliza tres métodos de recopilación de datos. Puede utilizar más de uno:

- **Unified Datadog Agent** recopila contexto del servidor y del tiempo de ejecución. Esto incluye implementaciones de Host Agent, Cluster Agent y Agent sin servidor.
- **Agentless** incluye integraciones en la nube para evaluar la configuración y la identidad en la nube, y Agentless Scanning para detectar vulnerabilidades en recursos compatibles de AWS, Azure y GCP.
- **Integraciones de registro, repositorio y CI/CD** escanean imágenes de contenedor en registros o canalizaciones de CI/CD admitidos y conectan los hallazgos con el código fuente.

Para comparar la cobertura por capacidad y método de recopilación de datos, consulte [Cobertura de Cloud Security y métodos de recopilación de datos][10].

## Habilitar Agentless Scanning {#enable-agentless-scanning}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">El escaneo Agentless no está disponible en el sitio seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Para la detección de vulnerabilidades en recursos compatibles de AWS, Azure y GCP, comience por [habilitar Agentless Scanning][1]. No requiere el Datadog Agent en cada recurso escaneado, pero la cobertura depende del proveedor, el tipo de recurso y la plataforma. No es un reemplazo para las integraciones en la nube, el escaneo de imágenes en CI/CD o la detección de amenazas en tiempo de ejecución con Workload Protection.

Puede ejecutar escáneres Agentless en su propia cuenta de nube (alojados por usted) o dejar que Datadog los ejecute por usted (alojados por Datadog, en vista previa para AWS). Para comparar las opciones, consulte [Elegir dónde se ejecutan los escáneres][11]. Para obtener más información sobre Agentless Scanning, consulte [Cloud Security Agentless Scanning][2].

## Implementar el Agent para obtener un contexto más detallado {#deploy-the-agent-for-deeper-context}

Implemente el Unified Datadog Agent en servidores y cargas de trabajo críticos cuando necesite un contexto de seguridad más profundo, actualizaciones de vulnerabilidades en tiempo real, evaluaciones comparativas de servidores o detección de amenazas en tiempo de ejecución. La siguiente tabla compara la cobertura de las integraciones en la nube, Agentless Scanning y las implementaciones del Agent. Para obtener más información, consulte [Configuración de Cloud Security en el Agent][3].

<table>
  <thead>
    <tr>
      <th>Característica</th>
      <th>Agentless</th>
      <th>Agentless &#43; implementación basada en el Agent</th>
      <th>Implementación basada en el Agent</th>
    </tr>
  </thead>
  <tr>
    <td><strong><a href="/security/cloud_security_management/identity_risks">Cloud Security Identity Risks</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td></td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/misconfigurations">Cloud Security Misconfigurations</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;"><a href="/security/default_rules/?search=host+benchmarks">Evaluaciones comparativas de servidores</a></td>
    <td></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/vulnerabilities">Cloud Security Vulnerabilities</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">Priorización de vulnerabilidades</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />Con contexto de tiempo de ejecución</td>
    <td>{{< X >}}<br />Con contexto de tiempo de ejecución</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">Frecuencia de actualización de vulnerabilidades</td>
    <td>12 horas</td>
    <td>Tiempo real</td>
    <td>Tiempo real</td>
  </tr>
  <tr>
    <td><strong><a href="/security/security_inbox">Security Inbox</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />Con información más precisa</td>
    <td>{{< X >}}<br />Con información más precisa</td>
  </tr>
</table>

## Habilitar funciones adicionales {#enable-additional-features}

### Escaneo de imágenes de contenedor en CI/CD {#container-image-scanning-in-cicd}

Escanee imágenes de contenedor en busca de vulnerabilidades durante sus canalizaciones de CI/CD, antes de implementar imágenes en producción. La CLI de Datadog Security se ejecuta directamente en sus trabajos de CI, brindándole control sobre cuándo y cómo se ejecutan los escaneos. Para obtener más información, consulte [Escaneo de imágenes de contenedor en CI/CD][9].

### AWS CloudTrail Logs {#aws-cloudtrail-logs}

Maximice los beneficios de [Cloud Security Identity Risks][6] con AWS CloudTrail Logs. Obtenga información más detallada sobre el uso de recursos en la nube, identificando usuarios y roles con brechas significativas entre los permisos aprovisionados y los utilizados. Para obtener más información, consulte [Configuración de AWS CloudTrail Logs para Cloud Security][4].

### Implementar mediante integraciones en la nube {#deploy-using-cloud-integrations}

Monitoree su cobertura de seguridad de cumplimiento y proteja su infraestructura en la nube contra ataques basados en IAM habilitando el escaneo de recursos de AWS, Azure, Google Cloud y OCI. Para obtener más información, consulte [Implementación de Cloud Security mediante Cloud Integrations][7].

## Deshabilitar Cloud Security {#disable-cloud-security}

Para obtener información sobre cómo deshabilitar Cloud Security, consulte lo siguiente:

- [Deshabilitar Cloud Security Vulnerabilities][8]

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/cloud_security_management/setup/agentless_scanning/enable
[2]: /es/security/cloud_security_management/setup/agentless_scanning
[3]: /es/security/cloud_security_management/setup/agent
[4]: /es/security/cloud_security_management/setup/cloudtrail_logs
[6]: /es/security/cloud_security_management/identity_risks
[7]: /es/security/cloud_security_management/setup/cloud_integrations
[8]: /es/security/cloud_security_management/troubleshooting/vulnerabilities/#disable-cloud-security-vulnerabilities
[9]: /es/security/cloud_security_management/setup/ci_cd
[10]: /es/security/cloud_security_management/setup/coverage_data_collection_methods/
[11]: /es/security/cloud_security_management/setup/agentless_scanning/#choose-where-scanners-run