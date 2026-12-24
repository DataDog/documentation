---
description: Ejecute bajo demanda un traceroute de Network Path desde un servidor
  con Datadog Agent mediante Network Path y un Private Action Runner.
further_reading:
- link: /network_monitoring/network_path/setup
  tag: Documentación
  text: Configure Network Path
- link: /actions/private_actions/
  tag: Documentación
  text: Private Action Runner
- link: /actions/private_actions/execution_policies/
  tag: Documentación
  text: Políticas de ejecución
is_beta: true
title: Pruebas bajo demanda
---
<div class="alert alert-info">Las pruebas bajo demanda en Network Path están en versión preliminar. Comuníquese con su representante de Datadog para solicitar acceso.</div>

## Descripción general {#overview}

Las pruebas bajo demanda le permiten ejecutar una prueba de Network Path desde un servidor de origen hasta un destino en cualquier momento. Úselas para verificar una ruta inmediatamente después de un cambio de red, como una regla de firewall o una actualización de enrutamiento. También puede usarlas para investigar un problema de conectividad a medida que ocurre.

Puede ejecutar una prueba bajo demanda desde la interfaz de usuario de Network Path. Las pruebas bajo demanda se ejecutan a través de un [Private Action Runner][1] en el Datadog Agent del servidor de origen.

## Requisitos previos {#prerequisites}

Para configurar y ejecutar pruebas bajo demanda, necesita:

- El Datadog Agent en el servidor de origen, que debe:
    - Cumplir con los [requisitos de Private Action Runner][2].
    - Usar una clave de API con la capacidad **Private Action Runner**. Consulte [Runners sin propietario][3] para obtener más información.
- Los siguientes permisos:
    - **Execution Groups Write** (`execution_groups_write`) para [crear la política de ejecución](#create-an-execution-policy).
    - **Network Path Test Run** (`network_path_test_run`) para ejecutar pruebas bajo demanda.
    - **Network Path Data Read** (`network_path_config_read`) para ver los resultados de las pruebas.

Para otorgar permisos, consulte [Permisos de roles de Datadog][6].

## Configuración {#setup}

Para configurar pruebas bajo demanda:

1. [Configure el Agent](#configure-the-agent) en cada servidor de origen.
1. [Cree una política de ejecución](#create-an-execution-policy) que permita a los usuarios ejecutar pruebas bajo demanda desde esos servidores.

### Configure el Agent {#configure-the-agent}

{{< tabs >}}
{{% tab "Linux" %}}

1. Habilite el módulo `system-probe` traceroute en `/etc/datadog-agent/system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. En `/etc/datadog-agent/datadog.yaml`, habilite el Private Action Runner y permita la acción Network Path:

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   Consulte [Cambiar la lista de permitidos][1] para obtener más detalles.

3. Reinicie el Agent para aplicar los cambios de configuración:

   ```shell
   sudo systemctl restart datadog-agent
   ```

[1]: /es/actions/private_actions/set_up_agent_based/?tab=linux#change-the-allowlist

{{% /tab %}}
{{% tab "Windows" %}}

1. Habilite el módulo de traceroute `system-probe` en `%ProgramData%\Datadog\system-probe.yaml` agregando lo siguiente:

   ```yaml
   traceroute:
     enabled: true
   ```

2. En `%ProgramData%\Datadog\datadog.yaml`, habilite el Private Action Runner y permita la acción Network Path:

   ```yaml
   private_action_runner:
     enabled: true
     ## Enroll as ownerless with an API key that has the Private Action Runner capability.
     api_key_only_enrollment: true
     actions_allowlist:
       - com.datadoghq.remoteaction.networks.runNetworkPath
   ```

   Consulte [Cambiar la lista de permitidos][1] para obtener más detalles.

3. Reinicie el Agent para aplicar los cambios de configuración. En un símbolo del sistema de PowerShell con privilegios elevados, ejecute:

   ```powershell
   Restart-Service -Force datadogagent
   ```

[1]: /es/actions/private_actions/set_up_agent_based/?tab=windows#change-the-allowlist

{{% /tab %}}
{{< /tabs >}}

Después de que el Agent se reinicie, el runner se registra en Datadog. Vaya a [{{< ui >}}Actions{{< /ui >}} > {{< ui >}}Private Action Runners{{< /ui >}}][4] y confirme que el runner para el servidor de origen aparezca en la lista.

### Cree una política de ejecución {#create-an-execution-policy}

[Cree una política de ejecución][5] que permita la acción `Run Network Path` y establezca **Targets** para los Agents en los servidores de origen. Otorgue acceso a los usuarios y equipos que ejecutan pruebas bajo demanda.

{{< img src="network_performance_monitoring/network_path/on_demand_execution_policy.png" alt="Formulario de política de ejecución con el efecto Allow, la acción Run network path, el destino hostname:auth-dotnet y la configuración de acceso." style="width:60%;" >}}

## Ejecute una prueba bajo demanda {#run-an-on-demand-test}

1. Abra una ruta en [Network Path][7].
2. Haga clic en {{< ui >}}Run Test Now{{< /ui >}}. Datadog ejecuta la prueba desde el servidor de origen de la ruta hasta su destino con el mismo protocolo y puerto.

   {{< img src="network_performance_monitoring/network_path/on_demand_run_test_now.png" alt="Vista de Network Path de la ruta desde auth-dotnet a 1.1.1.1, con el botón Run Test Now resaltado." style="width:100%;" >}}

3. Siga la ejecución en la pestaña {{< ui >}}Test Runs{{< /ui >}}. Cuando la ejecución se complete, haga clic en ella para ver su ruta salto a salto.

## Ver resultados {#view-results}

Los resultados de las pruebas bajo demanda aparecen en la pestaña {{< ui >}}Test Runs{{< /ui >}} de una ruta específica junto con sus otras ejecuciones de prueba.

{{< img src="network_performance_monitoring/network_path/on_demand_test_runs_tab.png" alt="Pestaña Test Runs para la ruta desde auth-dotnet a 1.1.1.1, que enumera tres ejecuciones Triggered con RTT, pérdida de paquetes, saltos y jitter." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/private_actions/
[2]: /es/actions/private_actions/set_up_agent_based/#prerequisites
[3]: /es/actions/private_actions/enroll_runner/#ownerless-runners
[4]: https://app.datadoghq.com/actions/private-action-runners
[5]: /es/actions/private_actions/execution_policies/#create-an-execution-policy
[6]: /es/account_management/rbac/permissions/
[7]: https://app.datadoghq.com/network/path