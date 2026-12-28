---
description: Déployez le Datadog Agent sur les appareils Windows pour End User Device
  Monitoring.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: Documentation
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: Documentation
  text: Configurez End User Device Monitoring
- link: /network_monitoring/network_path/
  tag: Documentation
  text: Network Path
title: Configurer End User Device Monitoring sur Windows
---
Il existe deux manières de déployer le Datadog Agent sur les appareils Windows pour End User Device Monitoring. Choisissez la méthode adaptée à votre environnement :

- **Installation manuelle** : exécutez une commande PowerShell directement sur l'appareil. Utilisez cette méthode pour tester une seule machine ou pour les appareils qui ne sont pas gérés par une solution de gestion des appareils mobiles (MDM).
- **Déploiement MDM** : déployez l'Agent sur un parc d'appareils Windows inscrits. Cet exemple utilise Microsoft Intune pour déployer l'Agent en tant qu'application Win32 en arrière-plan, sans intervention sur chaque appareil.

<div class="alert alert-danger">La <code>infrastructure_mode: end_user_device</code> Ce paramètre est obligatoire. Sans lui, l'appareil n'apparaît pas dans la vue End User Devices et est facturé en tant que host.</div>

{{< tabs >}}
{{% tab "Installation manuelle" %}}

Utilisez cette méthode pour tester une seule machine ou pour les appareils qui ne sont pas gérés par une solution MDM.

### Prérequis {#prerequisites}

- Accès administrateur sur l'appareil Windows.
- Une clé d'API Datadog valide. Pour obtenir des instructions, consultez [API and Application Keys][101].
- Windows 10 (64 bits) ou Windows 11.
- PowerShell 5.1 ou version ultérieure.
- Une connexion Internet active sur l'appareil.

### Installer l'Agent {#install-the-agent}

1. Dans Datadog, accédez à [{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}Windows{{< /ui >}}][102].
1. Activez {{< ui >}}Enable End User Device Monitoring{{< /ui >}}.
1. Cliquez sur {{< ui >}}Select API Key{{< /ui >}} et choisissez une clé d'API.
1. Copiez la commande d'installation fournie commençant par `[System.Net.ServicePointManager]::SecurityProtocol =`.
1. Faites un clic droit sur le menu **Start** et sélectionnez **Windows PowerShell (Admin)** ou **Terminal (Admin)**. Cliquez sur **Yes** dans l'invite de contrôle de compte d'utilisateur.
1. Collez et exécutez la commande dans PowerShell. Le script télécharge le programme d'installation, installe l'Agent en mode silencieux et démarre le service Datadog Agent. L'installation prend deux à trois minutes.

### Vérifier l'installation {#verify-the-installation}

Pour confirmer que l'Agent est en cours d'exécution, dans Datadog, accédez à [**Infrastructure** > **End User Devices**][103]. Votre appareil apparaîtra dans un délai de 5 à 10 minutes. S'il n'apparaît pas après 10 minutes, vérifiez votre clé d'API et confirmez que la configuration a été enregistrée et que l'Agent a été redémarré.

Vous pouvez également exécuter la commande suivante dans PowerShell pour vérifier l'installation :

```powershell
& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status
```

Dans la sortie, confirmez les points suivants :
- La version de l'Agent est 7.80 ou ultérieure.
- **Status** est `Running`.
- `infrastructure_mode: end_user_device` est défini.

[101]: /fr/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=windows
[103]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "Déploiement MDM (exemple avec Microsoft Intune)" %}}

Cet exemple regroupe le MSI du Datadog Agent et un script de configuration PowerShell dans une application Win32 Intune, qu'Intune déploie en arrière-plan sur les appareils Windows inscrits. Aucune étape manuelle n'est nécessaire sur chaque appareil.

### Préparer le script d'installation et les fichiers de package {#prepare-the-install-script-and-package-files}

Créez un dossier de travail sur votre ordinateur, tel que `C:\DDPackage\`, et ajoutez les trois fichiers suivants :

- **Le MSI du Datadog Agent.** [Téléchargez le dernier MSI de l'Agent depuis Datadog][201] et placez-le dans le dossier. Le nom du fichier ressemble à `datadog-agent-7-latest.amd64.msi`.
- **`Install.ps1`.** Créez ce fichier avec le contenu suivant, en remplaçant l'espace réservé par votre clé d'API :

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

- **`Uninstall.ps1`.** Créez ce fichier pour une suppression propre :

    ```powershell
    # Uninstall.ps1 - Datadog Agent
    $productCode = (@(Get-ChildItem -Path "HKLM:SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall" -Recurse) | Where {$_.GetValue("DisplayName") -like "Datadog Agent" }).PSChildName
    Write-Host "Uninstalling Datadog Agent $productCode"
    Start-Process msiexec -Wait -ArgumentList ('/log', 'C:\Windows\SystemTemp\uninstall-datadog.log', '/q', '/x', "$productCode", 'REBOOT=ReallySuppress')
    Write-Host 'Datadog Agent uninstalled.'
    ```

### Empaqueter avec l'outil de préparation de contenu Intune {#package-with-the-intune-content-prep-tool}

1. Téléchargez le [Microsoft Win32 Content Prep Tool][203] (`IntuneWinAppUtil.exe`) si vous ne l'avez pas déjà.
1. Exécutez l'outil depuis PowerShell ou l'invite de commande pour empaqueter vos fichiers :

   {{< code-block lang="powershell" >}}
IntuneWinAppUtil.exe `
  -c C:\DDPackage `
  -s Install.ps1 `
  -o C:\DDPackage\output
{{< /code-block >}}

   Ceci crée `Install.intunewin` dans `C:\DDPackage\output`. Importez ce package dans Intune.

### Créer l'application Win32 dans Intune {#create-the-win32-app-in-intune}

1. Dans le [centre d'administration Microsoft Intune][204], accédez à **Apps** > **All apps** et cliquez sur **Add**.
1. Sélectionnez **Windows app (Win32)** comme type d'application et cliquez sur **Select**.
1. Importez le package `Install.intunewin` et cliquez sur **OK**.
1. Remplissez l'onglet **App information** :
   - **Name** : `Datadog Agent EUDM`
   - **Description** : Datadog Agent pour End User Device Monitoring
   - **Publisher** : `Datadog`
1. Dans l'onglet **Program**, définissez :
   - **Install command** : `powershell.exe -ExecutionPolicy Bypass -File Install.ps1`
   - **Uninstall command** : `powershell.exe -ExecutionPolicy Bypass -File Uninstall.ps1`
   - **Install behavior** : **System**
   - **Device restart behavior** : **No specific action**
1. Dans l'onglet **Detection rules**, sélectionnez **Manually configure detection rules** et ajoutez une règle de détection de type **File** :
   - **Path** : `C:\Program Files\Datadog\Datadog Agent\bin`
   - **File or folder** : `agent.exe`
   - **Detection method** : **File or folder exists**
1. Dans l'onglet **Assignments**, affectez l'application aux groupes d'appareils ou aux utilisateurs que vous souhaitez cibler. Utilisez **Required** pour déployer l'application en arrière-plan sans intervention de l'utilisateur.
1. Cliquez sur **Review + create**, puis cliquez sur **Create** pour publier l'application.

   Intune déploie des applications Win32 à l'aide de l'extension de gestion Intune. Le script s'exécute dans le contexte SYSTEM, il dispose donc des privilèges nécessaires pour installer le MSI et modifier `C:\ProgramData\Datadog\datadog.yaml`.

### Vérifier le déploiement {#verify-the-deployment}

Pour confirmer que l'Agent est installé sur un appareil, utilisez l'une des méthodes suivantes :

- Dans Intune, accédez à **Apps** > **All apps** > **Datadog Agent EUDM** et vérifiez le **Device install status**. Les installations réussies apparaissent sous la mention **Installed**. Si un appareil affiche **Failed**, consultez `C:\ProgramData\Microsoft\IntuneManagementExtension\Logs\IntuneManagementExtension.log` pour plus de détails.
- Sur un appareil cible, ouvrez PowerShell et exécutez `& "C:\Program Files\Datadog\Datadog Agent\bin\agent.exe" status`. Dans la sortie, confirmez que **Status** est `Running` et que `infrastructure_mode: end_user_device` est défini.
- Dans Datadog, accédez à [**Infrastructure** > **End User Devices**][205]. Les appareils inscrits apparaissent dans les 5 à 10 minutes suivant le démarrage de l'Agent.

[201]: https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi
[202]: /fr/getting_started/site/
[203]: https://github.com/microsoft/Microsoft-Win32-Content-Prep-Tool
[204]: https://intune.microsoft.com
[205]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## Configurer Network Path {#set-up-network-path}

[Network Path][2] trace l'itinéraire d'un appareil vers une destination et indique le saut où la latence ou la perte de paquets est introduite.

Avec l'Agent version 7.85 ou ultérieure, chaque appareil d'utilisateur final exécute **des tests dynamiques de base** par défaut. L'Agent sélectionne jusqu'à 20 destinations par heure à partir du trafic observé de l'appareil. La première sélection s'exécute environ cinq minutes après le démarrage de l'Agent, et les sélections ultérieures s'exécutent une fois par heure. Vous ne pouvez pas modifier cet intervalle.

Des tests dynamiques de base sont inclus avec EUDM :

- Ils suivent les [filtres d'inclusion et d'exclusion][3] que vous configurez.
- Ils n'apparaissent pas sur la page [Plan & Usage][4].
- Ils ne contribuent pas à l'utilisation facturable.

Pour les versions de l'Agent antérieures à 7.85, consultez [Versions antérieures de l'Agent](#earlier-agent-versions).

### Tests dynamiques de base {#basic-dynamic-tests}

L'Agent version 7.85 ou ultérieure est requis pour les tests dynamiques de base, avec `infrastructure_mode: end_user_device` défini.

L'Agent active traceroute pour les tests dynamiques de base. Si `traceroute.enabled` est défini sur `false` dans `%ProgramData%\Datadog\system-probe.yaml`, les tests dynamiques de base ne s'exécutent pas. Supprimez ce paramètre, ou définissez-le sur `true`, et redémarrez l'Agent.

Par défaut, les tests dynamiques de base ignorent les destinations qui n'ont pas de nom de domaine. Pour inclure ces destinations, ajoutez ce qui suit à `%ProgramData%\Datadog\datadog.yaml` :

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### Filtrer les destinations {#filter-destinations}

Les filtres contrôlent quelles destinations observées sont éligibles. Les tests dynamiques de base sélectionnent jusqu'à 20 destinations par heure parmi celles qui passent ces filtres. Les filtres sont appliqués dans l'ordre, et un filtre ultérieur remplace un filtre précédent.

Ajoutez des filtres à `%ProgramData%\Datadog\datadog.yaml` :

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

Pour la syntaxe complète des filtres, y compris les plages IP et les caractères génériques, consultez [Syntaxe des filtres][3].

Redémarrez l'Agent après avoir enregistré le fichier.

#### Vérifier que les tests sont en cours d'exécution {#confirm-that-tests-are-running}

Environ cinq minutes après le démarrage de l'Agent, ouvrez [Network Path][5]. Si aucun chemin n'apparaît, vérifiez que l'Agent est en version 7.85 ou ultérieure, que les appareils échangent du trafic avec une destination dotée d'un nom de domaine et que vos filtres n'excluent pas cette destination.

#### Désactiver les tests dynamiques de base {#turn-off-basic-dynamic-tests}

Pour arrêter les tests dynamiques de base sur un appareil, ajoutez ce qui suit à `%ProgramData%\Datadog\datadog.yaml` et redémarrez l'Agent :

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### Tests dynamiques complets {#full-dynamic-tests}

Les tests dynamiques complets surveillent les connexions que [Cloud Network Monitoring][6] observe. Ils remplacent les tests dynamiques de base sur cet appareil.

Les tests dynamiques complets sont facturés en tant que [tests Network Path][7] et apparaissent sur la page [Plan & Usage][4].

L'Agent version 7.85 ou ultérieure est requis.

1. Activez Cloud Network Monitoring dans `%ProgramData%\Datadog\system-probe.yaml` :

   ```yaml
   network_config:
     enabled: true
   ```

2. Activez les tests dynamiques dans `%ProgramData%\Datadog\datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   Les mêmes [filtres d'inclusion et d'exclusion][3] s'appliquent. Pour les paramètres des processus de travail, de l'intervalle de test et de la durée de vie, consultez [Tests dynamiques][8]. Ces paramètres d'intervalle s'appliquent uniquement aux tests dynamiques complets.

3. Redémarrez l'Agent.

### Tests planifiés {#scheduled-tests}

Les tests planifiés surveillent les points de terminaison que vous listez, tels qu'une API critique ou une application SaaS.

Les tests planifiés remplacent les tests dynamiques de base sur cet appareil. Les tests planifiés sont facturés en tant que [tests Network Path][7] et apparaissent sur la page [Plan & Usage][4].

1. Désactivez les tests dynamiques de base dans `%ProgramData%\Datadog\datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. Activez traceroute dans `%ProgramData%\Datadog\system-probe.yaml` :

   ```yaml
   traceroute:
     enabled: true
   ```

3. Créez `%ProgramData%\Datadog\conf.d\network_path.d\conf.yaml` et listez chaque destination :

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   Pour les paramètres optionnels tels que le délai d'attente et les balises, consultez [Tests planifiés][9].

4. Redémarrez l'Agent.

### Versions antérieures de l'Agent {#earlier-agent-versions}

| Version de l'Agent | Network Path sur l'appareil |
| --- | --- |
| 7.85 ou ultérieure | Les tests dynamiques de base sélectionnent jusqu'à 20 destinations par heure. Ces tests ne sont pas facturés et n'apparaissent pas sur la page Plan & Usage. |
| 7.74 à 7.84 | Les tests dynamiques depuis l'appareil sont facturés en tant que [tests Network Path][7]. Les tests dynamiques de base ne sont pas disponibles. Mettez l'Agent à niveau vers la version 7.85 ou une version ultérieure pour utiliser les tests dynamiques de base. |
| 7.73 ou antérieure | Le trafic Network Path depuis l'appareil n'est pas facturé. |

## Dépannage {#troubleshooting}

Pour des étapes détaillées, consultez [Dépannage de l'Agent][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/troubleshooting/
[2]: /fr/network_monitoring/network_path/
[3]: /fr/network_monitoring/network_path/setup/#filter-syntax
[4]: /fr/account_management/plan_and_usage/
[5]: https://app.datadoghq.com/network/path
[6]: /fr/network_monitoring/cloud_network_monitoring/
[7]: https://www.datadoghq.com/pricing/?product=network-monitoring
[8]: /fr/network_monitoring/network_path/setup/#dynamic-tests
[9]: /fr/network_monitoring/network_path/setup/#scheduled-tests