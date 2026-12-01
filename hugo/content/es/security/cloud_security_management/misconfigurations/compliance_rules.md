---
aliases:
- /es/security_platform/cspm/configuration_rules
- /es/security/cspm/configuration_rules
- /es/security/cspm/detection_rules
- /es/security/cspm/compliance_rules
- /es/security/misconfigurations/compliance_rules
further_reading:
- link: /security/cloud_security_management/misconfigurations
  tag: Documentación
  text: Primeros pasos con Cloud Security Misconfigurations
- link: /security/cloud_security_management/misconfigurations/custom_rules/
  tag: Documentación
  text: Reglas personalizadas
- link: /security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/
  tag: Documentación
  text: Informes de misconfiguraciones
title: Administrar reglas de cumplimiento de Cloud Security Misconfigurations
---
Las [reglas de cumplimiento listas para usar][1] de Cloud Security Misconfigurations evalúan la configuración de sus recursos en la nube e identifican posibles misconfiguraciones para que pueda tomar medidas inmediatas para remediarlas.

Las reglas de cumplimiento siguen la misma [lógica condicional][2] que todas las reglas de cumplimiento de Datadog Security. Para Cloud Security Misconfigurations, cada regla se asigna a controles dentro de uno o más [marcos de cumplimiento o benchmarks de la industria][4].

Cloud Security Misconfigurations utiliza los siguientes tipos de reglas para validar la configuración de su infraestructura en la nube:

- [**Configuración de la nube**][1]: Estas reglas de cumplimiento analizan la configuración de los recursos dentro de su entorno de nube. Por ejemplo, la regla [CloudFront distribution should be encrypted][3] evalúa si una distribución de Amazon CloudFront exige HTTPS para proteger las comunicaciones.
Las comprobaciones de - [**configuración de infraestructura**][5] evalúan:
  - **Containers y clústeres de Kubernetes**, utilizando reglas de los benchmarks de cumplimiento de CIS para Docker y Kubernetes.
  - **Cargas de trabajo de Linux**, utilizando benchmarks de CIS para servidores con distribuciones de Linux, incluidas Ubuntu, Red Hat, Amazon Linux y AlmaLinux.

    Cloud Security Misconfigurations admite un subconjunto de las distribuciones de Linux que admite el Agent. Para obtener más información, consulte [Plataformas admitidas][6].

  {{% cloud-sec-cloud-infra %}}

## Explorar reglas de cumplimiento predeterminadas {#explore-default-compliance-rules}

Para filtrar las reglas de cumplimiento predeterminadas por proveedor de nube:

1. Vaya a la página [**Misconfiguration Rules**][13].
2. Elija uno de los siguientes valores de la faceta **Tag**.
    - **AWS**: `cloud_provider:aws`
    - **Azure**: `cloud_provider:azure`
    - **Google Cloud**: `cloud_provider:gcp`
    - **OCI**: `cloud_provider:oci`
    - **Docker**: `framework:cis-docker`
    - **Kubernetes**: `framework:cis-kubernetes`

## Personalice cómo se analiza su entorno mediante cada regla {#customize-how-your-environment-is-scanned-by-each-rule}

Actualmente no se admite la personalización directa de una consulta de configuración de la nube, pero puede personalizar cómo se analiza su entorno mediante cada regla.

En la página [Rules][13], seleccione una regla para abrir su página de detalles. En **Exclude benign activity with suppression queries**, establezca la lógica de filtrado que determina cómo la regla analiza su entorno.

Por ejemplo, puede excluir recursos etiquetados con `env:staging` mediante la función **This rule will not generate a misconfiguration if there is a match with any of the following suppression queries**. También puede limitar el contexto de una regla determinada a los recursos etiquetados con `compliance:pci` mediante la función **Only generate a misconfiguration if there is a match with any of the following queries**.

Después de personalizar una regla, haga clic en **Update Rule** en la parte inferior de la página para aplicar los cambios.

{{< img src="security/cspm/frameworks_and_benchmarks/never-trigger-misconfiguration.png" alt="Personalice cómo se analiza su entorno seleccionando etiquetas para incluir o excluir del contexto de una regla" >}}

## Crear reglas personalizadas {#create-custom-rules}

Puede crear reglas personalizadas para ampliar las reglas que se aplican a su entorno a fin de evaluar su postura de seguridad. También puede clonar las reglas de detección predeterminadas y editar las copias (solo Google Cloud). Consulte [Reglas personalizadas][20] para obtener más información.

## Deprecación de reglas {#rule-deprecation}

Se realizan auditorías periódicas de todas las reglas de cumplimiento para mantener una alta fidelidad en la calidad de las señales. Las reglas depreciadas se reemplazan por una regla mejorada.

El proceso de depreciación de reglas es el siguiente:

1. Hay una advertencia con la fecha de deprecación en la regla. En la interfaz de usuario, la advertencia se muestra en:
    - Sección **Rule Details > Playbook** del panel lateral de señales
    - Panel lateral de Misconfigurations
    - [Rule editor][23] para esa regla específica
2. Después de que la regla se marca como obsoleta, hay un periodo de 15 meses antes de que la regla se elimine. Esto se debe al periodo de retención de señales de 15 meses. Durante este tiempo, puede volver a habilitar la regla [clonándola][23] en la interfaz de usuario.
3. Después de que la regla se elimina, ya no puede clonarla ni volver a habilitarla.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/default_rules/#cat-csm-misconfigurations-cloud
[2]: /es/security/detection_rules/
[3]: https://docs.datadoghq.com/es/security/default_rules/aws-cloudfront-distribution-cloudfront-distribution-should-be-encrypted/
[4]: /es/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks
[5]: /es/security/default_rules/#cat-posture-management-infra
[6]: /es/agent/supported_platforms/?tab=linux
[13]: https://app.datadoghq.com/security/configuration/compliance/rules
[20]: /es/security/cloud_security_management/misconfigurations/custom_rules/
[23]: /es/security/detection_rules/#clone-a-rule