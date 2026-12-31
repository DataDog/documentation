---
description: Configure y ejecute acciones de infraestructura desde Bits Investigation.
site_support_id: bits_remediation
title: Acciones de infraestructura
---
Durante una investigación, Bits puede recomendar y tomar medidas sobre su infraestructura, como revertir una implementación de Kubernetes o reiniciar una instancia de EC2. Una acción de infraestructura puede resolver una causa raíz relacionada con la infraestructura o reducir el impacto de un problema mientras trabaja en una solución a largo plazo. Para permitir que Bits ejecute una acción recomendada, haga clic en {{< ui >}}Approve{{< /ui >}} en la investigación o en una notificación de Slack.

Bits puede ejecutar una acción de infraestructura solo cuando un [guardrail][9] cubre la acción y el recurso al que apunta. Los guardrails definen qué acciones puede tomar Bits, dónde se aplican esas acciones y quién debe aprobarlas.

## Infraestructura compatible {#supported-infrastructure}

Las acciones están disponibles para la siguiente infraestructura:
- **Kubernetes**: Acciones en implementaciones, StatefulSets, DaemonSets, Jobs, CronJobs, pods, ConfigMaps y PersistentVolumeClaims. Las acciones se ejecutan a través de un [Private Action Runner][1] en su clúster.
- **AWS**: Acciones en funciones de AWS Lambda, instancias de Amazon EC2 y servicios de Amazon ECS. Las acciones se ejecutan a través de su [integración de AWS de Datadog][2].

Complete estos pasos para habilitar las acciones de infraestructura antes de ejecutar una investigación, de modo que Bits pueda ejecutar las acciones de corrección que propone.

## Acciones de Kubernetes {#kubernetes-actions}

Para la infraestructura de Kubernetes, Bits ejecuta acciones a través de un [Private Action Runner][3] sin propietario en el Datadog Cluster Agent.

### Requisitos {#requirements}

- El Datadog Agent y el Cluster Agent están instalados en su clúster con la [versión más reciente][11] del Datadog Operator, o el chart de Helm de Datadog 3.265.0 o posterior. El Cluster Agent debe ser la versión 7.84.0 o posterior.
- Remote Configuration debe estar habilitada para su organización en {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Remote Configuration{{< /ui >}}.
- La clave de API que utiliza el Agent tiene habilitadas las capacidades {{< ui >}}Remote Configuration{{< /ui >}} y {{< ui >}}Private Action Runner{{< /ui >}}. Habilítelas en [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}][4].
- Para configurar un Private Action Runner, necesita el rol de Datadog Admin.

### Habilite las acciones de Kubernetes {#enable-kubernetes-actions}

Para configurar acciones para Kubernetes:

1. Actualice la configuración de Datadog Cluster Agent para habilitar tanto un [Private Action Runner][3] como las acciones de Kubernetes:

   - Registre el ejecutor sin asignarle un propietario (`api_key_only_enrollment`). El Private Action Runner no debe tener propietario porque los guardrails autorizan las acciones mediante [Execution Policies][5], que solo autorizan acciones privadas en ejecutores sin propietario.
   - Habilite las acciones de Kubernetes (`kubernetesActions`), lo que otorga al Cluster Agent permiso para eliminar pods y para escalar, reiniciar, aplicar parches y revertir implementaciones.
   - Agregue las acciones que desea que Bits ejecute a `actions_allowlist`. La lista de acciones permitidas controla qué acciones puede ejecutar el ejecutor. Bits puede recomendar cualquiera de las [acciones de Kubernetes admitidas](#supported-kubernetes-actions), pero solo puede ejecutar las que están en esta lista de acciones permitidas.

   {{< tabs >}}
   {{% tab "Datadog Operator" %}}

   1. Agregue lo siguiente a su manifiesto de `DatadogAgent` (por ejemplo, `datadog-agent.yaml`):

      ```yaml
      apiVersion: datadoghq.com/v2alpha1
      kind: DatadogAgent
      metadata:
        name: datadog
        annotations:
          cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
          cluster-agent.datadoghq.com/private-action-runner-configdata: |
            private_action_runner:
              enabled: true
              api_key_only_enrollment: true
              actions_allowlist:
                # Deployments
                - "com.datadoghq.kubernetes.apps.scaleDeployment"
                - "com.datadoghq.kubernetes.apps.scaleDeploymentVertically"
                - "com.datadoghq.kubernetes.apps.rollbackDeployment"
                - "com.datadoghq.kubernetes.apps.restartDeployment"
                - "com.datadoghq.kubernetes.apps.patchDeployment"
                # StatefulSets and DaemonSets
                - "com.datadoghq.kubernetes.apps.patchStatefulSet"
                - "com.datadoghq.kubernetes.apps.patchDaemonSet"
                # Jobs and CronJobs
                - "com.datadoghq.kubernetes.batch.patchCronJob"
                - "com.datadoghq.kubernetes.batch.deleteJob"
                # Pods, ConfigMaps, and PersistentVolumeClaims
                - "com.datadoghq.kubernetes.core.deletePod"
                - "com.datadoghq.kubernetes.core.patchConfigMap"
                - "com.datadoghq.kubernetes.core.patchPersistentVolumeClaim"
      spec:
        features:
          remoteConfiguration:
            enabled: true
          kubernetesActions:
            enabled: true
      ```

   1. Aplique el manifiesto:

      ```bash
      kubectl apply -f datadog-agent.yaml
      ```

   {{% /tab %}}
   {{% tab "Helm" %}}

   1. Agregue lo siguiente a `values.yaml`:

      ```yaml
      remoteConfiguration:
        enabled: true
      datadog:
        kubernetesActions:
          enabled: true
      clusterAgent:
        enabled: true
        privateActionRunner:
          enabled: true
          apiKeyOnlyEnrollment: true
          actionsAllowlist:
            # Deployments
            - "com.datadoghq.kubernetes.apps.scaleDeployment"
            - "com.datadoghq.kubernetes.apps.scaleDeploymentVertically"
            - "com.datadoghq.kubernetes.apps.rollbackDeployment"
            - "com.datadoghq.kubernetes.apps.restartDeployment"
            - "com.datadoghq.kubernetes.apps.patchDeployment"
            # StatefulSets and DaemonSets
            - "com.datadoghq.kubernetes.apps.patchStatefulSet"
            - "com.datadoghq.kubernetes.apps.patchDaemonSet"
            # Jobs and CronJobs
            - "com.datadoghq.kubernetes.batch.patchCronJob"
            - "com.datadoghq.kubernetes.batch.deleteJob"
            # Pods, ConfigMaps, and PersistentVolumeClaims
            - "com.datadoghq.kubernetes.core.deletePod"
            - "com.datadoghq.kubernetes.core.patchConfigMap"
            - "com.datadoghq.kubernetes.core.patchPersistentVolumeClaim"
      ```

   1. Actualice la versión:

      ```bash
      helm upgrade <RELEASE_NAME> datadog/datadog -f values.yaml
      ```

   {{% /tab %}}
   {{< /tabs >}}

1. Vaya a [{{< ui >}}Automation{{< /ui >}} > {{< ui >}}Action Catalog{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][6] y confirme que el ejecutor aparezca como **Active**. Su creador debe ser una clave de API, no un usuario.

1. Kubernetes Actions no otorga los permisos necesarios para las acciones de StatefulSet, DaemonSet, CronJob, Job, ConfigMap y PersistentVolumeClaim. Para permitir que Bits ejecute esas acciones, otorgue permisos adicionales a la cuenta de servicio del Cluster Agent. Primero, busque la cuenta de servicio en el espacio de nombres donde instaló el Agent:

   ```bash
   kubectl get serviceaccounts -n <DATADOG_NAMESPACE> | grep cluster-agent
   ```

   De forma predeterminada, se llama `<DATADOGAGENT_NAME>-cluster-agent` para Datadog Operator (por ejemplo, `datadog-cluster-agent`), o `<RELEASE_NAME>-cluster-agent` para Helm.

1. Cree un archivo llamado `bits-remediation-rbac.yaml` con el siguiente contenido. Reemplace `<CLUSTER_AGENT_SERVICE_ACCOUNT>` y `<DATADOG_NAMESPACE>` con sus valores.

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-bits-remediation-actions
   rules:
     # Roll back deployments
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list"]
     # Patch StatefulSets and DaemonSets
     - apiGroups: ["apps"]
       resources: ["statefulsets", "daemonsets"]
       verbs: ["get", "patch"]
     # Patch CronJobs
     - apiGroups: ["batch"]
       resources: ["cronjobs"]
       verbs: ["get", "patch"]
     # Delete Jobs
     - apiGroups: ["batch"]
       resources: ["jobs"]
       verbs: ["get", "delete"]
     # Patch ConfigMaps and PersistentVolumeClaims
     - apiGroups: [""]
       resources: ["configmaps", "persistentvolumeclaims"]
       verbs: ["get", "patch"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-bits-remediation-actions
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-bits-remediation-actions
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

1. Aplique el archivo:

   ```bash
   kubectl apply -f bits-remediation-rbac.yaml
   ```

1. [Cree un guardrail][8] para las acciones que desea que Bits ejecute y limítelo a los recursos en los que desea que Bits las ejecute.

### Acciones de Kubernetes admitidas {#supported-kubernetes-actions}

La siguiente tabla enumera las acciones de Kubernetes que Bits admite. Para permitir acciones, agréguelas a la lista de acciones permitidas en la configuración del Datadog Agent. Para obtener información sobre cómo agregar acciones a la lista de acciones permitidas, consulte la sección [Habilite las acciones de Kubernetes](#enable-kubernetes-actions).

| ID de acción                                                  | Descripción                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| `com.datadoghq.kubernetes.apps.scaleDeployment`            | Cambiar el recuento de réplicas de una implementación                     |
| `com.datadoghq.kubernetes.apps.scaleDeploymentVertically`  | Cambiar las solicitudes o límites de CPU y memoria de una implementación |
| `com.datadoghq.kubernetes.apps.rollbackDeployment`         | Revertir una implementación a una revisión anterior                |
| `com.datadoghq.kubernetes.apps.restartDeployment`          | Reiniciar los pods de una implementación                             |
| `com.datadoghq.kubernetes.apps.patchDeployment`            | Aplicar un parche a una implementación |
| `com.datadoghq.kubernetes.apps.patchStatefulSet`           | Aplicar un parche a un StatefulSet |
| `com.datadoghq.kubernetes.apps.patchDaemonSet`             | Aplicar un parche a un DaemonSet |
| `com.datadoghq.kubernetes.batch.patchCronJob`              | Aplicar un parche a un CronJob |
| `com.datadoghq.kubernetes.batch.deleteJob`                 | Eliminar un Job |
| `com.datadoghq.kubernetes.core.deletePod`                  | Eliminar un pod |
| `com.datadoghq.kubernetes.core.patchConfigMap`             | Aplicar un parche a un ConfigMap |
| `com.datadoghq.kubernetes.core.patchPersistentVolumeClaim` | Aplicar un parche a un PersistentVolumeClaim |

## Acciones de AWS {#aws-actions}

{{< callout url="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities" >}}
  Las acciones de AWS están en Preview. Haga clic en <strong>Request Access</strong> para unirse al programa de vista previa.
{{< /callout >}}

Bits ejecuta acciones de AWS a través de su integración de AWS de Datadog. Esto significa que no necesita un Private Action Runner ni una conexión independiente para ellas.

### Habilite las acciones de AWS {#enable-aws-actions}

Para configurar acciones para AWS:

1. Configure la [integración de AWS de Datadog][2] para cada cuenta en la que Bits pueda realizar acciones. En Datadog, vaya a {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Amazon Web Services{{< /ui >}} y confirme que la cuenta aparece como conectada.

1. Para permitir que Bits ejecute una acción, agregue el permiso de IAM de esa acción al rol.

   Datadog ejecuta acciones de AWS asumiendo el rol de IAM que usted creó en su cuenta de AWS cuando configuró la integración de AWS. De forma predeterminada, este rol solo puede leer datos.

   La siguiente tabla enumera el permiso de IAM que requiere cada acción:

   | Recurso   | Acción                        | Permiso de IAM requerido              |
   | ---------- | ----------------------------- | ------------------------------------ |
   | AWS Lambda | Invocar función de Lambda        | `lambda:InvokeFunction`              |
   | AWS Lambda | Establecer concurrencia de función      | `lambda:PutFunctionConcurrency`      |
   | AWS Lambda | Actualizar configuración de función | `lambda:UpdateFunctionConfiguration` |
   | Amazon EC2 | Reiniciar instancia de EC2           | `ec2:RebootInstances`                |
   | Amazon EC2 | Iniciar instancia de EC2            | `ec2:StartInstances`                 |
   | Amazon EC2 | Detener instancia de EC2             | `ec2:StopInstances`                  |
   | Amazon ECS | Actualizar servicio de ECS            | `ecs:UpdateService`                  |

1. Agregue una política en línea al rol de integración de Datadog que permita las acciones que desea que Bits ejecute. Si configura la integración con CloudFormation, el rol se llama `DatadogIntegrationRole` de forma predeterminada. Para obtener instrucciones, consulte [Agregar y eliminar permisos de identidad de IAM][7] en la documentación de AWS.

1. [Cree una medida de protección][8] para las acciones que desea que Bits ejecute, limitada a los recursos en los que desea que Bits las ejecute.

## Ejecutar una acción {#run-an-action}

Cuando una investigación recomienda una acción de infraestructura:

1. En la investigación, en {{< ui >}}Next Steps{{< /ui >}}, revise la acción propuesta, su destino y sus valores de parámetro.
1. Haga clic en {{< ui >}}Approve{{< /ui >}} en la investigación o en la solicitud de aprobación de Slack. Solo los aprobadores designados en la medida de protección pueden aprobar. En Slack, el mismo mensaje se actualiza para mostrar quién aprobó la acción y el estado de ejecución.
1. Después de que se ejecute la acción, haga clic en {{< ui >}}Verify Resolution{{< /ui >}} para [confirmar que el problema está resuelto][10].

[1]: /es/actions/private_actions/
[2]: /es/integrations/amazon_web_services/
[3]: /es/actions/private_actions/set_up_agent_based/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /es/actions/execution_policies/
[6]: https://app.datadoghq.com/actions/private-action-runners
[7]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_manage-attach-detach.html
[8]: /es/bits_ai/bits_remediation/guardrails/#create-a-guardrail
[9]: /es/bits_ai/bits_remediation/guardrails/
[10]: /es/bits_ai/bits_remediation/#validate-that-issues-are-resolved
[11]: https://github.com/DataDog/datadog-operator/releases