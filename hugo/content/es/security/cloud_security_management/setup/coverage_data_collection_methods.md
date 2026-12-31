---
aliases:
- /es/security/cloud_security_management/setup/supported_deployment_types/
title: Cobertura de Cloud Security y métodos de recopilación de datos
---
{{< partial name="security-platform/CSW-billing-note.html" >}}

Cloud Security le ayuda a encontrar y solucionar problemas de seguridad en producción y antes de la implementación. Elija uno o más métodos de recopilación de datos y, a continuación, utilice las tablas de cobertura para comparar lo que admite cada capacidad.

## Métodos de recopilación de datos {#data-collection-methods}

### Agentless {#agentless}

- [Conecte una cuenta de nube][1] para habilitar Misconfigurations e Identity Risks.
- [Habilite Agentless Scanning][2] para encontrar vulnerabilidades en entornos de producción compatibles.

### Unified Datadog Agent {#unified-datadog-agent}

- [Implemente el Unified Datadog Agent][3] para recopilar contexto de seguridad de servidores, Docker y entornos de Kubernetes.

### Integraciones de registro, repositorio y CI/CD {#registry-repository-and-cicd-integrations}

- Analice imágenes de contenedor en un [registro][4] o una [canalización de CI/CD][5].
- Conecte [repositorios][6] para comprobaciones de IaC, ubicaciones de código y corrección.

## Cobertura de producción por capacidad {#production-coverage-by-capability}

| Entorno   | Misconfigurations                         | Identity Risks     | Vulnerabilidades                         |
|---------------|-------------------------------------------|--------------------|-----------------------------------------|
| Cuenta de nube | Comprobaciones de recursos en la nube                     | Integraciones en la nube | No aplicable                          |
| Servidores         | Pruebas de referencia del Agent para servidores compatibles  | No aplicable     | Servidores e imágenes de servidores compatibles         |
| Docker        | Pruebas de referencia del Agent en servidores Docker          | No aplicable     | Imágenes de contenedor                        |
| Kubernetes    | Pruebas de referencia del Agent y comprobaciones de recursos en la nube | No aplicable    | Servidores del clúster e imágenes de contenedor      |
| Serverless    | Comprobaciones de recursos en la nube                     | No aplicable     | Funciones e imágenes de contenedor compatibles |

- Las comprobaciones de recursos en la nube utilizan integraciones en la nube. Misconfigurations está disponible para AWS, Azure, Google Cloud y OCI. Las pruebas de referencia de servidores requieren el Agent; consulte las [guías de configuración del Agent][3] para conocer los requisitos de la plataforma.
- Identity Risks utiliza integraciones en la nube y está disponible para AWS, Azure y Google Cloud.
- La cobertura de vulnerabilidades varía según el entorno y el método de recopilación. Agentless Scanning cubre los activos compatibles de AWS, Azure y Google Cloud; utilice el Agent para los servidores locales compatibles. Consulte [Compatibilidad con Cloud Security Vulnerabilities][10] y [Compatibilidad con Agentless Scanning][11].

## Encuentre y solucione problemas antes de la producción {#find-and-fix-issues-before-production}

| Donde trabaja     | Lo que admite Datadog                                                                                                           | Producto principal y documentación                                          |
|--------------------|---------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------|
| Registro de contenedores | Escanee imágenes en reposo en Amazon ECR y Google Artifact Registry. Otros registros compatibles requieren una imagen en ejecución o en caché.                                                                        | [Registros de imágenes de contenedor para Agentless Scanning][4]                         |
| Canalización de CI/CD     | Escanee imágenes de contenedor antes de la implementación y vincule los hallazgos al Dockerfile y al commit que los introdujo.                    | [Escaneo de imágenes de contenedor en CI/CD][5]                                     |
| Repositorio         | Ejecute comprobaciones de IaC antes de la fusión y asigne los hallazgos de Cloud Security al repositorio, archivo, línea y propietario del código de IaC para su corrección. | [Code Security][8], [integración de código fuente][6] y [corrección de IaC][9] |

Puede combinar estos métodos: escanee antes de la implementación y utilice implementaciones de Agentless o del Agent para encontrar problemas en producción.

## Compatibilidad detallada {#detailed-compatibility}

Para obtener detalles sobre el proveedor, el sistema operativo, el registro, la plataforma y la implementación, consulte las siguientes páginas:

{{< whatsnext desc="Para obtener instrucciones de configuración y detalles de compatibilidad:" >}}
   {{< nextlink href="/security/cloud_security_management/setup/cloud_integrations/" >}}Integraciones en la nube{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agentless_scanning/compatibility/" >}}Compatibilidad con Agentless Scanning{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/agent/" >}}Implemente Cloud Security en el Unified Datadog Agent{{< /nextlink >}}
   {{< nextlink href="/security/cloud_security_management/setup/ci_cd/" >}}Escaneo de imágenes de contenedor en CI/CD{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /es/security/cloud_security_management/setup/cloud_integrations/
[2]: /es/security/cloud_security_management/setup/agentless_scanning/enable/
[3]: /es/security/cloud_security_management/setup/agent/
[4]: /es/security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[5]: /es/security/cloud_security_management/setup/ci_cd/
[6]: /es/security/cloud_security_management/code_locations/
[8]: /es/security/code_security/
[9]: /es/security/cloud_security_management/setup/iac_remediation/
[10]: /es/security/cloud_security_management/vulnerabilities/hosts_containers_compatibility/
[11]: /es/security/cloud_security_management/setup/agentless_scanning/compatibility/