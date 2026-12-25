---
description: Configure Bits Maintenance verificando las conexiones de su organización
  e inscribiendo sus clústeres de Kubernetes.
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: Documentación
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: Documentación
  text: Campañas y planes de Bits Maintenance
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: Documentación
  text: Instrucciones y memorias de actualización de Bits Maintenance
- link: /actions/private_actions/
  tag: Documentación
  text: Private Actions
- link: /containers/monitoring/
  tag: Documentación
  text: Container Monitoring
title: Configurar Bits Maintenance
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="¡Únase a la vista previa!" >}}
Bits Maintenance está en versión preliminar. Utilice este formulario para solicitar acceso.
{{< /callout >}}

Para configurar [Bits Maintenance][1], verifique las conexiones de su organización e inscriba sus clústeres. También puede definir instrucciones de actualización específicas, crear un perfil operativo y configurar un orden de implementación para controlar cómo se ejecutan las actualizaciones. Para obtener capacidades adicionales, consulte [Configuración avanzada](#advanced-configuration-optional).

## Requisitos previos {#prerequisites}

Antes de comenzar la configuración de Bits Maintenance, asegúrese de que se cumplan los siguientes requisitos previos:

- Tiene [Container Monitoring][2] habilitado.
- En cada clúster que desee inscribir en Bits Maintenance:
    - El Datadog Agent está instalado.
    - [Kubernetes Explorer][6] está habilitado.

## Paso 1: Verifique las conexiones de configuración de la organización {#step-1-verify-organization-setup-connections}

1. Navegue a {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Organization Setup{{< /ui >}}.
1. Compruebe que las conexiones [{{< ui >}}Source code integration{{< /ui>}}][7] y [{{< ui >}}Bits Code{{< /ui>}}][8] estén configuradas correctamente.

## Paso 2: Inscriba los clústeres {#step-2-enroll-clusters}

Para usar Bits Maintenance, debe inscribir los clústeres que ya haya incorporado en Datadog.

Para inscribir clústeres:
1. Navegue a {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Cluster Enrollment{{< /ui>}}.
1. En la lista de clústeres, haga clic en la casilla de verificación junto a cada clúster que desee inscribir.
1. Haga clic en {{< ui >}}Enroll Selected{{< /ui>}}.

Después de inscribir un clúster, Bits Maintenance lo analiza para identificar las instalaciones de los proyectos de software compatibles. Bits vuelve a analizar periódicamente sus clústeres inscritos para conocer su inventario de software. También puede activar un nuevo análisis manualmente.

## Paso 3 (recomendado): Cree instrucciones de actualización {#step-3-recommended-create-upgrade-instructions}

Las instrucciones de actualización enseñan a Bits Maintenance a trabajar de la forma en que su organización ya lo hace. Siga los pasos en [Agregar instrucciones de actualización][15] en la página Upgrade Instructions and Memories.

## Paso 4 (recomendado): Cree un perfil operativo {#step-4-recommended-create-an-operational-profile}

Un perfil operativo determina si Bits Maintenance puede ejecutar un [plan][3] sin su aprobación. Sin un perfil operativo definido, debe aprobar cada plan antes de que Bits pueda ejecutarlo.

Para crear un perfil operativo:
1. Navegue a {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Operational Profile{{< /ui>}}.
1. Haga clic en {{< ui >}}Configure Profile{{< /ui>}}.
1. Complete el formulario, incluyendo la configuración de {{< ui >}}Labels{{< /ui>}} y {{< ui >}}Rules{{< /ui>}}.
1. Haga clic en {{< ui >}}Save Changes{{< /ui>}}.

## Paso 5 (opcional): Cree un orden de implementación {#step-5-optional-create-a-rollout-order}

Un orden de implementación define la secuencia en la que una [campaña de proyecto][4] despliega actualizaciones en sus clústeres. Puede establecer un orden de implementación como predeterminado.

Para crear un orden de implementación:
1. Navegue a {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Rollout Order{{< /ui>}}.
1. Haga clic en {{< ui >}}Create New Rollout Order{{< /ui>}}.
1. En el campo {{< ui >}}Name{{< /ui>}}, ingrese un nombre para el orden de implementación.
1. En el campo {{< ui >}}Group by tag{{< /ui>}}, seleccione una etiqueta de clúster.
    - Se muestran los valores de etiqueta correspondientes.
1. Arrastre los valores para establecer el orden de implementación deseado para los clústeres.
    - El {{< ui >}}Cluster assignment preview{{< /ui>}} muestra la secuencia en la que se despliegan los clústeres utilizando este orden de implementación.
1. Haga clic en {{< ui >}}Save Rollout Order{{< /ui>}}.

Después de crear un orden de implementación, puede seleccionarlo al [configurar una campaña de proyecto][5]. También puede crear un orden de implementación mientras configura la campaña.

## Configuración avanzada (opcional) {#advanced-configuration-optional}

Bits Maintenance funciona sin un Private Action Runner (PAR). Configure un PAR si desea que Bits Maintenance lea los recursos personalizados en sus clústeres, lo que le ayuda a detectar problemas de compatibilidad y cambios incompatibles en las definiciones de recursos personalizados (CRDs) durante las actualizaciones.

Para configurar un PAR para Bits Maintenance, complete las siguientes secciones en orden.

### Habilite Remote Configuration {#enable-remote-configuration}

Habilite [{{< ui >}}Remote Configuration{{< /ui>}}][9] para su organización.

### Habilite PAR en la clave de API del Agent {#enable-par-on-the-agents-api-key}

Para un nuevo PAR, utilice [inscripción sin propietario][10]. Habilite la capacidad **Private Action Runner** en la clave de API del Agent.

### Configure los permisos del Agent {#configure-agent-permissions}

El PAR necesita permisos de solo lectura para acceder a los objetos personalizados y las CRDs en sus clústeres.

Configure el runner en el Cluster Agent usando las instrucciones de [Helm][11] o [Datadog Operator][12]. Agregue las siguientes acciones a la lista de permitidos del runner. Conserve las acciones que ya utiliza.

- **Helm**: En `values.yaml`, edite `clusterAgent.privateActionRunner.actionsAllowlist`.
- **Datadog Operator**: En el manifiesto `DatadogAgent`, edite `private_action_runner.actions_allowlist` en la anotación `cluster-agent.datadoghq.com/private-action-runner-configdata`.

```yaml
- com.datadoghq.kubernetes.apiextensions.getCustomResourceDefinition
- com.datadoghq.kubernetes.apiextensions.listCustomResourceDefinition
- com.datadoghq.kubernetes.customresources.getCustomObject
- com.datadoghq.kubernetes.customresources.listCustomObject
- com.datadoghq.kubernetes.customresources.getClusterCustomObject
- com.datadoghq.kubernetes.customresources.listClusterCustomObject
```

[Aplique la configuración actualizada][13] a cada clúster donde utilice el runner.

### Modifique un PAR propio existente {#modify-an-existing-owned-par}

Si tiene un runner propio existente, otorgue a Bits Maintenance acceso a la conexión del clúster. Los runners sin propietario utilizan [Execution Policies][14] en su lugar, por lo que puede omitir esta sección.

Para cada clúster que desee inscribir en Bits Maintenance:

1. Navegue a {{< ui >}}Actions{{< /ui>}} > {{< ui >}}Actions Catalog{{< /ui>}} > {{< ui >}}Connections{{< /ui>}}.
1. Pase el cursor sobre la fila del clúster y luego haga clic en {{< ui >}}Edit{{< /ui>}}.
1. Dentro de {{< ui >}}Access{{< /ui>}}, haga clic en {{< ui >}}Edit Access{{< /ui>}}.
1. En {{< ui >}}Organization Access{{< /ui>}}, agregue la organización actual de Datadog como {{< ui >}}Editor{{< /ui>}}.
1. Haga clic en {{< ui >}}Save{{< /ui>}}.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_maintenance/
[2]: /es/containers/monitoring/
[3]: /es/bits_ai/bits_maintenance/campaigns_plans/#plans
[4]: /es/bits_ai/bits_maintenance/campaigns_plans/#project-campaigns-vs-cluster-campaigns
[5]: /es/bits_ai/bits_maintenance/campaigns_plans/#create-a-campaign
[6]: /es/containers/monitoring/kubernetes_explorer/#enable-kubernetes-explorer
[7]: /es/source_code/source-code-management/
[8]: /es/bits_ai/bits_code/setup/
[9]: /es/remote_configuration/#enable-remote-configuration
[10]: /es/actions/private_actions/enroll_runner/#ownerless-runners
[11]: /es/actions/private_actions/set_up_agent_based/?tab=kuberneteshelm#manual-installation
[12]: /es/actions/private_actions/set_up_agent_based/?tab=kubernetesoperator#manual-installation
[13]: /es/actions/private_actions/set_up_agent_based/#change-the-allowlist
[14]: /es/actions/execution_policies/
[15]: /es/bits_ai/bits_maintenance/instructions_memories/#add-upgrade-instructions