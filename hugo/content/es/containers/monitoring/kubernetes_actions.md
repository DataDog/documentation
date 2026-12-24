---
description: Ejecute acciones en sus recursos de Kubernetes, como eliminar un pod
  o revertir un despliegue, desde Kubernetes Explorer.
further_reading:
- link: /containers/monitoring/kubernetes_explorer/
  tag: Documentación
  text: Kubernetes Explorer
- link: /account_management/teams/
  tag: Documentación
  text: Datadog Teams
- link: https://www.datadoghq.com/blog/kubernetes-actions/
  tag: Blog
  text: Corrija cargas de trabajo de Kubernetes en Datadog con Kubernetes Actions
site_support_id: kubernetes_actions
title: Kubernetes Actions
---
{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-actions/" >}}
Kubernetes Actions está en versión preliminar. Para registrarse, haga clic en <strong>Solicitar acceso</strong> y complete el formulario.
{{< /callout >}}

Kubernetes Actions le permite ejecutar acciones en sus recursos de Kubernetes desde [Kubernetes Explorer][4]. Utilice estas acciones para solucionar un problema desde la misma página donde lo encuentra, sin cambiar a `kubectl`.

Puede ejecutar las siguientes acciones:

- Eliminar un pod
- Reiniciar un despliegue
- Revertir un despliegue
- Ver el manifiesto completo de un ConfigMap

El Datadog Cluster Agent en su clúster ejecuta cada acción. Datadog entrega acciones al Cluster Agent a través de dos canales de entrega: el [Private Action Runner][2] del Cluster Agent, que recibe cada acción como una tarea firmada, y [Remote Configuration][3].

Kubernetes Actions no ejecuta acciones en recursos dentro de los siguientes espacios de nombres protegidos:

- `kube-system`
- `kube-public`
- `kube-node-lease`
- `datadog`
- `datadog-agent`
- `cert-manager`
- `kyverno`
- `gatekeeper-system`
- `istio-system`
- `linkerd`

## Requisitos previos {#prerequisites}

- Datadog Cluster Agent 7.84.0 o posterior.
- Datadog recomienda usar el Helm chart de Datadog (`datadog/datadog`) 3.265.0 o posterior, o el Datadog Operator 1.32.0 o posterior. Puede usar el Helm chart 3.228.0 o posterior, o el Operator 1.29.0 o posterior, pero requieren más configuración.
- [Remote Configuration][3] habilitada. Remote Configuration está habilitada de forma predeterminada en el Helm chart y en el Operator. Si habilita Kubernetes Actions mientras Remote Configuration está deshabilitada, el Cluster Agent no podrá iniciarse.
- Elección de líder del Cluster Agent habilitada. La elección de líder está habilitada de forma predeterminada en el Helm chart y en el Operator.
- El Datadog Agent que se ejecuta en sus nodos. El Agent reporta sus pods a Datadog. Sin él, las acciones en los pods fallan porque Datadog no puede encontrar el pod.
- [Kubernetes Explorer][4] habilitado. Datadog lo utiliza para encontrar cada recurso y su etiqueta `team`. Kubernetes Explorer está habilitado de forma predeterminada en el Helm chart y en el Operator.
- Una [clave de API][5] de Datadog. Utilice la clave de API que usa su Agent. No necesita una clave de aplicación.

## Otorgue a los usuarios acceso a Kubernetes Actions {#give-users-access-to-kubernetes-actions}

### Cree un rol con los permisos de Kubernetes Actions {#create-a-role-with-the-kubernetes-actions-permissions}

Kubernetes Actions utiliza los siguientes permisos:

- **Kubernetes Actions Read**: Ver acciones y su historial.
- **Kubernetes Actions Write**: Ejecutar acciones.

Para ejecutar una acción, un usuario necesita ambos permisos y debe ser miembro del equipo que posee el recurso. Consulte la sección [Etiquete sus recursos con un equipo](#tag-your-resources-with-a-team).

Si un usuario no tiene los permisos requeridos o la membresía de equipo, la acción no está disponible en Kubernetes Explorer. Pase el cursor sobre la acción para ver los permisos que requiere.

Los roles administrados por Datadog no incluyen Kubernetes Actions Write. Para otorgar a los usuarios este permiso, cree un [rol personalizado][6] con los permisos {{< ui >}}Kubernetes Actions Read{{< /ui >}} y {{< ui >}}Kubernetes Actions Write{{< /ui >}}. Luego, [asigne el rol][7] a cada usuario que ejecute acciones. Los usuarios conservan sus roles existentes y el nuevo rol agrega permisos.

### Etiquete sus recursos con un equipo {#tag-your-resources-with-a-team}

Los usuarios solo pueden ejecutar acciones en recursos que pertenezcan a uno de sus [equipos de Datadog][8]. Antes de que se ejecute una acción, Datadog lee la etiqueta `team` del recurso de destino y verifica si el usuario es miembro de ese equipo. Si el recurso no tiene una etiqueta `team` o si el usuario no es miembro del equipo, Datadog rechaza la acción.

Para asignar un recurso a un equipo, agregue una etiqueta `team` configurada con el identificador del equipo, no con el nombre visible del equipo. Por ejemplo, para un equipo con el nombre visible `My Team` y el identificador `my-team`, use `team: my-team`. Cluster Agent agrega la etiqueta `team` a partir de la etiqueta.

| Acción | Recurso que necesita la etiqueta `team` |
| --- | --- |
| Eliminar un pod | El pod. Agregue la etiqueta a la plantilla de pod del despliegue para que cada pod la obtenga. |
| Reiniciar o revertir un despliegue | El despliegue. |
| Ver el manifiesto completo de un ConfigMap | El ConfigMap. |

Por ejemplo, el siguiente manifiesto permite que los miembros del equipo `my-team` reinicien y reviertan el despliegue `my-app` y eliminen sus pods:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
  labels:
    team: my-team          # Restart and roll back the deployment
spec:
  template:
    metadata:
      labels:
        app: my-app
        team: my-team      # Delete pods
```

Cuando asigne recursos a equipos, siga estas reglas:

- **Use una anotación para más de un equipo**: Los valores de las etiquetas no pueden contener comas. Para asignar un recurso a más de un equipo, use una anotación `team` con una lista de identificadores separados por comas en lugar de la etiqueta, por ejemplo, `team: "my-team,other-team"`.
- **Espere a que las nuevas etiquetas surtan efecto**: Datadog utiliza los datos de recursos que recibió en los últimos 15 minutos. Una etiqueta nueva puede tardar unos minutos en surtir efecto.
- **Agregue usuarios al equipo en la organización correcta**: La membresía de equipo se aplica a una organización de Datadog. Los usuarios deben ser miembros del equipo en la organización donde ejecutan la acción.

## Habilite Kubernetes Actions en el Cluster Agent {#enable-kubernetes-actions-on-the-cluster-agent}

Siga las instrucciones para su método de implementación y versión. En cada ejemplo, reemplace `7.84.6` con la versión del Cluster Agent que ejecute (7.84.0 o posterior).

{{< tabs >}}
{{% tab "Datadog Operator" %}}

### Datadog Operator 1.32.0 o posterior {#datadog-operator-1320-or-later}

1. Actualice el Datadog Operator a 1.32.0 o posterior:

   ```bash
   helm repo update
   helm upgrade --install datadog-operator datadog/datadog-operator \
     --namespace <NAMESPACE>
   ```

1. En su manifiesto `DatadogAgent` (por ejemplo, `datadog-agent.yaml`), habilite `features.kubernetesActions` y establezca la etiqueta de imagen del Cluster Agent:

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     namespace: <NAMESPACE>
   spec:
     features:
       kubernetesActions:
         enabled: true
     override:
       clusterAgent:
         image:
           tag: 7.84.6
   ```

   No establezca `spec.features.remoteConfiguration.enabled: false`.

1. Aplique el manifiesto:

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

Esta versión del Operator otorga al Cluster Agent todos los permisos de Kubernetes que las acciones necesitan.

### Datadog Operator 1.29.0 a 1.31.x {#datadog-operator-1290-to-131x}

Estas versiones del Operator habilitan el canal de entrega de Private Action Runner solo a través de anotaciones en el recurso `DatadogAgent`.

1. En su manifiesto `DatadogAgent`, agregue las anotaciones, habilite `features.kubernetesActions` y establezca la etiqueta de imagen del Cluster Agent:

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     namespace: <NAMESPACE>
     annotations:
       cluster-agent.datadoghq.com/private-action-runner-enabled: "true"
       cluster-agent.datadoghq.com/private-action-runner-configdata: |
         private_action_runner:
           enabled: true
           self_enroll: true
           identity_secret_name: datadog-private-action-runner-identity
   spec:
     features:
       kubernetesActions:
         enabled: true
     override:
       clusterAgent:
         image:
           tag: 7.84.6
   ```

   Copie la anotación `private-action-runner-configdata` exactamente, incluyendo `self_enroll` y `identity_secret_name`. Si falta alguna de las líneas, el Cluster Agent no puede almacenar sus credenciales y las acciones no se ejecutan. No necesita agregar Kubernetes Actions a un `actions_allowlist`, porque `features.kubernetesActions.enabled: true` los permite.

   No establezca `spec.features.remoteConfiguration.enabled: false`.

1. Aplique el manifiesto:

   ```bash
   kubectl apply -f datadog-agent.yaml
   ```

1. Para permitir que los usuarios reviertan despliegues, siga los pasos en la sección [Otorgar el permiso de reversión](#grant-the-rollback-permission-earlier-versions-only). Estas versiones del Operator no otorgan al Cluster Agent permiso para leer ReplicaSets, lo cual es necesario para revertir despliegues.

{{% /tab %}}
{{% tab "Helm" %}}

### Helm chart 3.265.0 o posterior {#helm-chart-32650-or-later}

1. Agregue lo siguiente a su archivo `values.yaml`:

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
   ```

   Mantenga sus otras configuraciones en el archivo `values.yaml`. No configure `datadog.leaderElection: false` ni `remoteConfiguration.enabled: false`.

1. Actualice el release:

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

Esta versión de chart otorga al Cluster Agent todos los permisos de Kubernetes que las acciones necesitan.

### Helm chart 3.228.0 a 3.264.x {#helm-chart-32280-to-3264x}

1. Agregue lo siguiente a su archivo `values.yaml`, donde `clusterAgent.privateActionRunner.enabled` habilita el canal de entrega de Private Action Runner:

   ```yaml
   datadog:
     kubernetesActions:
       enabled: true

   clusterAgent:
     enabled: true
     image:
       tag: 7.84.6
     privateActionRunner:
       enabled: true
   ```

   Mantenga sus otras configuraciones en el archivo `values.yaml`. No configure `datadog.leaderElection: false` ni `remoteConfiguration.enabled: false`.

1. Actualice el release con su versión de chart actual:

   ```bash
   helm repo update
   helm upgrade --install <RELEASE_NAME> datadog/datadog \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE> \
     -f values.yaml
   ```

1. Para permitir que los usuarios reviertan implementaciones, siga los pasos en la sección [Otorgar el permiso de reversión](#grant-the-rollback-permission-earlier-versions-only). Estas versiones de chart no otorgan al Cluster Agent permiso para leer ReplicaSets, lo cual es necesario para revertir implementaciones.

{{% /tab %}}
{{< /tabs >}}

### Otorgar el permiso de reversión (solo para versiones anteriores) {#grant-the-rollback-permission-earlier-versions-only}

Complete estos pasos solo si utiliza Helm chart 3.228.0 a 3.264.x o Operator 1.29.0 a 1.31.x. Estas versiones permiten que el Cluster Agent elimine pods y reinicie implementaciones. Para revertir implementaciones, el Cluster Agent también necesita leer ReplicaSets. Helm chart 3.265.0 o posterior y Operator 1.32.0 o posterior otorgan este permiso, por lo que no necesita realizar estos pasos.

1. Encuentre el nombre de la cuenta de servicio del Cluster Agent:

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

   Con Helm, el nombre suele ser `datadog-cluster-agent`, o `<RELEASE_NAME>-datadog-cluster-agent` si el nombre de su release no contiene `datadog`. Con el Operator, el nombre es `<DATADOGAGENT_NAME>-cluster-agent`, por ejemplo, `datadog-cluster-agent`.

1. Cree un archivo llamado `datadog-kubernetes-actions-extra.yaml` con el siguiente contenido, reemplazando `<SERVICE_ACCOUNT>` y `<NAMESPACE>` con sus valores:

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-kubernetes-actions-extra
   rules:
     - apiGroups: ["apps"]
       resources: ["replicasets"]
       verbs: ["get", "list"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-kubernetes-actions-extra
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-kubernetes-actions-extra
   subjects:
     - kind: ServiceAccount
       name: <SERVICE_ACCOUNT>
       namespace: <NAMESPACE>
   ```

1. Aplique el archivo:

   ```bash
   kubectl apply -f datadog-kubernetes-actions-extra.yaml
   ```

### Eliminar la configuración de versiones anteriores {#remove-configuration-for-earlier-versions}

Helm chart 3.228.0 a 3.264.x y Operator 1.29.0 a 1.31.x necesitan configuraciones que las versiones posteriores no requieren. Después de actualizar a Helm chart 3.265.0 o posterior, o a Operator 1.32.0 o posterior, complete estos pasos:

1. Actualice su archivo `values.yaml` o manifiesto `DatadogAgent` para que coincida con las instrucciones de su nueva versión.
1. Elimine la configuración que la nueva versión no necesita:
   - **Helm**: Si agregó `clusterAgent.privateActionRunner.enabled: true` solo para Kubernetes Actions, elimínelo. `datadog.kubernetesActions.enabled: true` habilita el Private Action Runner.
   - **Operator**: Elimine las anotaciones `cluster-agent.datadoghq.com/private-action-runner-enabled` y `cluster-agent.datadoghq.com/private-action-runner-configdata`.
1. Elimine el ClusterRole y el ClusterRoleBinding de reversión, que la nueva versión ya no necesita:

   ```bash
   kubectl delete clusterrolebinding datadog-kubernetes-actions-extra
   kubectl delete clusterrole datadog-kubernetes-actions-extra
   ```

El Cluster Agent conserva su secreto `datadog-private-action-runner-identity`, por lo que no necesita volver a registrarse.

## Configuración opcional {#optional-configuration}

### Deshabilitar el canal de entrega de Remote Configuration {#disable-the-remote-configuration-delivery-channel}

Puede dejar de enviar acciones a través de Remote Configuration. Las acciones entonces utilizan solo el Private Action Runner. Remote Configuration permanece habilitada para el Cluster Agent.

Esta opción requiere Cluster Agent 7.86.0 o posterior, y Helm chart 3.265.0 o posterior u Operator 1.32.0 o posterior. En Cluster Agent 7.84.x y 7.85.x, Remote Configuration siempre es un segundo canal de entrega y no puede deshabilitarlo.

- **Helm**: Establezca `datadog.kubernetesActions.communication.remoteConfiguration.enabled: false`.
- **Operator**: Establezca `spec.features.kubernetesActions.communication.remoteConfiguration.enabled: false`.

### Otorgar permiso para ver manifiestos de ConfigMap {#grant-permission-to-view-configmap-manifests}

Para permitir que los usuarios vean el manifiesto completo de un ConfigMap, el Cluster Agent necesita leer ConfigMaps. Este permiso le da al Cluster Agent acceso de lectura a todos los ConfigMaps en el clúster. Complete estos pasos solo si sus usuarios necesitan ver las claves y valores de ConfigMap.

1. Encuentre el nombre de la cuenta de servicio del Cluster Agent:

   ```bash
   kubectl -n <NAMESPACE> get deploy -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{.items[0].spec.template.spec.serviceAccountName}'
   ```

1. Cree un archivo llamado `datadog-kubernetes-actions-configmaps.yaml` con el siguiente contenido, reemplazando `<SERVICE_ACCOUNT>` y `<NAMESPACE>` con sus valores:

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-kubernetes-actions-configmaps
   rules:
     - apiGroups: [""]
       resources: ["configmaps"]
       verbs: ["get"]
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-kubernetes-actions-configmaps
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-kubernetes-actions-configmaps
   subjects:
     - kind: ServiceAccount
       name: <SERVICE_ACCOUNT>
       namespace: <NAMESPACE>
   ```

1. Aplique el archivo:

   ```bash
   kubectl apply -f datadog-kubernetes-actions-configmaps.yaml
   ```

## Verifique la configuración {#verify-the-setup}

1. Verifique que el Cluster Agent se haya reiniciado con la versión 7.84.0 o posterior y que se esté ejecutando:

   ```bash
   kubectl -n <NAMESPACE> get pods -l app.kubernetes.io/component=cluster-agent \
     -o jsonpath='{range .items[*]}{.metadata.name}{"  "}{.spec.containers[0].image}{"  "}{.status.phase}{"\n"}{end}'
   ```

1. Verifique que el Cluster Agent se haya registrado en Datadog. El secreto de credenciales aparece 1-2 minutos después de que el Cluster Agent se inicia:

   ```bash
   kubectl -n <NAMESPACE> get secret datadog-private-action-runner-identity
   ```

1. Verifique que Kubernetes Actions esté habilitado:

   ```bash
   kubectl -n <NAMESPACE> logs -l app.kubernetes.io/component=cluster-agent --tail=-1 | grep -i kubeactions
   ```

   La salida incluye `Starting kubeactions component`.

1. (Opcional) En Datadog, vaya a [{{< ui >}}Private Action Runners{{< /ui >}}][9] y busque su clúster. Su nombre de runner tiene el formato `<CLUSTER_NAME>-<DATE><TIME>`, por ejemplo, `prod-us1-20261026132607`.

1. Ejecute una acción de prueba. En [Kubernetes Explorer][1], elimine un pod desechable que tenga una etiqueta `team` para uno de sus equipos.

   El estado de la acción cambia de **Pending** a **Received** a **Completed**, generalmente en unos pocos segundos. Kubernetes luego crea un pod de reemplazo.

## Ejecutar una acción {#run-an-action}

1. En [Kubernetes Explorer][1], haga clic en un recurso para abrir su panel lateral.
1. Haga clic en la acción que desea ejecutar.
1. Revise el estado de la acción. Cambia de **Pending** a **Received** a **Completed**.

### Ver el manifiesto completo de un ConfigMap {#view-the-full-manifest-of-a-configmap}

Para limitar el riesgo de almacenar datos confidenciales en Datadog, el Agent solo recopila metadatos de ConfigMap. El Agent elimina los campos `data`, `binaryData` y `managedFields` en su clúster antes de enviar el ConfigMap a Datadog. Para ver las claves y los valores de un ConfigMap, solicite el manifiesto completo al Cluster Agent. El Cluster Agent necesita permiso para leer ConfigMaps. Consulte la sección [Otorgar permiso para ver manifiestos de ConfigMap](#grant-permission-to-view-configmap-manifests).

Ver el manifiesto completo es una acción de Kubernetes independiente. Utiliza los mismos permisos y comprobaciones de equipo que las otras acciones.

Para ver el manifiesto completo de un ConfigMap:

1. En [Kubernetes Explorer][1], haga clic en un ConfigMap para abrir su panel lateral.
1. Haga clic en la pestaña {{< ui >}}YAML{{< /ui >}}.
1. Haga clic en {{< ui >}}View Full Manifest{{< /ui >}}.

Si {{< ui >}}View Full Manifest{{< /ui >}} no está disponible, coloque el cursor sobre él para ver los permisos que necesita.

## Solución de problemas {#troubleshooting}

| Problema | Causa | Solución |
| --- | --- | --- |
| Una acción no está disponible en Kubernetes Explorer. | El usuario no tiene los permisos necesarios o no es miembro del equipo propietario del recurso. | Coloque el cursor sobre la acción para ver los permisos que requiere. Consulte la sección [Crear un rol con los permisos de Kubernetes Actions](#create-a-role-with-the-kubernetes-actions-permissions). |
| Los permisos de Kubernetes Actions no aparecen en el editor de roles. | Kubernetes Actions no está habilitado para su organización. | [Regístrese para la vista previa][10]. |
| Una acción falla con `permission denied: failed to retrieve resource team tag: no pod found matching query` o `no deployment found`. | Datadog no ha recibido el recurso. El Datadog Agent no se está ejecutando en ese nodo o el recurso es nuevo. | Verifique que el Datadog Agent se ejecute en cada nodo. Espere unos minutos y vuelva a ejecutar la acción. |
| Una acción falla con `permission denied: resource has no team tags`. | El recurso no tiene una etiqueta `team`. | Agregue una etiqueta `team` y espere unos minutos. Consulte la sección [Etiquete sus recursos con un equipo](#tag-your-resources-with-a-team). |
| Una acción falla con `permission denied: user is not a member of team(s)`. | El usuario no pertenece al equipo asignado al recurso. | Agregue al usuario al equipo en la organización donde ejecuta la acción, o corrija la etiqueta `team` en el recurso. |
| El Cluster Agent se reinicia con `remote config is a required dependency for kubeactions`. | Remote Configuration está deshabilitada. | Habilite Remote Configuration. |
| El secreto `datadog-private-action-runner-identity` no aparece. | La elección de líder está deshabilitada, el Cluster Agent es anterior a 7.84.0, o la anotación `private-action-runner-configdata` del Operator está incompleta. | Consulte los requisitos en la sección [Requisitos previos](#prerequisites). Para las versiones 1.29.0 a 1.31.x de Operator, copie la anotación exactamente. |
| Los registros del Cluster Agent no mencionan Kubernetes Actions. | El Cluster Agent es anterior a 7.84.0. | Actualice el Cluster Agent. |
| Las acciones permanecen en el estado **Pending**. | El Cluster Agent no está inscrito. | Complete los pasos 1 y 2 en la sección [Verificar la configuración](#verify-the-setup). |
| Una reversión falla con `forbidden`. | El Cluster Agent no puede leer ReplicaSets. | Actualice el Helm chart o el Operator, o siga los pasos en la sección [Otorgar el permiso de reversión](#grant-the-rollback-permission-earlier-versions-only). |
| La visualización del manifiesto completo de un ConfigMap falla con `forbidden`. | El Cluster Agent no puede leer los ConfigMaps. | Siga los pasos en la sección [Otorgar permiso para ver manifiestos de ConfigMap](#grant-permission-to-view-configmap-manifests). |
| Datadog rechaza una acción en un espacio de nombres como `kube-system`. | Kubernetes Actions no ejecuta acciones en recursos dentro de espacios de nombres protegidos. | Este comportamiento es normal. |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/overview
[2]: /es/actions/private_actions/
[3]: /es/remote_configuration/
[4]: /es/containers/monitoring/kubernetes_explorer/
[5]: /es/account_management/api-app-keys/#api-keys
[6]: /es/account_management/rbac/?tab=datadogapplication#custom-roles
[7]: /es/account_management/users/
[8]: /es/account_management/teams/
[9]: https://app.datadoghq.com/actions/private-action-runners
[10]: https://www.datadoghq.com/product-preview/kubernetes-actions/