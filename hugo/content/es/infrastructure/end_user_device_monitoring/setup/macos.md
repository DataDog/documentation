---
description: Implemente el Datadog Agent en dispositivos macOS para End User Device
  Monitoring.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: Documentación
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: Documentación
  text: Configure End User Device Monitoring
- link: /network_monitoring/network_path/
  tag: Documentación
  text: Network Path
title: Configure End User Device Monitoring en macOS
---
Existen dos formas de implementar el Datadog Agent en dispositivos macOS para End User Device Monitoring. Elija el método que se adapte a su entorno:

- **Instalación manual**: Ejecute un script de una línea directamente en el dispositivo. Ideal para probar una sola máquina o dispositivos que no están administrados por una solución de administración de dispositivos móviles (MDM).
- **Implementación mediante MDM**: Envíe el Agent a un conjunto de equipos Mac administrados. Este ejemplo utiliza una política de Jamf Pro y un script de shell para instalar el Agent en segundo plano sin interacción en cada dispositivo.

Independientemente del método, el instalador crea un usuario del sistema dedicado llamado `_dd-agent`. Esto permite que el Agent se ejecute como un servicio en segundo plano con los permisos del sistema adecuados. No necesita administrar este usuario.

<div class="alert alert-danger">El <code>infrastructure_mode: end_user_device</code> Esta configuración es obligatoria. Sin ella, el dispositivo no aparece en la vista End User Devices y se factura como un servidor.</div>

{{< tabs >}}
{{% tab "Instalación manual" %}}

Utilice este método para probar una sola máquina o para dispositivos que no están administrados por una solución MDM.

### Requisitos previos {#prerequisites}

- Acceso de administrador (`sudo`) en la Mac.
- Una clave de API de Datadog válida. Para obtener instrucciones, consulte [Claves de API y de aplicación][101].
- macOS 11 o posterior.
- Una conexión a internet activa en el dispositivo.

### Instale el Agent {#install-the-agent}

1. En Datadog, navegue a [{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}macOS{{< /ui >}}][102].
1. Habilite {{< ui >}}Enable End User Device Monitoring{{< /ui >}}.
1. Haga clic en {{< ui >}}Select API Key{{< /ui >}} y elija una clave de API.
1. Copie el comando de instalación proporcionado que comienza con `sudo DD_API_KEY=`.
1. Abra la Terminal, pegue el comando de instalación y ejecútelo. Ingrese su contraseña de Mac cuando se le solicite.

    El script instala el Agent, crea el usuario del sistema `_dd-agent` y registra el Agent como un demonio de inicio en segundo plano. La instalación tarda de uno a dos minutos.

### Verifique la instalación {#verify-the-installation}

Para confirmar que el Agent se está ejecutando, en Datadog, vaya a [**Infrastructure** > **End User Devices**][104]. Su dispositivo aparece en un plazo de 5 a 10 minutos. Si no aparece después de 10 minutos, verifique su clave de API, confirme la configuración y reinicie el Agent.

Alternativamente, ejecute el siguiente comando en la Terminal para verificar la instalación:

```shell
sudo datadog-agent status
```

En el resultado, confirme lo siguiente:
- La versión del Agent es 7.80 o posterior.
- **Status** es `Running`.
- `infrastructure_mode: end_user_device` está configurado.

[101]: /es/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=macos
[103]: /es/agent/supported_platforms/osx/#commands
[104]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "Implementación mediante MDM (ejemplo con Jamf Pro)" %}}

Este método de ejemplo utiliza una política de Jamf Pro y un script de shell para instalar y configurar el Datadog Agent en toda su flota de equipos Mac administrados, sin pasos manuales en cada dispositivo. El script realiza las mismas acciones que la instalación manual, pero se ejecuta en segundo plano cuando se activa la política.

Puede utilizar otros MDM; sin embargo, este procedimiento utiliza Jamf Pro como ejemplo.

### Prerequisites {#prerequisites-1}

- Acceso a la consola de administración de Jamf Pro.
- Una clave de API de Datadog válida. Para obtener instrucciones, consulte [Claves de API y de aplicación][201].
- Dispositivos con macOS 11 o posterior.
- Dispositivos de destino inscritos en Jamf Pro con una conexión a internet activa.

### Cree el script de instalación en Jamf {#create-the-install-script-in-jamf}

1. En la consola de Jamf Pro, vaya a **Settings** > **Computer Management** > **Scripts** y haga clic en **New**.
1. Asigne un nombre al script, como `Datadog Agent EUDM`.
1. Pegue lo siguiente en el campo **Script**:

    ```shell
    #!/bin/zsh
    # Datadog Agent - End User Device Monitoring install script
    DD_API_KEY="$4"
    DD_SITE="datadoghq.com"

    DD_API_KEY="$DD_API_KEY" \
      DD_SITE="$DD_SITE" \
      DD_INFRASTRUCTURE_MODE="end_user_device" \
      bash -c "$(curl -L https://install.datadoghq.com/scripts/install_mac_os.sh)"

    echo "Datadog Agent installation complete."
    ```

    If your Datadog site is not US1, update `DD_SITE` to match. For the list of sites, see [Datadog sites][202].

1. Para evitar almacenar su clave de API en el cuerpo del script, pásela como un parámetro de script de Jamf. En la pestaña **Options**, etiquete el parámetro 4 como `DD_API_KEY`. El script lee este valor desde `$4` y usted ingresa la clave real cuando [crea la política](#create-the-jamf-policy) en el siguiente paso.

    El script de instalación se ejecuta como root a través de Jamf, lo que proporciona los permisos necesarios para instalar el Agent y crear el usuario del sistema `_dd-agent` sin interacción del usuario.

### Cree la política de Jamf {#create-the-jamf-policy}

1. Vaya a **Computers** > **Policies** y haga clic en **New**.
1. En la pestaña **General**:
   - Asigne un nombre a la política, como `Deploy Datadog Agent EUDM`.
   - Establezca **Execution Frequency** en **Once per computer**.
   - Seleccione el activador que desee. **Enrollment Complete** y **Recurring Check-In** son opciones comunes para la implementación en segundo plano.
1. Haga clic en el payload **Scripts** y agregue el script que creó. Establezca **Priority** en **After** e ingrese su clave de API en el campo **Parameter 4**.
1. En la pestaña **Contexto**, agregue las computadoras, grupos o grupos inteligentes que deben recibir el Agent.
1. Haga clic en **Guardar**. Los dispositivos incluidos en el contexto reciben la política en su próximo registro y el Agent se instala en segundo plano.

### Verifique la implementación {#verify-the-deployment}

Para confirmar que el Agent se instaló en un dispositivo, utilice uno de los siguientes métodos:

- En la vista de detalles de la política, haga clic en **Logs** para ver qué dispositivos ejecutaron la política y si el script finalizó con un código `0` (éxito).
- Utilice SSH para conectarse a un dispositivo de destino y ejecute `datadog-agent status`. En el resultado, confirme que **Status** sea `Running` y que `infrastructure_mode: end_user_device` esté configurado.
- En Datadog, vaya a [**Infrastructure** > **End User Devices**][203]. Los dispositivos inscritos aparecen dentro de 5 a 10 minutos después de que se inicia el Agent.

[201]: /es/account_management/api-app-keys/
[202]: /es/getting_started/site/
[203]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## Configure Network Path {#set-up-network-path}

[Network Path][2] rastrea la ruta desde un dispositivo hasta un destino y muestra el salto donde se introduce latencia o pérdida de paquetes.

En Agent 7.85 o posterior, cada dispositivo de usuario final ejecuta **pruebas dinámicas básicas** de forma predeterminada. El Agent selecciona hasta 20 destinos por hora del tráfico observado del dispositivo. La primera selección se ejecuta unos cinco minutos después de que se inicia el Agent, y las selecciones posteriores se ejecutan una vez por hora. No puede cambiar este intervalo.

Las pruebas dinámicas básicas se incluyen con End User Device Monitoring:

- Siguen los [filtros de inclusión y exclusión][3] que configure.
- No aparecen en la página [Plan & Usage][4].
- No contribuyen al uso facturable.

Para versiones de Agent anteriores a la 7.85, consulte [Versiones anteriores de Agent](#earlier-agent-versions).

### Pruebas dinámicas básicas {#basic-dynamic-tests}

Se requiere Agent 7.85 o posterior para las pruebas dinámicas básicas, con `infrastructure_mode: end_user_device` configurado.

El Agent habilita traceroute para las pruebas dinámicas básicas. Si `traceroute.enabled` está configurado como `false` en `/opt/datadog-agent/etc/system-probe.yaml`, las pruebas dinámicas básicas no se ejecutan. Elimine esa configuración o establézcala en `true` y reinicie el Agent.

De forma predeterminada, las pruebas dinámicas básicas omiten los destinos que no tienen un nombre de dominio. Para incluir esos destinos, agregue lo siguiente a `/opt/datadog-agent/etc/datadog.yaml`:

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### Filtrar destinos {#filter-destinations}

Los filtros controlan qué destinos observados son elegibles. Las pruebas dinámicas básicas seleccionan hasta 20 destinos por hora de los destinos que pasan estos filtros. Los filtros se aplican en orden y un filtro posterior anula uno anterior.

Agregue filtros a `/opt/datadog-agent/etc/datadog.yaml`:

```yaml
network_path:
  collector:
    filters:
      # Exclude a domain, then include one host within it.
      - match_domain: '*.example.com'
        type: exclude
      - match_domain: 'api.example.com'
        type: include
```

Para conocer la sintaxis completa de los filtros, incluidos los rangos de IP y los comodines, consulte [Sintaxis de filtro][3].

Reinicie el Agent después de guardar el archivo.

#### Confirmar que las pruebas se están ejecutando {#confirm-that-tests-are-running}

Aproximadamente cinco minutos después de que se inicie el Agent, abra [Network Path][5]. Si no aparecen rutas, confirme que el Agent sea la versión 7.85 o posterior, que los dispositivos tengan tráfico hacia un destino con un nombre de dominio y que sus filtros no excluyan ese destino.

#### Desactivar pruebas dinámicas básicas {#turn-off-basic-dynamic-tests}

Para detener las pruebas dinámicas básicas en un dispositivo, agregue lo siguiente a `/opt/datadog-agent/etc/datadog.yaml` y reinicie el Agent:

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### Pruebas dinámicas completas {#full-dynamic-tests}

Las pruebas dinámicas completas monitorean las conexiones que observa [Cloud Network Monitoring][6]. Reemplazan las pruebas dinámicas básicas en ese dispositivo.

Las pruebas dinámicas completas se facturan como [Pruebas de Network Path][7] y aparecen en la página [Plan & Usage][4].

Se requiere el Agent 7.85 o posterior.

1. Habilite Cloud Network Monitoring en `/opt/datadog-agent/etc/system-probe.yaml`:

   ```yaml
   network_config:
     enabled: true
   ```

2. Habilite las pruebas dinámicas en `/opt/datadog-agent/etc/datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   Se aplican los mismos [filtros de inclusión y exclusión][3]. Para conocer las configuraciones de workers, del intervalo de prueba y del tiempo de vida, consulte [Pruebas dinámicas][8]. Esas configuraciones de intervalo se aplican solo a las pruebas dinámicas completas.

3. Reinicie el Agent.

### Pruebas programadas {#scheduled-tests}

Las pruebas programadas monitorean los puntos de conexión que usted enumera, como una API crítica o una aplicación SaaS.

Las pruebas programadas reemplazan las pruebas dinámicas básicas en ese dispositivo. Las pruebas programadas se facturan como [Pruebas de Network Path][7] y aparecen en la página [Plan & Usage][4].

1. Desactive las pruebas dinámicas básicas en `/opt/datadog-agent/etc/datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. Habilite traceroute en `/opt/datadog-agent/etc/system-probe.yaml`:

   ```yaml
   traceroute:
     enabled: true
   ```

3. Cree `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml` y enumere cada destino:

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   Para configuraciones opcionales como tiempo de espera y etiquetas, consulte [Pruebas programadas][9].

4. Reinicie el Agent.

### Versiones anteriores del Agent {#earlier-agent-versions}

| Versión del Agent | Network Path en el dispositivo |
| --- | --- |
| 7.85 o posterior | Las pruebas dinámicas básicas seleccionan hasta 20 destinos por hora. Estas pruebas no se facturan y no aparecen en la página Plan & Usage. |
| 7.74 a 7.84 | Las pruebas dinámicas desde el dispositivo se facturan como [Pruebas de Network Path][7]. Las pruebas dinámicas básicas no están disponibles. Actualice al Agent 7.85 o posterior para usar pruebas dinámicas básicas. |
| 7.73 o anterior | El tráfico de Network Path desde el dispositivo no se factura. |

## Solución de problemas {#troubleshooting}

Para conocer los pasos detallados, consulte [Solución de problemas del Agent][1].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/troubleshooting/
[2]: /es/network_monitoring/network_path/
[3]: /es/network_monitoring/network_path/setup/#filter-syntax
[4]: /es/account_management/plan_and_usage/
[5]: https://app.datadoghq.com/network/path
[6]: /es/network_monitoring/cloud_network_monitoring/
[7]: https://www.datadoghq.com/pricing/?product=network-monitoring
[8]: /es/network_monitoring/network_path/setup/#dynamic-tests
[9]: /es/network_monitoring/network_path/setup/#scheduled-tests