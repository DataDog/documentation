---
algolia:
  tags:
  - network traffic
  - destinations
  - ports
  - data buffering
  - static IP addresses
  - post-quantum
  - ML-KEM
aliases:
- /fr/account_management/faq/what-are-the-required-ip-s-and-ports-i-need-open-to-connect-to-the-datadog-service
- /fr/account_management/faq/can-i-whitelist-the-ip-addresses-for-data-coming-from-datadog-via-webhook-and-integrations
- /fr/agent/network
- /fr/agent/faq/network
- /fr/agent/guide/network
further_reading:
- link: /getting_started/site
  tag: Documentation
  text: En savoir plus sur le site Datadog
- link: /logs/
  tag: Documentation
  text: Recueillir vos logs
- link: /infrastructure/process
  tag: Documentation
  text: Recueillir vos processus
- link: tracing
  tag: Documentation
  text: Recueillir vos traces
title: Trafic réseau
---
## Présentation {#overview}

<div class="alert alert-danger">
Le trafic est toujours initié par l'Agent vers Datadog. Aucune session n'est initiée de Datadog vers l'Agent.
</div>

<div class="alert alert-warning">
Dans l'Agent 7.88.0 et les versions ultérieures, l'échange de clés TLS hybride post-quantique est activé par défaut. Cela augmente la taille du TLS ClientHello de plus de 1 Ko, de sorte qu'il peut s'étendre sur plus d'un segment TCP. Certains pare-feu et systèmes de prévention des intrusions bloquent la connexion de l'Agent avant la fin de la négociation TLS, ce qui empêche l'Agent d'envoyer des données à Datadog. Avant de procéder à la mise à niveau, <a href="#post-quantum-tls-key-exchange">vérifiez si votre réseau est concerné</a>.
</div>

Tout le trafic de l'Agent est envoyé via SSL. La destination dépend du service et du site Datadog. Pour voir les destinations correspondant à votre [site Datadog][1], cliquez sur le sélecteur {{< ui >}}DATADOG SITE{{< /ui >}} à droite.

## Installation {#installation}

Ajoutez les domaines suivants à votre liste d'inclusion pour autoriser l'installation de l'Agent :

- `install.datadoghq.com`
- `yum.datadoghq.com`
- `keys.datadoghq.com`
- `apt.datadoghq.com`
- `windows-agent.datadoghq.com`

## Destinations {#destinations}
<div class="alert alert-warning">
À partir de la version 7.67.0, l'Agent convertit les sites Datadog en noms de domaine pleinement qualifiés (en ajoutant un point à la fin du domaine) pour réduire le nombre de requêtes DNS.
Par exemple, il envoie des APM payloads vers <code>trace.agent.datadoghq.com.</code>.<br>
Ce comportement peut être désactivé dans la version 7.72.0 et ultérieure en définissant <code>convert_dd_site_fqdn.enabled</code> par <code>false</code> dans la configuration, ou avec la variable d'environnement <code>DD_CONVERT_DD_SITE_FQDN_ENABLED=false</code>.
</div>

[APM][2]
: `trace.agent.`{{< region-param key="dd_site" code="true" >}}<br>
`instrumentation-telemetry-intake.`{{< region-param key="dd_site" code="true" >}}

[LLM Observabilty][3]
: `llmobs-intake.`{{< region-param key="dd_site" code="true" >}}

[Container Images][4]
: `contimage-intake.`{{< region-param key="dd_site" code="true" >}}

[Live Containers][5], [Live Process][6], [Cloud Network Monitoring][7], [Universal Service Monitoring][8]
: `process.`{{< region-param key="dd_site" code="true" >}}

[Network Device Monitoring][9]
: `ndm-intake.`{{< region-param key="dd_site" code="true" >}}<br>
`snmp-traps-intake.`{{< region-param key="dd_site" code="true" >}}<br>
`ndmflow-intake.`{{< region-param key="dd_site" code="true" >}}

[Network Path][10]
: `netpath-intake.`{{< region-param key="dd_site" code="true" >}}<br>
Dans l'Agent v7.75+, Network Path contacte des services externes via HTTPS pour résoudre l'adresse IP publique du host source. Ceci est facultatif et Network Path fonctionne sans cela, mais si votre réseau restreint le trafic sortant et que vous souhaitez une résolution de l'adresse IP publique source, ajoutez ce qui suit à votre liste d'inclusion (Agent v7.86+) : `checkip.amazonaws.com`, `whatismyip.akamai.com`, `icanhazip.com`. Les versions v7.75 à v7.85 de l'Agent utilisent une liste différente : `icanhazip.com`, `ipinfo.io`, `checkip.amazonaws.com`, `api.ipify.org`, `whatismyip.akamai.com`. Consultez [Configuration de Network Path][11] pour plus de détails.

[Orchestrator][12]
: `orchestrator.`{{< region-param key="dd_site" code="true" >}}<br>
`contlcycle-intake.`{{< region-param key="dd_site" code="true" >}}

[Profiling][13]
: `intake.profile.`{{< region-param key="dd_site" code="true" >}}

[Real User Monitoring (RUM)][14]
: {{< region-param key="browser_sdk_endpoint_domain" code="true" >}}

[Cloud Security Vulnerabilities][15]
: `sbom-intake.`{{< region-param key="dd_site" code="true" >}}

[Emplacements privés de Synthetic Monitoring][16]
: Synthetics Worker v1.5.0 ou version ultérieure : `intake.synthetics.`{{< region-param key="dd_site" code="true" >}} est le seul endpoint que vous devez configurer.<br>
Résultats des tests API pour Synthetics Worker > v0.1.6 : `intake.synthetics.`{{< region-param key="dd_site" code="true" >}}<br>
Résultats des tests de navigateur pour Synthetics Worker > v0.2.0 : `intake-v2.synthetics.`{{< region-param key="dd_site" code="true" >}}<br>
Résultats des tests API pour Synthetics Worker < v0.1.5 : `api.`{{< region-param key="dd_site" code="true" >}}

[Remote Configuration][17]
: `config.`{{< region-param key="dd_site" code="true" >}}

{{% site-region region="us,eu,us3,us5,ap1,ap2,uk1" %}}

[Database Monitoring][18]
: `dbm-metrics-intake.`{{< region-param key="dd_site" code="true" >}}<br>
`dbquery-intake.`{{< region-param key="dd_site" code="true" >}}

[End User Device Monitoring][19]
: `softinv-intake.`{{< region-param key="dd_site" code="true" >}}<br>
`eudm-intake.`{{< region-param key="dd_site" code="true" >}}

[18]: /fr/database_monitoring/
[19]: /fr/infrastructure/end_user_device_monitoring/

{{% /site-region %}}

{{% logs-tcp-disclaimer %}}

[Logs][20] & [HIPAA logs][21]
: (Obsolète) TCP : {{< region-param key=tcp_endpoint code="true" >}}<br>
HTTP : {{< region-param key=agent_http_endpoint code="true" >}}<br>
Autre : voir [endpoints de logs][22]

[Logs HIPAA hérités][21] (Obsolète, TCP non pris en charge)
: {{< region-param key=hipaa_logs_legacy code="true" >}}

[Metrics][23], [Service Checks][24], [Événements][25] et autres métadonnées de l'Agent
: `<VERSION>-app.agent.`{{< region-param key="dd_site" code="true" >}}<br>
Par exemple, l'Agent v7.31.0 envoie des rapports à `7-31-0-app.agent.`{{< region-param key="dd_site" code="true" >}}. Vous devez ajouter `*.agent.`{{< region-param key="dd_site" code="true" >}} à votre liste d'inclusion dans votre/vos pare-feu.<br>
Depuis la v6.1.0, l'Agent interroge également l'API de Datadog pour fournir des fonctionnalités non critiques (par exemple, afficher la validité de la clé d'API configurée) :<br>
Agent v7.18.0 ou 6.18.0 et versions ultérieures : `api.`{{< region-param key="dd_site" code="true" >}}<br>
Agent < v7.18.0 ou 6.18.0 : `app.`{{< region-param key="dd_site" code="true" >}}

[Agent flare][26]
: `<VERSION>-flare.agent.`{{< region-param key="dd_site" code="true" >}}<br>
Par exemple, l'Agent v7.31.0 envoie des données de flare à `7-31-0-flare.agent.`{{< region-param key="dd_site" code="true" >}}. Vous devez ajouter `*.agent.`{{< region-param key="dd_site" code="true" >}} à votre liste d'inclusion dans votre/vos pare-feu.<br>

### Adresses IP statiques {#static-ip-addresses}

Tous ces domaines sont des enregistrements **CNAME** pointant vers un ensemble d'adresses IP statiques. Ces adresses se trouvent sur `https://ip-ranges.`{{< region-param key="dd_site" code="true" >}}.

Les informations sont structurées au format JSON selon le schéma suivant :

{{< code-block lang="text" disable_copy="true" >}}
{
    "version": 1,                          // <-- incremented every time this information is changed
    "modified": "YYYY-MM-DD-HH-MM-SS",     // <-- timestamp of the last modification
    "agents": {                            // <-- the IPs used by the Agent to submit metrics to Datadog
        "prefixes_ipv4": [                 // <-- list of IPv4 CIDR blocks
            "a.b.c.d/x",
            ...
        ],
        "prefixes_ipv6": [                 // <-- list of IPv6 CIDR blocks
            ...
        ]
    },
    "api": {...},                          // <-- the IPs used by the Agent for non-critical functionality (querying information from API)
    "apm": {...},                          // <-- the IPs used by the Agent to submit APM data to Datadog
    "logs": {...},                         // <-- the IPs used by the Agent to submit logs to Datadog
    "process": {...},                      // <-- the IPs used by the Agent to submit process data to Datadog
    "orchestrator": {...},                 // <-- the IPs used by the Agent to submit container data to Datadog
    "remote-configuration": {...},         // <-- the IPs used by the Agent to retrieve its dynamic configuration
    "synthetics": {...},                   // <-- the source IPs used by Synthetic workers (not used by the Agent)
    "synthetics-private-locations": {...}, // <-- the IPs used by Synthetics Private Locations workers to submit data to Datadog (not used by the Agent)
    "webhooks": {...}                      // <-- the source IPs used by Datadog to connect to 3rd party infrastructure over HTTP (not used by the Agent)
}
{{< /code-block >}}

Chaque section possède un endpoint dédié sur, par exemple :

- `https://ip-ranges.{{< region-param key="dd_site" >}}/logs.json` pour les adresses IP utilisées pour recevoir les logs via TCP.
- `https://ip-ranges.{{< region-param key="dd_site" >}}/apm.json` pour les adresses IP utilisées pour recevoir les données APM.

### Inclusion {#inclusion}

Ajoutez tous les `ip-ranges` à votre liste d'inclusion. Bien qu'un sous-ensemble seulement soit actif à un moment donné, l'ensemble complet subit des variations au fil du temps en raison du fonctionnement normal du réseau et de la maintenance.

## Ports ouverts {#open-ports}

<div class="alert alert-danger">
Tout le trafic sortant est envoyé via SSL par TCP ou UDP.
<br><br>
Assurez-vous que l'Agent est uniquement accessible par vos applications ou par des sources réseau de confiance à l'aide d'une règle de pare-feu ou d'une restriction réseau similaire. Un accès non autorisé peut permettre à des acteurs malveillants d'effectuer plusieurs actions intrusives, notamment, mais sans s'y limiter, la transmission de traces et de métriques à votre compte Datadog, ou l'obtention d'informations sur votre configuration et vos services.
</div>

Ouvrez les ports suivants pour bénéficier de toutes les fonctionnalités de l'**Agent** :

#### Sortant {#outbound}

{{% site-region region="us,eu" %}}

| Produit/Fonctionnalité                                                                                                                                                    | Port                                           | Protocole         | Description                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agent<br>APM<br>Containers<br>Live Processes<br>Métriques<br>Cloud Network Monitoring<br>Universal Service Monitoring                                                      | 443                                            | TCP              | La plupart des données de l'Agent utilisent le port 443.                                                                                                                                                              |
| [Mise à l'échelle automatique personnalisée de l'Agent][27]                                                                                                                                           | 8443                                           | TCP              |                                                                                                                                                                                             |
| Collecte de logs                                                                                                                                                           | {{< region-param key=web_integrations_port >}} | (Obsolète) TCP | Journalisation via TCP. <br>**Remarque** : la collecte de logs TCP **n'est pas prise en charge**. Datadog **n'offre aucune garantie de livraison ou de fiabilité** lors de l'utilisation de TCP, et les données de logs peuvent être perdues sans préavis. Pour une ingestion fiable, utilisez plutôt l'endpoint d'ingestion HTTP, un Datadog Agent officiel ou une intégration de transfert. Pour les autres types de connexion, consultez les [endpoints de logs][28]. |
| NTP                                                                                                                                                                      | 123                                            | UDP              | Network Time Protocol (NTP). Consultez les [cibles NTP par défaut][29].<br>Pour savoir comment résoudre les problèmes liés au NTP, consultez [Problèmes liés au NTP][30].                                                                |
| Test de connectivité | 8042 | TCP | Test de connectivité de Remote Configuration.<br>**Remarque** : il s'agit d'un endpoint de télémétrie ne contenant aucune donnée client pour le développement de protocoles, et il n'est utilisé que lorsque [Remote Config][17] est activé.

[17]: /fr/remote_configuration
[27]: /fr/containers/guide/cluster_agent_autoscaling_metrics
[28]: /fr/logs/log_collection/#logging-endpoints
[29]: /fr/integrations/ntp/#overview
[30]: /fr/agent/faq/network-time-protocol-ntp-offset-issues/

{{% /site-region %}}

{{% site-region region="us3,us5,gov,gov2,ap1,ap2,uk1" %}}

| Produit/Fonctionnalité                                                                                               | Port | Protocole | Description                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Agent<br>APM<br>Containers<br>Live Processes<br>Métriques<br>Cloud Network Monitoring<br>Universal Service Monitoring                                                      | 443                                            | TCP              | La plupart des données de l'Agent utilisent le port 443.                                                                                                                                                              |
| NTP                                                                                                                 | 123  | UDP      | Network Time Protocol (NTP). Consultez les [cibles NTP par défaut][29].<br>Pour savoir comment résoudre les problèmes liés au NTP, consultez [Problèmes liés au NTP][30]. |

[29]: /fr/integrations/ntp/#overview
[30]: /fr/agent/faq/network-time-protocol-ntp-offset-issues/

{{% /site-region %}}

#### Entrant {#inbound}

Ports utilisés pour les services de l'Agent qui communiquent entre eux en local au sein du host uniquement

| Produit/Fonctionnalité        | Port | Protocole | Description                                                                                                                    |
| ---------------------------- | ---- | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [Agent browser GUI][31]      | 5002 | TCP      |                                                                                                                                |
| APM receiver | 8126 | TCP | Inclut Tracing et Profiler.                                                                                             |
| [DogStatsD][32]              | 8125 | UDP      | Port pour DogStatsD sauf si `dogstatsd_non_local_traffic` est défini sur true. Ce port est disponible sur IPv4 localhost : `127.0.0.1`. |
| serveur go_expvar (APM)       | 5012 | TCP      | Pour plus d'informations, consultez [la documentation de l'intégration go_expvar][33].                                                        |
| serveur d'intégration go_expvar | 5000 | TCP      | Pour plus d'informations, consultez [la documentation de l'intégration go_expvar][33].                                                        |
| API IPC                      | 5001 | TCP      | Port utilisé pour la communication inter-processus (IPC).                                                                               |
| Process Agent debug          | 6062 | TCP      | Endpoints de debug pour le Process Agent.                                                                                         |
| Process Agent runtime        | 6162 | TCP      | Paramètres de configuration du runtime pour le Process Agent.                                                                          |

## Configurer les ports {#configure-ports}

Si vous devez modifier un port entrant parce que le port par défaut est déjà utilisé par un service existant sur votre réseau, modifiez le `datadog.yaml` fichier de configuration. Vous pouvez trouver la plupart des ports dans la section **Configuration avancée** du fichier :

{{< code-block lang="yaml" filename="datadog.yaml" disable_copy="true" collapsible="true" >}}
## @param expvar_port - integer - optional - default: 5000
## @env DD_EXPVAR_PORT - integer - optional - default: 5000
## The port for the go_expvar server.
#
# expvar_port: 5000

## @param cmd_port - integer - optional - default: 5001
## @env DD_CMD_PORT - integer - optional - default: 5001
## The port on which the IPC api listens.
#
# cmd_port: 5001

## @param GUI_port - integer - optional
## @env DD_GUI_PORT - integer - optional
## The port for the browser GUI to be served.
## Setting 'GUI_port: -1' turns off the GUI completely
## Default is:
##  * Windows & macOS : `5002`
##  * Linux: `-1`
##
#
# GUI_port: <GUI_PORT>

{{< /code-block >}}

Le récepteur APM et les ports DogStatsD sont situés respectivement dans les sections **Trace Collection Configuration** et **DogStatsD Configuration** du fichier de configuration `datadog.yaml` :

{{< code-block lang="yaml" filename="datadog.yaml" disable_copy="true" collapsible="true" >}}
## @param dogstatsd_port - integer - optional - default: 8125
## @env DD_DOGSTATSD_PORT - integer - optional - default: 8125
## Override the Agent DogStatsD port.
## Note: Make sure your client is sending to the same UDP port.
#
# dogstatsd_port: 8125

[...]

## @param receiver_port - integer - optional - default: 8126
## @env DD_APM_RECEIVER_PORT - integer - optional - default: 8126
## The port that the trace receiver should listen on.
## Set to 0 to disable the HTTP receiver.
#
# receiver_port: 8126
{{< /code-block >}}

<div class="alert alert-danger">Si vous modifiez la valeur du port DogStatsD ou du port du récepteur APM ici, vous devez également modifier la configuration du SDK Datadog pour le port correspondant. Consultez les informations sur la configuration des ports dans la <a href="/tracing/trace_collection/library_config/">documentation de configuration de la bibliothèque pour votre langage</a>.</div>

## Utilisation de proxies {#using-proxies}

Pour obtenir des instructions détaillées sur la configuration d'un proxy, consultez la section [Configuration de l'Agent pour un proxy][34].

## Échange de clés TLS post-quantique {#post-quantum-tls-key-exchange}

<div class="alert alert-warning">
<strong>Vérifiez votre réseau avant de mettre à niveau vers l'Agent 7.88.0 ou une version ultérieure.</strong> Sur les réseaux dotés d'un pare-feu ou d'un système de prévention des intrusions affecté, l'Agent mis à niveau ne peut pas se connecter à Datadog et cesse d'envoyer des données. Exécutez d'abord le <a href="#check-whether-your-network-is-affected">test de connectivité</a> dans chaque environnement. Si le test échoue, <a href="#update-your-firewall-rules">mettez à jour vos règles de pare-feu</a> ou <a href="#enable-or-disable-post-quantum-key-exchange">désactivez l'échange de clés post-quantique</a> avant de procéder à la mise à niveau.
</div>

Dans l'Agent 7.88.0 et les versions ultérieures, l'Agent active par défaut l'échange de clés hybride post-quantique pour ses connexions TLS à Datadog. Lorsque l'endpoint Datadog le prend également en charge, cela protège le trafic contre la menace « intercepter maintenant, déchiffrer plus tard », où un attaquant enregistre le trafic chiffré aujourd'hui pour le déchiffrer une fois que les ordinateurs quantiques seront suffisamment puissants. Pour en savoir plus, consultez [NIST IR 8547, Transition to Post-Quantum Cryptography Standards][38].

Avec l'échange de clés post-quantique hybride, l'Agent ajoute un partage de clé ML-KEM à chaque TLS ClientHello, que le serveur le prenne en charge ou non. Cela augmente la taille du ClientHello de plus de 1 Ko : il ne tient donc généralement plus dans un seul segment TCP et arrive réparti sur deux segments.

Certains pare-feu et systèmes de prévention des intrusions évaluent leurs règles par rapport à ce premier segment, avant que le reste du ClientHello n'arrive. Une règle fourre-tout `drop` ou `reject`, ou une action `drop` par défaut, peut s'appliquer au premier segment avant qu'une règle d'autorisation basée sur le SNI ne s'applique. Le pare-feu bloque alors la connexion avant la fin de la négociation TLS, et l'Agent enregistre des dépassements de délai lors de cette négociation ou des réinitialisations de connexion.

Pour corriger cela, consultez [Mettre à jour les règles de pare-feu](#update-your-firewall-rules).

Pour des informations générales fournies par les responsables de Suricata, consultez [OISF issue #7476][35].

En raison de ces problèmes de connexion, les versions 7.63.3 à 7.87 de l'Agent désactivent l'échange de clés post-quantique par défaut. Pour plus de détails, consultez [GitHub issue #34323][37].

### Vérifier si votre réseau est affecté {#check-whether-your-network-is-affected}

Avant de mettre à niveau vers l'Agent 7.88.0 ou une version ultérieure, exécutez le test de connectivité deux fois sur le host ou dans le conteneur où l'Agent s'exécute : une fois avec l'échange de clés post-quantique activé (`GODEBUG=tlsmlkem=1`) et une fois avec celui-ci désactivé (`GODEBUG=tlsmlkem=0`). Le test s'exécute dans un processus séparé et ne modifie pas l'Agent en cours d'exécution. Il nécessite l'Agent 7.68.0 ou une version ultérieure : sur les versions antérieures, `GODEBUG=tlsmlkem=1` n'a aucun effet, donc les deux exécutions réussissent même sur un réseau affecté.

{{< tabs >}}
{{% tab "Linux" %}}

```shell
sudo -u dd-agent GODEBUG=tlsmlkem=1 datadog-agent diagnose --local --include connectivity-datadog-core-endpoints
sudo -u dd-agent GODEBUG=tlsmlkem=0 datadog-agent diagnose --local --include connectivity-datadog-core-endpoints
```

Définissez `GODEBUG` après `sudo`, comme illustré. Avec la configuration `sudo` par défaut, une variable définie avant `sudo` est supprimée de l'environnement, et le test s'exécute sans échange de clés post-quantique.

Si `sudo` signale `you are not allowed to set the following environment variables`, votre règle sudoers ne permet pas de définir des variables. Exécutez les commandes depuis un shell root (`sudo -i`), ou demandez à votre administrateur d'ajouter le tag `SETENV` à la règle.

{{% /tab %}}
{{% tab "Kubernetes" %}}

```shell
kubectl exec <AGENT_POD> -c agent -- env GODEBUG=tlsmlkem=1 agent diagnose --local --include connectivity-datadog-core-endpoints
kubectl exec <AGENT_POD> -c agent -- env GODEBUG=tlsmlkem=0 agent diagnose --local --include connectivity-datadog-core-endpoints
```

Exécutez le test depuis un pod Agent plutôt que depuis le nœud, afin qu'il utilise le même chemin réseau que l'Agent.

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker exec <AGENT_CONTAINER> env GODEBUG=tlsmlkem=1 agent diagnose --local --include connectivity-datadog-core-endpoints
docker exec <AGENT_CONTAINER> env GODEBUG=tlsmlkem=0 agent diagnose --local --include connectivity-datadog-core-endpoints
```

{{% /tab %}}
{{% tab "Windows" %}}

Exécutez les commandes suivantes dans PowerShell en tant qu'administrateur :

```powershell
$env:GODEBUG = "tlsmlkem=1"
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" diagnose --local --include connectivity-datadog-core-endpoints
$env:GODEBUG = "tlsmlkem=0"
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" diagnose --local --include connectivity-datadog-core-endpoints
Remove-Item Env:GODEBUG
```

La définition de `$env:GODEBUG` affecte uniquement la session PowerShell actuelle, pas les services de l'Agent.

{{% /tab %}}
{{< /tabs >}}

Votre réseau est affecté si le test avec `tlsmlkem=1` signale `FAIL` avec `connection reset by peer` (sur Windows, `An existing connection was forcibly closed by the remote host`) ou `TLS handshake timeout`, et que le test avec `tlsmlkem=0` réussit.

**Remarque** : le code de sortie de la commande n'indique pas si le test a réussi. Vérifiez la sortie de la commande.

<div class="alert alert-info">
Un <code>TLS handshake timeout</code> peut également provenir d'un problème de MTU sur le chemin réseau, comme sur les réseaux superposés. Le ClientHello plus volumineux remplit un segment TCP de taille maximale, si bien qu'un chemin dont la MTU est plus faible peut entraîner la perte de ce segment.
</div>

### Mettre à jour vos règles de pare-feu {#update-your-firewall-rules}

Configurez votre pare-feu pour qu'il attende le ClientHello complet avant de décider de rejeter une connexion :

- **AWS Network Firewall** : Utilisez l'une des actions de rejet par défaut de la couche application, qui autorisent les ClientHello TLS segmentés jusqu'à ce que le SNI soit disponible. Consultez [Actions de rejet][36] dans le guide du développeur AWS Network Firewall.
- **Pare-feux basés sur Suricata** : Configurez des règles `drop` ou `reject` fourre-tout afin qu'elles ne soient évaluées qu'une fois le ClientHello terminé. Consultez [le ticket OISF nº 7476][35] pour des exemples de règles.
- **Autres pare-feux et systèmes de prévention des intrusions** : Consultez les conseils de votre fournisseur sur le TLS post-quantique.

### Activer ou désactiver l'échange de clés post-quantique {#enable-or-disable-post-quantum-key-exchange}

Définissez la variable d'environnement `GODEBUG` pour tous les processus de l'Agent, puis redémarrez l'Agent :

- `GODEBUG=tlsmlkem=1` active l'échange de clés post-quantique sur les versions 7.68.0 à 7.87 de l'Agent, afin que vous puissiez le tester avant de procéder à la mise à niveau.
- `GODEBUG=tlsmlkem=0` désactive l'échange de clés post-quantique sur l'Agent 7.88.0 et les versions ultérieures. Utilisez cette option comme solution de contournement temporaire pendant que vous mettez à jour vos règles de pare-feu.

Définissez la variable sur chaque conteneur Agent, y compris le Cluster Agent. Dans Kubernetes et Amazon ECS, la modification de l'environnement redémarre les pods ou les tâches de l'Agent. Si vous avez déjà défini `GODEBUG`, ajoutez la valeur en la séparant par une virgule, par exemple `GODEBUG=<EXISTING_VALUE>,tlsmlkem=0`.

## Mise en mémoire tampon des données {#data-buffering}

Si le réseau devient indisponible, l'Agent stocke les métriques en mémoire.
L'utilisation maximale de la mémoire pour le stockage des métriques est définie par le `forwarder_retry_queue_payloads_max_size` paramètre de configuration. Lorsque cette limite est atteinte, les métriques sont supprimées.

L'Agent v7.27.0 ou version ultérieure stocke les métriques sur le disque lorsque la limite de mémoire est atteinte. Activez cette fonctionnalité en définissant `forwarder_storage_max_size_in_bytes` sur une valeur positive indiquant la quantité maximale d'espace de stockage, en octets, que l'Agent peut utiliser pour stocker les métriques sur le disque.

Les métriques sont stockées dans le dossier défini par le paramètre `forwarder_storage_path`, qui est par défaut `/opt/datadog-agent/run/transactions_to_retry` sur les systèmes Unix, et `C:\ProgramData\Datadog\run\transactions_to_retry` sur Windows.

Pour éviter de manquer d'espace de stockage, l'Agent stocke les métriques sur le disque uniquement si l'espace de stockage total utilisé est inférieur à 80 pour cent. Cette limite est définie par le `forwarder_storage_max_disk_ratio` paramètre.

## Installation du Datadog Operator {#installing-the-datadog-operator}

Si vous installez le Datadog Operator dans un environnement Kubernetes avec une connectivité limitée, vous devez ajouter les endpoints suivants à votre liste d'autorisation pour le port TCP 443, en fonction de votre registre :

- `registry.datadoghq.com` (Datadog Container Registry)
  - `us-docker.pkg.dev/datadog-prod/public-images` (peut recevoir des redirections depuis `registry.datadoghq.com`)
- `gcr.io/datadoghq` (GCR US)
- `eu.gcr.io/datadoghq` (GCR Europe)
- `asia.gcr.io/datadoghq` (GCR Asie)
- `datadoghq.azurecr.io` (Azure)
- `public.ecr.aws/datadog` (AWS)
- `docker.io/datadog` (DockerHub)


## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/site/
[2]: /fr/tracing/
[3]: /fr/llm_observability/
[4]: /fr/infrastructure/containers/container_images
[5]: /fr/infrastructure/livecontainers/
[6]: /fr/infrastructure/process/
[7]: /fr/network_monitoring/cloud_network_monitoring/
[8]: /fr/universal_service_monitoring/
[9]: /fr/network_monitoring/devices
[10]: /fr/network_monitoring/network_path/
[11]: /fr/network_monitoring/network_path/setup/#source-public-ip-resolution
[12]: /fr/infrastructure/containers/#kubernetes-orchestrator-explorer
[13]: /fr/profiler/
[14]: /fr/real_user_monitoring/
[15]: /fr/security/cloud_security_management/vulnerabilities/
[16]: /fr/synthetics/private_locations
[20]: /fr/logs/
[21]: /fr/data_security/logs/#hipaa-enabled-customers
[22]: /fr/logs/log_collection/#logging-endpoints
[23]: /fr/metrics/
[24]: /fr/extend/service_checks/
[25]: /fr/events/
[26]: /fr/agent/troubleshooting/send_a_flare
[31]: /fr/agent/basic_agent_usage/#gui
[32]: /fr/extend/dogstatsd/
[33]: /fr/integrations/go_expvar/
[34]: /fr/agent/configuration/proxy/
[35]: https://redmine.openinfosecfoundation.org/issues/7476#note-11
[36]: https://docs.aws.amazon.com/network-firewall/latest/developerguide/suricata-rule-evaluation-order.html#suricata-strict-rule-evaluation-order-drop-actions
[37]: https://github.com/DataDog/datadog-agent/issues/34323
[38]: https://csrc.nist.gov/pubs/ir/8547/final