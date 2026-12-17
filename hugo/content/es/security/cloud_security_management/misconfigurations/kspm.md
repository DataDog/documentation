---
aliases:
- /es/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/kspm/
further_reading:
- link: security/default_rules
  tag: Documentación
  text: Explore las reglas predeterminadas de detección de configuraciones de nube
    de Cloud Security Misconfigurations
- link: /security/cloud_security_management/misconfigurations/custom_rules
  tag: Documentación
  text: Crear reglas personalizadas
title: Gestión de la postura de Security de Kubernetes
---
Kubernetes Security Posture Management (KSPM) para Cloud Security le ayuda a fortalecer de manera proactiva la postura de seguridad de sus implementaciones de Kubernetes mediante la evaluación comparativa de su entorno con respecto a las mejores prácticas establecidas de la industria, como las definidas por [CIS][1], o sus propias [políticas de detección personalizadas](#create-your-own-kubernetes-detection-rules).

## Configuración de KSPM {#setting-up-kspm}

Para aprovechar al máximo KSPM, debe instalar tanto el Datadog Agent como las integraciones en la nube. Para obtener instrucciones detalladas, consulte los siguientes artículos:

- [Implementación de Cloud Security en el Agent][12]
- [Implementación de Cloud Security mediante Cloud Integrations][13]

Esto permite a Datadog detectar riesgos en sus implementaciones de Kubernetes para cada uno de los siguientes tipos de recursos:

| Tipo de recurso                     | Método de instalación    | Marco de trabajo        |
|-----------------------------------|-------------------|------------------|
| `aws_eks_cluster`                 | Integración con la nube | `cis-eks`        |
| `aws_eks_worker_node`             | Agent             | `cis-eks`        |
| `azure_aks_cluster`               | Integración con la nube | `cis-aks`        |
| `azure_aks_worker_node`           | Agent             | `cis-aks`        |
| `gcp_kubernetes_engine_cluster`   | Integración con la nube | `cis-gke`        |
| `gcp_kubernetes_engine_node_pool` | Integración con la nube | `cis-gke`        |
| `gcp_gke_worker_node`             | Agent             | `cis-gke`        |
| `kubernetes_master_node`          | Agent             | `cis-kubernetes` |
| `kubernetes_worker_node`          | Agent             | `cis-kubernetes` |

## Monitoree el riesgo en todas las implementaciones de Kubernetes {#monitor-risk-across-kubernetes-deployments}

Con KSPM, Datadog analiza su entorno en busca de riesgos definidos por más de 50 reglas de detección de Kubernetes listas para usar. Cuando al menos un caso definido en una regla coincide durante un período de tiempo determinado, [se envía una alerta de notificación][6] y se genera un hallazgo en [Misconfigurations explorer][11].

Cada hallazgo contiene el contexto que necesita para identificar el impacto del problema, como la configuración completa del recurso, las etiquetas a nivel de recurso y un mapa de las relaciones del recurso con otros componentes de su infraestructura. Después de comprender el problema y su impacto, puede comenzar a remediarlo [creando un ticket][7] desde Cloud Security o [ejecutando un flujo de trabajo predefinido][8].

**Nota**: También puede usar la [API para interactuar mediante programación con los hallazgos][10].

{{< img src="security/csm/kspm_finding_1.png" alt="El panel de detalles de un hallazgo de gravedad media correspondiente a la regla EKS Cluster should have public access limited" width="80%">}}

## Evalúe su postura de seguridad de Kubernetes frente a marcos de trabajo estándar de la industria {#assess-your-kubernetes-security-posture-against-industry-standard-frameworks}

Cloud Security proporciona una [puntuación de postura de seguridad][2] que le ayuda a comprender su estado de seguridad y cumplimiento mediante una única métrica. La puntuación representa el porcentaje de su entorno que satisface todas sus reglas de detección de infraestructura y nube listas para usar activas. Puede obtener la puntuación para toda su organización, o para equipos, cuentas y entornos específicos, incluidas las implementaciones de Kubernetes.

Para obtener una explicación detallada sobre cómo funciona la puntuación de postura de seguridad, consulte [Puntuación de postura de seguridad][3].

### Ver la puntuación de postura de seguridad para implementaciones de Kubernetes {#view-security-posture-score-for-kubernetes-deployments}

Para ver la puntuación de postura de seguridad de sus implementaciones de Kubernetes, navegue a la página [**Security** > **Compliance**][9] y localice los informes de marcos de trabajo de CIS Kubernetes.

### Ver informes detallados para marcos de trabajo de Kubernetes {#view-detailed-reports-for-kubernetes-frameworks}

Haga clic en un marco de trabajo para ver un informe detallado que le brinda información sobre la puntuación que obtiene con respecto a los requisitos y las reglas del marco de trabajo. En la página del marco de trabajo, puede descargar una copia del informe como PDF o exportarlo como CSV.

{{< img src="security/csm/kubernetes_posture_score_3.png" alt="La página del informe de cumplimiento de CIS Kubernetes que muestra una puntuación de postura general del 64 %" width="100%">}}

## Cree sus propias reglas de detección de Kubernetes {#create-your-own-kubernetes-detection-rules}

Además de las reglas de detección listas para usar, también puede crear sus propias reglas de detección de Kubernetes clonando una regla existente o creando una nueva desde cero. Las reglas están escritas en el [lenguaje de políticas Rego][4], un lenguaje flexible similar a Python que sirve como estándar de la industria para las reglas de detección. Para obtener más información, consulte [Escritura de reglas personalizadas con Rego][5].

Después de crear la regla de detección, puede personalizar su gravedad (`Critical`, `High`, `Medium`, `Low` o `Info`) y [configurar alertas para notificaciones en tiempo real][6] para que le avisen cuando se detecte un nuevo hallazgo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.cisecurity.org/cis-benchmarks
[2]: /es/security/cloud_security_management#track-your-organizations-health
[3]: /es/glossary/#security-posture-score
[4]: https://www.openpolicyagent.org/docs/latest/policy-language/
[5]: /es/security/cloud_security_management/guide/writing_rego_rules/
[6]: /es/security/notifications/rules/
[7]: /es/security/ticketing_integrations
[8]: /es/security/cloud_security_management/review_remediate/workflows
[9]: https://app.datadoghq.com/security/compliance/home
[10]: /es/api/latest/security-monitoring/#search-security-findings
[11]: https://app.datadoghq.com/security/compliance
[12]: /es/security/cloud_security_management/setup/agent/
[13]: /es/security/cloud_security_management/setup/cloud_integrations/