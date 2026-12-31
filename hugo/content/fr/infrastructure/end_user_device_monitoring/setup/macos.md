---
description: Déployez le Datadog Agent sur les appareils macOS pour End User Device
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
title: Configurer End User Device Monitoring sur macOS
---
Il existe deux façons de déployer le Datadog Agent sur les appareils macOS pour End User Device Monitoring. Choisissez la méthode adaptée à votre environnement :

- **Installation manuelle** : exécutez un script d'une ligne directement sur l'appareil. Idéal pour tester une seule machine ou des appareils non gérés par une solution de gestion des appareils mobiles (MDM).
- **Déploiement MDM** : déployez l'Agent sur un parc de Mac gérés. Cet exemple utilise une politique Jamf Pro et un script shell pour installer l'Agent en arrière-plan sans interaction sur chaque appareil.

Quelle que soit la méthode, le programme d'installation crée un utilisateur système dédié nommé `_dd-agent`. Cela permet à l'Agent de s'exécuter en tant que service d'arrière-plan avec les autorisations système appropriées. Vous n'avez pas besoin de gérer cet utilisateur.

<div class="alert alert-danger">La <code>infrastructure_mode: end_user_device</code> Ce paramètre est obligatoire. Sans lui, l'appareil n'apparaît pas dans la vue End User Devices et est facturé en tant que host.</div>

{{< tabs >}}
{{% tab "Installation manuelle" %}}

Utilisez cette méthode pour tester une seule machine ou pour les appareils qui ne sont pas gérés par une solution MDM.

### Prérequis {#prerequisites}

- Accès administrateur (`sudo`) sur le Mac.
- Une clé d'API Datadog valide. Pour obtenir des instructions, consultez [API and Application Keys][101].
- macOS 11 ou version ultérieure.
- Une connexion Internet active sur l'appareil.

### Installer l'Agent {#install-the-agent}

1. Dans Datadog, accédez à [{{< ui >}}Fleet Automation{{< /ui >}} > {{< ui >}}Install Agents{{< /ui >}} > {{< ui >}}macOS{{< /ui >}}][102].
1. Activez {{< ui >}}Enable End User Device Monitoring{{< /ui >}}.
1. Cliquez sur {{< ui >}}Select API Key{{< /ui >}} et choisissez une clé d'API.
1. Copiez la commande d'installation fournie commençant par `sudo DD_API_KEY=`.
1. Ouvrez le Terminal, collez la commande d'installation et exécutez-la. Saisissez votre mot de passe Mac lorsque vous y êtes invité.

    Le script installe l'Agent, crée l'utilisateur système `_dd-agent` et enregistre l'Agent en tant que démon de lancement en arrière-plan. L'installation prend une à deux minutes.

### Vérifier l'installation {#verify-the-installation}

Pour confirmer que l'Agent est en cours d'exécution, dans Datadog, accédez à [**Infrastructure** > **End User Devices**][104]. Votre appareil apparaît dans un délai de 5 à 10 minutes. S'il n'apparaît pas après 10 minutes, vérifiez votre clé d'API, confirmez la configuration et redémarrez l'Agent.

Vous pouvez également exécuter la commande suivante dans le terminal pour vérifier l'installation :

```shell
sudo datadog-agent status
```

Dans la sortie, vérifiez les points suivants :
- L'Agent est en version 7.80 ou ultérieure.
- **Status** est `Running`.
- `infrastructure_mode: end_user_device` est défini.

[101]: /fr/account_management/api-app-keys/
[102]: https://app.datadoghq.com/fleet/install-agent/latest?platform=macos
[103]: /fr/agent/supported_platforms/osx/#commands
[104]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}

{{% tab "Déploiement MDM (exemple avec Jamf Pro)" %}}

Cet exemple utilise une politique Jamf Pro et un script shell pour installer et configurer le Datadog Agent sur votre parc de Mac gérés, sans intervention manuelle sur chaque appareil. Le script effectue les mêmes actions que l'installation manuelle, mais s'exécute en arrière-plan lorsque la politique est déclenchée.

Vous pouvez utiliser d'autres solutions MDM ; cependant, cette procédure utilise Jamf Pro comme exemple.

### Prérequis {#prerequisites-1}

- Accès à la console d'administration Jamf Pro.
- Une clé d'API Datadog valide. Pour obtenir des instructions, consultez [API and Application Keys][201].
- Appareils exécutant macOS 11 ou une version ultérieure.
- Appareils cibles inscrits dans Jamf Pro avec une connexion Internet active.

### Créer le script d'installation dans Jamf {#create-the-install-script-in-jamf}

1. Dans la console Jamf Pro, accédez à **Settings** > **Computer Management** > **Scripts** et cliquez sur **New**.
1. Donnez un nom au script, tel que `Datadog Agent EUDM`.
1. Collez ce qui suit dans le champ **Script** :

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

1. Pour éviter de stocker votre clé d'API dans le corps du script, transmettez-la en tant que paramètre de script Jamf. Dans l'onglet **Options**, attribuez au paramètre 4 le libellé `DD_API_KEY`. Le script lit cette valeur à partir de `$4`, et vous saisissez la clé réelle lorsque vous [créez la politique](#create-the-jamf-policy) à l'étape suivante.

    Le script d'installation s'exécute en tant que root via Jamf, ce qui fournit les autorisations nécessaires pour installer l'Agent et créer l'utilisateur système `_dd-agent` sans interaction de l'utilisateur.

### Créer la politique Jamf {#create-the-jamf-policy}

1. Accédez à **Computers** > **Policies** et cliquez sur **New**.
1. Dans l'onglet **General** :
   - Donnez un nom à la politique, tel que `Deploy Datadog Agent EUDM`.
   - Définissez **Execution Frequency** sur **Once per computer**.
   - Sélectionnez le déclencheur de votre choix. **Enrollment Complete** et **Recurring Check-In** sont des choix courants pour un déploiement en arrière-plan.
1. Cliquez sur la charge utile **Scripts** et ajoutez le script que vous avez créé. Définissez **Priority** sur **After** et saisissez votre clé d'API dans le champ **Parameter 4**.
1. Dans l'onglet **Périmètre**, ajoutez les ordinateurs, groupes ou groupes intelligents qui doivent recevoir l'Agent.
1. Cliquez sur **Save**. Les appareils inclus dans le périmètre reçoivent la politique lors de leur prochain enregistrement, et l'Agent s'installe en arrière-plan.

### Vérifier le déploiement {#verify-the-deployment}

Pour confirmer que l'Agent a été installé sur un appareil, utilisez l'une des méthodes suivantes :

- Dans la vue détaillée de la politique, cliquez sur **Logs** pour voir quels appareils ont exécuté la politique et si le script s'est terminé avec un code `0` (succès).
- Utilisez SSH pour vous connecter à un appareil cible et exécutez `datadog-agent status`. Dans la sortie, vérifiez que **Status** est `Running` et que `infrastructure_mode: end_user_device` est défini.
- Dans Datadog, accédez à [**Infrastructure** > **End User Devices**][203]. Les appareils inscrits apparaissent dans les 5 à 10 minutes suivant le démarrage de l'Agent.

[201]: /fr/account_management/api-app-keys/
[202]: /fr/getting_started/site/
[203]: https://app.datadoghq.com/end-user-devices

{{% /tab %}}
{{< /tabs >}}

## Configurer Network Path {#set-up-network-path}

[Network Path][2] trace l'itinéraire d'un appareil vers une destination et indique le saut où la latence ou la perte de paquets est introduite.

Avec l'Agent version 7.85 ou ultérieure, chaque appareil d'utilisateur final exécute **des tests dynamiques de base** par défaut. L'Agent sélectionne jusqu'à 20 destinations par heure à partir du trafic observé de l'appareil. La première sélection s'exécute environ cinq minutes après le démarrage de l'Agent, et les sélections ultérieures s'exécutent une fois par heure. Vous ne pouvez pas modifier cet intervalle.

Les tests dynamiques de base sont inclus avec End User Device Monitoring :

- Ils respectent les [filtres d'inclusion et d'exclusion][3] que vous configurez.
- Ils n'apparaissent pas sur la page [Plan & Usage][4].
- Ils ne sont pas pris en compte dans l'utilisation facturable.

Pour les versions de l'Agent antérieures à 7.85, consultez [Versions antérieures de l'Agent](#earlier-agent-versions).

### Tests dynamiques de base {#basic-dynamic-tests}

L'Agent 7.85 ou une version ultérieure est requis pour les tests dynamiques de base, avec `infrastructure_mode: end_user_device` défini.

L'Agent active traceroute pour les tests dynamiques de base. Si `traceroute.enabled` est défini sur `false` dans `/opt/datadog-agent/etc/system-probe.yaml`, les tests dynamiques de base ne s'exécutent pas. Supprimez ce paramètre, ou définissez-le sur `true`, puis redémarrez l'Agent.

Par défaut, les tests dynamiques de base ignorent les destinations qui n'ont pas de nom de domaine. Pour inclure ces destinations, ajoutez ce qui suit à `/opt/datadog-agent/etc/datadog.yaml` :

```yaml
network_path:
  collector:
    monitor_ip_without_domain: true
```

#### Filtrer les destinations {#filter-destinations}

Les filtres contrôlent quelles destinations observées sont éligibles. Les tests dynamiques de base sélectionnent jusqu'à 20 destinations par heure parmi celles qui répondent aux critères de ces filtres. Les filtres sont appliqués dans l'ordre, et un filtre ultérieur remplace un filtre précédent.

Ajoutez des filtres à `/opt/datadog-agent/etc/datadog.yaml` :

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

Pour la syntaxe complète des filtres, y compris les plages IP et les caractères génériques, consultez [Filter syntax][3].

Redémarrez l'Agent après avoir enregistré le fichier.

#### Confirmer que les tests sont en cours d'exécution {#confirm-that-tests-are-running}

Environ cinq minutes après le démarrage de l'Agent, ouvrez [Network Path][5]. Si aucun chemin n'apparaît, confirmez que l'Agent est en version 7.85 ou ultérieure, que les appareils ont du trafic vers une destination avec un nom de domaine et que vos filtres n'excluent pas cette destination.

#### Désactiver les tests dynamiques de base {#turn-off-basic-dynamic-tests}

Pour arrêter les tests dynamiques de base sur un appareil, ajoutez ce qui suit à `/opt/datadog-agent/etc/datadog.yaml` et redémarrez l'Agent :

```yaml
network_path:
  connections_monitoring:
    eudm_basic_tests_enabled: false
```

### Tests dynamiques complets {#full-dynamic-tests}

Les tests dynamiques complets surveillent les connexions observées par [Cloud Network Monitoring][6]. Ils remplacent les tests dynamiques de base sur cet appareil.

Les tests dynamiques complets sont facturés en tant que [Network Path tests][7] et apparaissent sur la page [Plan & Usage][4].

L'Agent doit être en version 7.85 ou ultérieure.

1. Activez Cloud Network Monitoring dans `/opt/datadog-agent/etc/system-probe.yaml` :

   ```yaml
   network_config:
     enabled: true
   ```

2. Activez les tests dynamiques dans `/opt/datadog-agent/etc/datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       enabled: true
   ```

   Les mêmes [filtres d'inclusion et d'exclusion][3] s'appliquent. Pour les paramètres des workers, de l'intervalle de test et de la durée de vie, consultez [Dynamic tests][8]. Ces paramètres d'intervalle s'appliquent uniquement aux tests dynamiques complets.

3. Redémarrez l'Agent.

### Tests planifiés {#scheduled-tests}

Les tests planifiés surveillent les points de terminaison que vous listez, tels qu'une API critique ou une application SaaS.

Les tests planifiés remplacent les tests dynamiques de base sur cet appareil. Les tests planifiés sont facturés en tant que [Network Path tests][7] et apparaissent sur la page [Plan & Usage][4].

1. Désactivez les tests dynamiques de base dans `/opt/datadog-agent/etc/datadog.yaml` :

   ```yaml
   network_path:
     connections_monitoring:
       eudm_basic_tests_enabled: false
   ```

2. Activez traceroute dans `/opt/datadog-agent/etc/system-probe.yaml` :

   ```yaml
   traceroute:
     enabled: true
   ```

3. Créez `/opt/datadog-agent/etc/conf.d/network_path.d/conf.yaml` et listez chaque destination :

   ```yaml
   init_config:
     min_collection_interval: 60 # in seconds
   instances:
     # Leave port unset when protocol is UDP. A UDP port can make traceroute report the destination as unreachable.
     - hostname: zoom.us
       protocol: TCP
       port: 443
   ```

   Pour les paramètres optionnels tels que le délai d'attente et les étiquettes, consultez [Scheduled tests][9].

4. Redémarrez l'Agent.

### Versions antérieures de l'Agent {#earlier-agent-versions}

| Version de l'Agent | Network Path sur l'appareil |
| --- | --- |
| 7.85 ou ultérieure | Les tests dynamiques de base sélectionnent jusqu'à 20 destinations par heure. Ces tests ne sont pas facturés et n'apparaissent pas sur la page Plan & Usage. |
| 7.74 à 7.84 | Les tests dynamiques depuis l'appareil sont facturés en tant que [Network Path tests][7]. Les tests dynamiques de base ne sont pas disponibles. Passez à la version 7.85 de l'Agent ou à une version ultérieure pour utiliser les tests dynamiques de base. |
| 7.73 ou antérieure | Le trafic Network Path depuis l'appareil n'est pas facturé. |

## Dépannage {#troubleshooting}

Pour des étapes détaillées, consultez [Agent Troubleshooting][1].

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