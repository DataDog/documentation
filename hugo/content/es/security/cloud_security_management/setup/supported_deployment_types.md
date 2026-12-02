---
title: Tipos de implementación compatibles con Cloud Security
---
{{< partial name="security-platform/CSW-billing-note.html" >}}

La siguiente tabla resume las funciones de Cloud Security disponibles en relación con cada tipo de implementación.

| Tipo de implementación     | Agent requerido | Configuraciones incorrectas | Vulnerabilidades | Riesgos de identidad | Agentless Scanning |
|---------------------|----------------|-------------------|-----------------|----------------|--------------------|
| Cuenta de AWS         |                | {{< X >}}         | {{< X >}}       | {{< X >}}      | {{< X >}}          |
| Suscripción de Azure  |                | {{< X >}}         | {{< X >}}       | {{< X >}}      | {{< X >}}          |
| Proyecto de GCP         |                | {{< X >}}         | {{< X >}}       | {{< X >}}      | {{< X >}}          |
| Tenancy de OCI         |                | {{< X >}}         |                 |                |                    |
| Docker              | {{< X >}}      | {{< X >}}         | {{< X >}}       |                | {{< X >}}          |
| Kubernetes          | {{< X >}}      | {{< X >}}         | {{< X >}}       |                | {{< X >}}          |
| Linux               | {{< X >}}      | {{< X >}}         | {{< X >}}       |                | {{< X >}}          |
| Amazon ECS/EKS      | {{< X >}}      | {{< X >}}         | {{< X >}}       |                | {{< X >}}          |
| Windows             | {{< X >}}      |                   | {{< X >}}       |                | {{< X >}}          |
| AWS Fargate ECS/EKS | {{< X >}}      |                   | {{< X >}}       |                | {{< X >}}          |

Para conocer la versión mínima de Agent requerida en cada plataforma, consulte [Implementación de Cloud Security en el Agent][1].

Agentless Scanning está disponible en AWS, Azure y GCP. Para los tipos de implementación que requieren Agent, Agentless Scanning cubre los servidores y contenedores que se ejecutan en estos proveedores de nube, con o sin Docker o Kubernetes. Agentless Scanning no cubre la infraestructura local. Para obtener la lista completa de recursos compatibles, incluidas las cargas de trabajo sin servidor y los registros de contenedores, consulte [Compatibilidad de Agentless Scanning][2].

La siguiente tabla resume el contexto de la cobertura disponible para cada función de Cloud Security.
| Recursos monitoreados | Configuraciones incorrectas | Vulnerabilidades | Riesgos de identidad | Agentless scanning |
|---------------------|-------------------|-----------------|----------------|--------------------|
| Recursos/IAM de AWS   | {{< X >}}         | {{< X >}}       | {{< X >}}      | {{< X >}}          |
| Recursos/IAM de Azure | {{< X >}}         | {{< X >}}       | {{< X >}}      | {{< X >}}          |
| Recursos/IAM de GCP   | {{< X >}}         | {{< X >}}       | {{< X >}}      | {{< X >}}          |
| Recursos/IAM de OCI   | {{< X >}}         |                 |                |                    |
| Clúster de Kubernetes  | {{< X >}}         |                 |                |                    |
| Servidor de Docker         | {{< X >}}         | {{< X >}}       |                | {{< X >}}          |
| Servidor Linux          | {{< X >}}         | {{< X >}}       |                | {{< X >}}          |
| Servidor Windows |                   | {{< X >}}       |                | {{< X >}}          |
| Contenedor de Docker |                   | {{< X >}}       |                | {{< X >}}          |
| Imagen de contenedor |                   | {{< X >}}       |                | {{< X >}}          |

<div class="alert alert-info">
  <ul>
    <li>Cloud Security Misconfigurations también monitorea recursos comunes de sus cuentas en la nube que ejecutan Windows y AWS Fargate, como instancias EC2, RDS, S3 y ELB.</li>
    <li>Para los clústeres de Kubernetes, Cloud Security Vulnerabilities informa sobre las vulnerabilidades en los servidores y las imágenes de contenedor del clúster.</li>
  </ul>
</div>

[1]: /es/security/cloud_security_management/setup/agent/
[2]: /es/security/cloud_security_management/setup/agentless_scanning/compatibility/