---
aliases:
- /es/security/cloud_security_management/setup/agent_variables
title: Variables del Cloud Security Agent
---
El Datadog Agent tiene varias variables de entorno que se pueden habilitar para Cloud Security. Este artículo describe el propósito de cada variable de entorno.

<table>
    <tr>
        <th>Variable</th>
        <th>Descripción</th>
    </tr>
    <tr>
        <td><code>DD_COMPLIANCE_CONFIG_ENABLED</code></td>
        <td>Habilita el módulo de cumplimiento del Security Agent, utilizado por Misconfigurations.</td>
    </tr>
    <tr>
        <td><code>DD_COMPLIANCE_CONFIG_HOST_BENCHMARKS_ENABLED</code></td>
        <td>Habilita los benchmarks de servidores de Misconfigurations. Habilitado de forma predeterminada. Requiere el módulo de cumplimiento del Security Agent (<code>DD_COMPLIANCE_CONFIG_ENABLED</code>).</td>
    </tr>
    <tr>
        <td><code>DD_RUNTIME_SECURITY_CONFIG_ENABLED</code></td>
        <td>Habilita Workload Protection. Debe estar habilitado tanto para el System Probe como para el Security Agent.</td>
    </tr>
    <tr>
        <td><code>DD_SYSTEM_PROBE_ENABLED</code></td>
        <td>En desuso. No es necesario para Workload Protection, porque el System Probe se inicia automáticamente cuando <code>DD_RUNTIME_SECURITY_CONFIG_ENABLED</code> está configurado. Configuración <code>DD_SYSTEM_PROBE_ENABLED</code> por sí solo también habilita Cloud Network Monitoring (CNM).</td>
    </tr>
    <tr>
        <td><code>DD_RUNTIME_SECURITY_CONFIG_REMOTE<br>_CONFIGURATION_ENABLED</code></td>
        <td>Habilita Remote Configuration para las actualizaciones automáticas de las reglas predeterminadas del Agent y la implementación automática de reglas personalizadas del Agent. Habilitado de forma predeterminada.</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_ENABLED</code></td>
        <td>Habilita el subsistema de recopilación de la Lista de materiales de software (SBOM).</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_CONTAINER_IMAGE_ENABLED</code></td>
        <td>Habilita la recopilación de SBOM en imágenes de contenedor.</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_HOST_ENABLED</code></td>
        <td>Habilita la recopilación de SBOM en servidores.</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_CONTAINER_IMAGE_CONTAINER_EXCLUDE</code></td>
        <td>Permite incluir contenedores específicos en la lista de denegación para la recopilación de SBOM.</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_CONTAINER_IMAGE_CONTAINER_INCLUDE</code></td>
        <td>Permite incluir contenedores específicos en la lista de permitidos en la recopilación de SBOM.</td>
    </tr>
</table>