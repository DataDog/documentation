---
description: Implemente el Datadog Agent en dispositivos Windows para End User Device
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
title: Configure End User Device Monitoring en Windows
---
Existen dos formas de implementar el Datadog Agent en dispositivos Windows para End User Device Monitoring. Elija el método que se adapte a su entorno:

- **Instalación manual**: Ejecute un comando de PowerShell directamente en el dispositivo. Utilice este método para probar una sola máquina o para dispositivos que no están administrados por una solución de administración de dispositivos móviles (MDM).
- **Implementación mediante MDM**: Envíe el Agent a un conjunto de dispositivos Windows inscritos. Este ejemplo utiliza Microsoft Intune para implementar el Agent como una aplicación Win32 en segundo plano sin interacción en cada dispositivo.

<div class="alert alert-danger">El <code>infrastructure_mode: end_user_device</code> Esta configuración es obligatoria. Sin ella, el dispositivo no aparece en la vista End User Devices y se factura como un servidor.</div>

{{< tabs >}}
{{% tab "Instalación manual" %}}

Utilice este método para probar una sola máquina o para dispositivos que no están administrados por una solución MDM.

### Requisitos previos {#prerequisites}

- Acceso de administrador en el dispositivo Windows.
- Una clave de API de Datadog válida. Para obtener instrucciones, consulte [Claves de API y de aplicación][101].
- Windows 10 (64 bits) o Windows 11.
- PowerShell 5.1 o posterior.
- Una conexión a internet activa en el dispositivo.

### Instale el Agent {#install-the-agent}

1. En Datadog, navegue a [{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}Windows{{< /ui >}}][102].
1. Habilite {{< ui >}}Enable End User Device Monitoring{{< /ui >}}.
1. Haga clic en {{< ui >}}Select API Key{{< /ui >}} y elija una clave de API.
1. Copie el comando de instalación proporcionado que comienza con `[System.Net.ServicePointManager]::SecurityProtocol =`.
1. Haga clic derecho en el menú **Start** y seleccione **Windows PowerShell (Admin)** o **Terminal (Admin)**. Haga clic en **Yes** en el aviso de User Account Control.
1. Pegue y ejecute el comando en PowerShell. El script descarga el instalador, instala el Agent de forma silenciosa e inicia el servicio del Datadog Agent. La instalación tarda de dos a tres minutos.

### Verifique la instalación {#verify-the-installation}

Para confirmar que el Agent se está ejecutando, en Datadog, vaya a [**Infrastructure** > **End User Devices**][103]. Su dispositivo aparecerá en un plazo de 5-10 minutos. Si no aparece después de 10 minutos, verifique su clave de API y confirme que la configuración se guardó y que el Agent se reinició.

Alternativamente, ejecute el siguiente comando en PowerShell para verificar la instalación:

```powershell
& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status
```

En el resultado, confirme lo siguiente:
- La versión del Agent es 7.80 o posterior.
- **Status** es `Running`.
- `infrastructure_mode: end_user_device` está configurado.

[101]: /es/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows
[103]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "Implementación mediante MDM (ejemplo con Microsoft Intune)" %}}

Este método de ejemplo empaqueta el MSI del Datadog Agent y un script de configuración de PowerShell en una aplicación Win32 de Intune, la cual Intune envía a los dispositivos Windows inscritos en segundo plano. No se necesitan pasos manuales en cada dispositivo.

### Prepare el script de instalación y los archivos del paquete {#prepare-the-install-script-and-package-files}

Cree una carpeta de trabajo en su computadora, como `C:\DDPackage\`, y agregue los siguientes tres archivos:

- **El MSI del Datadog Agent.** [Descargue el MSI del Agent más reciente de Datadog][201] y colóquelo en la carpeta. El archivo tiene un nombre similar a `datadog-agent-7-latest.amd64.msi`.
- **`Install.ps1`.** Cree este archivo con el siguiente contenido, reemplazando el marcador de posición con su clave de API:

    ```powershell
    # Install.ps1 - Datadog Agent End User Device Monitoring (Intune Win32)

    $apiKey = "<YOUR_API_KEY>"
    $site   = "datadoghq.com"
    $msi    = Join-Path $PSScriptRoot 'datadog-agent-7-latest.amd64.msi'

    # Silent install - passes API key and site directly to the MSI
    $p = Start-Process msiexec.exe -PassThru -Wait -ArgumentList (
    '/qn', '/norestart',
    '/log', 'C:\Windows\SystemTemp\install-datadog.log',
    '/i', "`"$msi`"",
    "APIKEY=`"$apiKey`"",
    "SITE=`"$site`"",
    'DD_INFRASTRUCTURE_MODE="end_user_device"'
    )
    if ($p.ExitCode -ne 0) {
    Write-Host "msiexec failed with exit code $($p.ExitCode). Check the log at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
    exit 1
    }

    Write-Host 'Datadog Agent installation complete.'
    ```

    - If your Datadog site is not US1, update `$site` to match. For the list of sites, see [Datadog sites][202].

    - For production deployments, avoid hardcoding the API key in the script. Consider storing the key in an Intune Proactive Remediations environment variable, or deploy it separately using the Intune Win32 app SYSTEM context.

- **`Uninstall.ps1`.** Cree este archivo para una eliminación limpia:

    ```powershell
    # Uninstall.ps1 - Datadog Agent
    $productCode = (@(Get-ChildItem -Path "HKLM:SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" -Recurse) | Where {$_.GetValue("DisplayName") -like "Datadog Agent" }).PSChildName
    Write-Host "Uninstalling Datadog Agent $productCode"
    Start-Process msiexec -Wait -ArgumentList ('/log', 'C:\Windows\SystemTemp\uninstall-datadog.log', '/q', '/x', "$productCode", 'REBOOT=ReallySuppress')
    Write-Host 'Datadog Agent uninstalled.'
    ```

### Empaquete con Intune Content Prep Tool {#package-with-the-intune-content-prep-tool}

1. Descargue [Microsoft Win32 Content Prep Tool][203] (`IntuneWinAppUtil.exe`) si aún no la tiene.
1. Ejecute la herramienta desde PowerShell o el símbolo del sistema para empaquetar sus archivos:

   {{< code-block lang="powershell" >}}
IntuneWinAppUtil.exe `
  -c C:\DDPackage `
  -s Install.ps1 `
  -o C:\DDPackage\output
{{< /code-block >}}

   Esto crea `Install.intunewin` en `C:\DDPackage\output`. Cargue este paquete en Intune.

### Cree la aplicación Win32 en Intune {#create-the-win32-app-in-intune}

1. En [Microsoft Intune admin center][204], vaya a **Apps** > **All apps** y haga clic en **Add**.
1. Seleccione **Windows app (Win32)** como tipo de aplicación y haga clic en **Select**.
1. Cargue el paquete `Install.intunewin` y haga clic en **OK**.
1. Complete la pestaña **App information**:
   - **Name**: `Datadog Agent EUDM`
   - **Description**: Datadog Agent para End User Device Monitoring
   - **Publisher**: `Datadog`
1. En la pestaña **Program**, configure:
   - **Install command**: `powershell.exe -ExecutionPolicy Bypass -File Install.ps1`
   - **Uninstall command**: `powershell.exe -ExecutionPolicy Bypass -File Uninstall.ps1`
   - **Install behavior**: **System**
   - **Device restart behavior**: **No specific action**
1. En la pestaña **Detection rules**, seleccione **Manually configure detection rules** y agregue una regla de detección de **File**:
   - **Path**: `C:\Program Files\Datadog\Datadog Agent\bin`
   - **File or folder**: `agent.exe`
   - **Detection method**: **File or folder exists**
1. En la pestaña **Assignments**, asigne la aplicación a los grupos de dispositivos o usuarios a los que desea dirigirse. Use **Required** para enviar la aplicación en segundo plano sin la intervención del usuario.
1. Haga clic en **Review + create** y, a continuación, haga clic en **Create** para publicar la aplicación.

   Intune implementa aplicaciones Win32 mediante Intune Management Extension. El script se ejecuta en el contexto SYSTEM, por lo que tiene los privilegios necesarios para instalar el MSI y modificar `C:\ProgramData\Datadog\datadog.yaml`.

### Verifique la implementación {#verify-the-deployment}

Para confirmar que el Agent se instaló en un dispositivo, utilice uno de los siguientes métodos:

- En Intune, vaya a **Apps** > **All apps** > **Datadog Agent EUDM** y verifique el **Device install status**. Las instalaciones exitosas aparecen como **Installed**. Si un dispositivo muestra **Failed**, consulte `C:\ProgramData\Microsoft\IntuneManagementExtension\Logs\IntuneManagementExtension.log` para obtener detalles.
- En un dispositivo de destino, abra PowerShell y ejecute `& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status`. En la salida, confirme que **Status** sea `Running` y que `infrastructure_mode: end_user_device` esté configurado.
- En Datadog, vaya a [**Infrastructure** > **End User Devices**][205]. Los dispositivos inscritos aparecen entre 5 y 10 minutos después de que se inicie el Agent.

[201]: https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi
[202]: /es/getting_started/site/
[203]: https://github.com/microsoft/Microsoft-Win32-Content-Prep-Tool
[204]: https://intune.microsoft.com
[205]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## Configure Network Path {#set-up-network-path}

[Network Path][2] rastrea la ruta desde un dispositivo hasta un destino y muestra el salto donde se introduce la latencia o la pérdida de paquetes.

En el Agent 7.85 o posterior, cada dispositivo de usuario final ejecuta **pruebas dinámicas básicas** de forma predeterminada. El Agent selecciona hasta 20 destinos por hora del tráfico observado del dispositivo. La primera selección se ejecuta unos cinco minutos después de que se inicia el Agent, y las selecciones posteriores se ejecutan una vez por hora. No puede cambiar este intervalo.

Las pruebas dinámicas básicas se incluyen con EUDM:

- Siguen los [filtros de inclusión y exclusión][3] que usted configure.
- No aparecen en la página [Plan & Usage][4].
- No contribuyen al uso facturable.

Para versiones del Agent anteriores a la 7.85, consulte [Versiones anteriores del Agent](#earlier-agent-versions).

### Pruebas dinámicas básicas {#basic-dynamic-tests}

Se requiere el Agent 7.85 o posterior para las pruebas dinámicas básicas, con `infrastructure_mode: end_user_device` configurado.

El Agent habilita traceroute para las pruebas dinámicas básicas. Si `traceroute.enabled` está configurado como `false` en `%ProgramData%\Datadog\system-probe.yaml`, las pruebas dinámicas básicas no se ejecutan. Elimine esa configuración, o establézcala en `true`, y reinicie el Agent.

De forma predeterminada, las pruebas dinámicas básicas omiten los destinos que no tienen un nombre de dominio. Para incluir esos destinos, agregue lo siguiente a `%ProgramData%\Datadog\datadog.yaml`:

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### Filtrar destinos {#filter-destinations}

Los filtros controlan qué destinos observados son elegibles. Las pruebas dinámicas básicas seleccionan hasta 20 destinos por hora de entre los destinos que pasan estos filtros. Los filtros se aplican en orden, y un filtro posterior anula uno anterior.

Agregue filtros a `%ProgramData%\Datadog\datadog.yaml`:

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

Para conocer la sintaxis completa de los filtros, incluidos los rangos de IP y los comodines, consulte [Sintaxis de los filtros][3].

Reinicie el Agent después de guardar el archivo.

#### Confirme que las pruebas se estén ejecutando {#confirm-that-tests-are-running}

Aproximadamente cinco minutos después de que inicie el Agent, abra [Network Path][5]. Si no aparecen rutas, confirme que el Agent sea 7.85 o posterior, que los dispositivos tengan tráfico hacia un destino con un nombre de dominio y que sus filtros no excluyan ese destino.

#### Desactive las pruebas dinámicas básicas {#turn-off-basic-dynamic-tests}

Para detener las pruebas dinámicas básicas en un dispositivo, agregue lo siguiente a `%ProgramData%\Datadog\datadog.yaml` y reinicie el Agent:

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### Pruebas dinámicas completas {#full-dynamic-tests}

Las pruebas dinámicas completas monitorean las conexiones que observa [Cloud Network Monitoring][6]. Reemplazan las pruebas dinámicas básicas en ese dispositivo.

Las pruebas dinámicas completas se facturan como [Network Path tests][7] y aparecen en la página [Plan & Usage][4].

Se requiere el Agent 7.85 o posterior.

1. Habilite Cloud Network Monitoring en `%ProgramData%\Datadog\system-probe.yaml`:

   ```yaml
   network_config:
     enabled: true
   ```

2. Habilite las pruebas dinámicas en `%ProgramData%\Datadog\datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   Se aplican los mismos [filtros de inclusión y exclusión][3]. Para conocer la configuración de trabajadores, intervalo de prueba y tiempo de vida, consulte [Pruebas dinámicas][8]. Esos ajustes de intervalo se aplican solo a las pruebas dinámicas completas.

3. Reinicie el Agent.

### Pruebas programadas {#scheduled-tests}

Las pruebas programadas monitorean los puntos finales que usted enumera, como una API crítica o una aplicación SaaS.

Las pruebas programadas reemplazan las pruebas dinámicas básicas en ese dispositivo. Las pruebas programadas se facturan como [Network Path tests][7] y aparecen en la página [Plan & Usage][4].

1. Desactive las pruebas dinámicas básicas en `%ProgramData%\Datadog\datadog.yaml`:

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. Habilite traceroute en `%ProgramData%\Datadog\system-probe.yaml`:

   ```yaml
   traceroute:
     enabled: true
   ```

3. Cree `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml` y enumere cada destino:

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
| 7.74 a 7.84 | Las pruebas dinámicas desde el dispositivo se facturan como [Network Path tests][7]. Las pruebas dinámicas básicas no están disponibles. Actualice al Agent 7.85 o posterior para usar pruebas dinámicas básicas. |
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