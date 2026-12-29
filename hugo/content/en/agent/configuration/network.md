---
title: Network Traffic
aliases:
    - /account_management/faq/what-are-the-required-ip-s-and-ports-i-need-open-to-connect-to-the-datadog-service
    - /account_management/faq/can-i-whitelist-the-ip-addresses-for-data-coming-from-datadog-via-webhook-and-integrations
    - /agent/network
    - /agent/faq/network
    - /agent/guide/network
further_reading:
    - link: '/getting_started/site'
      tag: 'Documentation'
      text: 'Learn about the Datadog site'
    - link: '/logs/'
      tag: 'Documentation'
      text: 'Collect your logs'
    - link: '/infrastructure/process'
      tag: 'Documentation'
      text: 'Collect your processes'
    - link: 'tracing'
      tag: 'Documentation'
      text: 'Collect your traces'
algolia:
  tags: ['network traffic', 'destinations', 'ports', 'data buffering', 'static IP addresses', 'post-quantum', 'ML-KEM']
---

## Overview

<div class="alert alert-danger">
Traffic is always initiated by the Agent to Datadog. No sessions are ever initiated from Datadog back to the Agent.
</div>

<div class="alert alert-warning">
In Agent 7.88.0 and later, hybrid post-quantum TLS key exchange is enabled by default. This makes the TLS ClientHello more than 1 KB larger, so it can span more than one TCP segment. Some firewalls and intrusion prevention systems block the Agent's connection before the handshake completes, which stops the Agent from sending data to Datadog. Before you upgrade, <a href="#post-quantum-tls-key-exchange">check whether your network is affected</a>.
</div>

All Agent traffic is sent over SSL. The destination is dependent on the Datadog service and site. To see destinations based on your [Datadog site][1], click the {{< ui >}}DATADOG SITE{{< /ui >}} selector on the right.

## Installation

Add the following domains to your inclusion list to allow for Agent installation:

- `install.datadoghq.com`
- `yum.datadoghq.com`
- `keys.datadoghq.com`
- `apt.datadoghq.com`
- `windows-agent.datadoghq.com`

## Destinations
<div class="alert alert-warning">
Starting with version 7.67.0, the Agent converts Datadog sites to fully qualified domain names (by adding a dot at the end of the domain) to reduce the number of DNS queries.
For example, it sends APM payloads to <code>trace.agent.datadoghq.com.</code>.<br>
This behavior can be disabled in version 7.72.0 and later by setting <code>convert_dd_site_fqdn.enabled</code> to <code>false</code> in the configuration, or with the environment variable <code>DD_CONVERT_DD_SITE_FQDN_ENABLED=false</code>.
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
In Agent v7.75+, Network Path contacts external services over HTTPS to resolve the source host's public IP. This is optional and Network Path functions without it, but if your network restricts outbound traffic and you want source public IP resolution, add the following to your allowlist (Agent v7.86+): `checkip.amazonaws.com`, `whatismyip.akamai.com`, `icanhazip.com`. Agent versions v7.75 to v7.85 use a different list: `icanhazip.com`, `ipinfo.io`, `checkip.amazonaws.com`, `api.ipify.org`, `whatismyip.akamai.com`. See [Network Path Setup][11] for details.

[Orchestrator][12]
: `orchestrator.`{{< region-param key="dd_site" code="true" >}}<br>
`contlcycle-intake.`{{< region-param key="dd_site" code="true" >}}

[Profiling][13]
: `intake.profile.`{{< region-param key="dd_site" code="true" >}}

[Real User Monitoring (RUM)][14]
: {{< region-param key="browser_sdk_endpoint_domain" code="true" >}}

[Cloud Security Vulnerabilities][15]
: `sbom-intake.`{{< region-param key="dd_site" code="true" >}}

[Synthetic Monitoring Private Locations][16]
: Synthetics Worker v1.5.0 or later: `intake.synthetics.`{{< region-param key="dd_site" code="true" >}} is the only endpoint you need to configure.<br>
API test results for the Synthetics Worker > v0.1.6: `intake.synthetics.`{{< region-param key="dd_site" code="true" >}}<br>
Browser test results for the Synthetics Worker > v0.2.0: `intake-v2.synthetics.`{{< region-param key="dd_site" code="true" >}}<br>
API test results for the Synthetics Worker < v0.1.5: `api.`{{< region-param key="dd_site" code="true" >}}

[Remote Configuration][17]
: `config.`{{< region-param key="dd_site" code="true" >}}

{{% site-region region="us,eu,us3,us5,ap1,ap2,uk1" %}}

[Database Monitoring][18]
: `dbm-metrics-intake.`{{< region-param key="dd_site" code="true" >}}<br>
`dbquery-intake.`{{< region-param key="dd_site" code="true" >}}

[End User Device Monitoring][19]
: `softinv-intake.`{{< region-param key="dd_site" code="true" >}}<br>
`eudm-intake.`{{< region-param key="dd_site" code="true" >}}

[18]: /database_monitoring/
[19]: /infrastructure/end_user_device_monitoring/

{{% /site-region %}}

{{% logs-tcp-disclaimer %}}

[Logs][20] & [HIPAA logs][21]
: (Deprecated) TCP: {{< region-param key=tcp_endpoint code="true" >}}<br>
HTTP: {{< region-param key=agent_http_endpoint code="true" >}}<br>
Other: See [logs endpoints][22]

[HIPAA logs legacy][21] (Deprecated, TCP not supported)
: {{< region-param key=hipaa_logs_legacy code="true" >}}

[Metrics][23], [Service Checks][24], [Events][25], and other Agent metadata
: `<VERSION>-app.agent.`{{< region-param key="dd_site" code="true" >}}<br>
For example, Agent v7.31.0 reports to `7-31-0-app.agent.`{{< region-param key="dd_site" code="true" >}}. You must add `*.agent.`{{< region-param key="dd_site" code="true" >}} to your inclusion list in your firewall(s).<br>
Since v6.1.0, the Agent also queries Datadog's API to provide non-critical functionality (For example, display validity of configured API key):<br>
Agent v7.18.0 or 6.18.0 and later: `api.`{{< region-param key="dd_site" code="true" >}}<br>
Agent < v7.18.0 or 6.18.0: `app.`{{< region-param key="dd_site" code="true" >}}

[Agent flare][26]
: `<VERSION>-flare.agent.`{{< region-param key="dd_site" code="true" >}}<br>
For example, Agent v7.31.0 sends flare data to `7-31-0-flare.agent.`{{< region-param key="dd_site" code="true" >}}. You must add `*.agent.`{{< region-param key="dd_site" code="true" >}} to your inclusion list in your firewall(s).<br>

### Static IP addresses

All of these domains are **CNAME** records pointing to a set of static IP addresses. These addresses can be found at `https://ip-ranges.`{{< region-param key="dd_site" code="true" >}}.

The information is structured as JSON following this schema:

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

Each section has a dedicated endpoint, for example:

- `https://ip-ranges.{{< region-param key="dd_site" >}}/logs.json` for the IPs used to receive logs data over TCP.
- `https://ip-ranges.{{< region-param key="dd_site" >}}/apm.json` for the IPs used to receive APM data.

### Inclusion

Add all of the `ip-ranges` to your inclusion list. While only a subset are active at any given moment, there are variations over time within the entire set due to regular network operation and maintenance.

## Open ports

<div class="alert alert-danger">
All outbound traffic is sent over SSL through TCP or UDP.
<br><br>
Ensure the Agent is only accessible by your applications or trusted network sources using a firewall rule or similar network restriction. Untrusted access can allow malicious actors to perform several invasive actions, including but not limited to writing traces and metrics to your Datadog account, or obtaining information about your configuration and services.
</div>

Open the following ports to benefit from all the **Agent** functionalities:

#### Outbound

{{% site-region region="us,eu" %}}

| Product/Functionality                                                                                                                                                    | Port                                           | Protocol         | Description                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agent<br>APM<br>Containers<br>Live Processes<br>Metrics<br>Cloud Network Monitoring<br>Universal Service Monitoring                                                      | 443                                            | TCP              | Most Agent data uses port 443.                                                                                                                                                              |
| [Custom Agent Autoscaling][27]                                                                                                                                           | 8443                                           | TCP              |                                                                                                                                                                                             |
| Log collection                                                                                                                                                           | {{< region-param key=web_integrations_port >}} | (Deprecated) TCP | Logging over TCP. <br>**Note**:TCP log collection is **not supported**. Datadog provides **no delivery or reliability guarantees** when using TCP, and log data may be lost without notice. For reliable ingestion, use the HTTP intake endpoint, an official Datadog Agent, or forwarder integration instead. For other connection types, see [logs endpoints][28]. |
| NTP                                                                                                                                                                      | 123                                            | UDP              | Network Time Protocol (NTP). See [default NTP targets][29].<br>For information on troubleshooting NTP, see [NTP issues][30].                                                                |
| Connectivity test                                                                                                                                                        | 8042                                           | TCP              | Remote configuration connectivity test.<br>**Note**: this is a telemetry endpoint containing no customer data for protocol development, and is only used when [Remote Config][17] is enabled.

[17]: /remote_configuration
[27]: /containers/guide/cluster_agent_autoscaling_metrics
[28]: /logs/log_collection/#logging-endpoints
[29]: /integrations/ntp/#overview
[30]: /agent/faq/network-time-protocol-ntp-offset-issues/

{{% /site-region %}}

{{% site-region region="us3,us5,gov,gov2,ap1,ap2,uk1" %}}

| Product/Functionality                                                                                               | Port | Protocol | Description                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------- | ---- | -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Agent<br>APM<br>Containers<br>Live Processes<br>Metrics<br>Cloud Network Monitoring<br>Universal Service Monitoring | 443  | TCP      | Most Agent data uses port 443.                                                                                               |
| NTP                                                                                                                 | 123  | UDP      | Network Time Protocol (NTP). See [default NTP targets][29].<br>For information on troubleshooting NTP, see [NTP issues][30]. |

[29]: /integrations/ntp/#overview
[30]: /agent/faq/network-time-protocol-ntp-offset-issues/

{{% /site-region %}}

#### Inbound

Used for Agent services communicating with each other locally within the host only.

| Product/Functionality        | Port | Protocol | Description                                                                                                                    |
| ---------------------------- | ---- | -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [Agent browser GUI][31]      | 5002 | TCP      |                                                                                                                                |
| APM receiver                 | 8126 | TCP      | Includes Tracing and the Profiler.                                                                                             |
| [DogStatsD][32]              | 8125 | UDP      | Port for DogStatsD unless `dogstatsd_non_local_traffic` is set to true. This port is available on IPv4 localhost: `127.0.0.1`. |
| go_expvar server (APM)       | 5012 | TCP      | For more information, see [the go_expvar integration documentation][33].                                                        |
| go_expvar integration server | 5000 | TCP      | For more information, see [the go_expvar integration documentation][33].                                                        |
| IPC API                      | 5001 | TCP      | Port used for Inter Process Communication (IPC).                                                                               |
| Process Agent debug          | 6062 | TCP      | Debug endpoints for the Process Agent.                                                                                         |
| Process Agent runtime        | 6162 | TCP      | Runtime configuration settings for the Process Agent.                                                                          |

## Configure ports

If you need to change an inbound port because the default port is already in use by an existing service on your network, edit the `datadog.yaml` configuration file. You can find most of the ports in the **Advanced Configuration** section of the file:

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

The APM receiver and the DogStatsD ports are located in the **Trace Collection Configuration** and **DogStatsD Configuration** sections of the `datadog.yaml` configuration file, respectively:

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

<div class="alert alert-danger">If you change the DogStatsD port or APM receiver port value here, you must also change the Datadog SDK configuration for the corresponding port. See the information about configuring ports in the <a href="/tracing/trace_collection/library_config/">Library Configuration docs for your language</a>.</div>

## Using proxies

For a detailed configuration guide on proxy setup, see [Agent Proxy Configuration][34].

## Post-quantum TLS key exchange

<div class="alert alert-warning">
<strong>Check your network before you upgrade to Agent 7.88.0 or later.</strong> On networks with an affected firewall or intrusion prevention system, the upgraded Agent cannot connect to Datadog and stops sending data. Run the <a href="#check-whether-your-network-is-affected">connectivity check</a> in each environment first. If the check fails, <a href="#update-your-firewall-rules">update your firewall rules</a> or <a href="#enable-or-disable-post-quantum-key-exchange">disable post-quantum key exchange</a> before you upgrade.
</div>

In Agent 7.88.0 and later, the Agent enables hybrid post-quantum key exchange by default for its TLS connections to Datadog. When the Datadog endpoint also supports it, this protects the traffic against the "harvest now, decrypt later" threat, where an attacker records encrypted traffic today to decrypt it once quantum computers are powerful enough. For background, see [NIST IR 8547, Transition to Post-Quantum Cryptography Standards][38].

With hybrid post-quantum key exchange, the Agent adds an ML-KEM key share to every TLS ClientHello, whether or not the server supports it. This makes the ClientHello more than 1 KB larger, so it usually no longer fits in a single TCP segment and arrives split across two.

Some firewalls and intrusion prevention systems evaluate their rules against that first segment, before the rest of the ClientHello arrives. A catch-all `drop` or `reject` rule, or a default `drop` action, can match the first segment before an SNI-based allow rule does. The firewall then blocks the connection before the TLS handshake completes, and the Agent logs TLS handshake timeouts or connection resets.

To fix this, see [Update your firewall rules](#update-your-firewall-rules).

For background from the Suricata maintainers, see [OISF issue #7476][35].

Because of these connection issues, Agent 7.63.3 to 7.87 disable post-quantum key exchange by default. For details, see [GitHub issue #34323][37].

### Check whether your network is affected

Before you upgrade to Agent 7.88.0 or later, run the connectivity check twice on the host or in the container where the Agent runs: once with post-quantum key exchange enabled (`GODEBUG=tlsmlkem=1`) and once with it disabled (`GODEBUG=tlsmlkem=0`). The check runs in a separate process and does not change the running Agent. It requires Agent 7.68.0 or later: on earlier versions, `GODEBUG=tlsmlkem=1` has no effect, so both runs pass even on an affected network.

{{< tabs >}}
{{% tab "Linux" %}}

```shell
sudo -u dd-agent GODEBUG=tlsmlkem=1 datadog-agent diagnose --local --include connectivity-datadog-core-endpoints
sudo -u dd-agent GODEBUG=tlsmlkem=0 datadog-agent diagnose --local --include connectivity-datadog-core-endpoints
```

Set `GODEBUG` after `sudo`, as shown. With the default `sudo` configuration, a variable set before `sudo` is removed from the environment, and the check runs without post-quantum key exchange.

If `sudo` reports `you are not allowed to set the following environment variables`, your sudoers rule does not allow setting variables. Run the commands from a root shell (`sudo -i`), or ask your administrator to add the `SETENV` tag to the rule.

{{% /tab %}}
{{% tab "Kubernetes" %}}

```shell
kubectl exec <AGENT_POD> -c agent -- env GODEBUG=tlsmlkem=1 agent diagnose --local --include connectivity-datadog-core-endpoints
kubectl exec <AGENT_POD> -c agent -- env GODEBUG=tlsmlkem=0 agent diagnose --local --include connectivity-datadog-core-endpoints
```

Run the check from an Agent pod rather than from the node, so that it uses the same network path as the Agent.

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker exec <AGENT_CONTAINER> env GODEBUG=tlsmlkem=1 agent diagnose --local --include connectivity-datadog-core-endpoints
docker exec <AGENT_CONTAINER> env GODEBUG=tlsmlkem=0 agent diagnose --local --include connectivity-datadog-core-endpoints
```

{{% /tab %}}
{{% tab "Windows" %}}

Run the following commands in PowerShell as an administrator:

```powershell
$env:GODEBUG = "tlsmlkem=1"
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" diagnose --local --include connectivity-datadog-core-endpoints
$env:GODEBUG = "tlsmlkem=0"
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" diagnose --local --include connectivity-datadog-core-endpoints
Remove-Item Env:GODEBUG
```

Setting `$env:GODEBUG` affects only the current PowerShell session, not the Agent services.

{{% /tab %}}
{{< /tabs >}}

Your network is affected if the check with `tlsmlkem=1` reports `FAIL` with `connection reset by peer` (on Windows, `An existing connection was forcibly closed by the remote host`) or `TLS handshake timeout`, and the check with `tlsmlkem=0` passes.

**Note**: The command's exit code does not indicate whether the check passed. Check the command output.

<div class="alert alert-info">
A <code>TLS handshake timeout</code> can also come from an MTU issue on the network path, such as on overlay networks. The larger ClientHello fills a full-size TCP segment, so a path with a smaller MTU can drop it.
</div>

### Update your firewall rules

Configure your firewall to wait for the complete ClientHello before it decides to drop a connection:

- **AWS Network Firewall**: Use one of the application-layer default drop actions, which allow segmented TLS ClientHellos until the SNI is available. See [Drop actions][36] in the AWS Network Firewall Developer Guide.
- **Suricata-based firewalls**: Configure catch-all `drop` or `reject` rules so that they are evaluated only after the ClientHello is complete. See [OISF issue #7476][35] for rule examples.
- **Other firewalls and intrusion prevention systems**: See your vendor's guidance on post-quantum TLS.

### Enable or disable post-quantum key exchange

Set the `GODEBUG` environment variable for all Agent processes, then restart the Agent:

- `GODEBUG=tlsmlkem=1` enables post-quantum key exchange on Agent 7.68.0 to 7.87, so you can test it before you upgrade.
- `GODEBUG=tlsmlkem=0` disables post-quantum key exchange on Agent 7.88.0 and later. Use it as a temporary workaround while you update your firewall rules.

Set the variable on every Agent container, including the Cluster Agent. In Kubernetes and Amazon ECS, changing the environment restarts the Agent pods or tasks. If you already set `GODEBUG`, append the value with a comma, for example `GODEBUG=<EXISTING_VALUE>,tlsmlkem=0`.

## Data buffering

If the network becomes unavailable, the Agent stores the metrics in memory.
The maximum memory usage for storing the metrics is defined by the `forwarder_retry_queue_payloads_max_size` configuration setting. When this limit is reached, the metrics are dropped.

Agent v7.27.0 or later stores the metrics on disk when the memory limit is reached. Enable this capability by setting `forwarder_storage_max_size_in_bytes` to a positive value indicating the maximum amount of storage space, in bytes, that the Agent can use to store the metrics on disk.

The metrics are stored in the folder defined by the `forwarder_storage_path` setting, which is by default `/opt/datadog-agent/run/transactions_to_retry` on Unix systems, and `C:\ProgramData\Datadog\run\transactions_to_retry` on Windows.

To avoid running out of storage space, the Agent stores the metrics on disk only if the total storage space used is less than 80 percent. This limit is defined by `forwarder_storage_max_disk_ratio` setting.

## Installing the Datadog Operator

If you are installing the Datadog Operator in a Kubernetes environment with limited connectivity, you need to allowlist the following endpoints for TCP port 443, based on your registry:

- `registry.datadoghq.com` (Datadog Container Registry)
  - `us-docker.pkg.dev/datadog-prod/public-images` (may receive redirects from `registry.datadoghq.com`)
- `gcr.io/datadoghq` (GCR US)
- `eu.gcr.io/datadoghq` (GCR Europe)
- `asia.gcr.io/datadoghq` (GCR Asia)
- `datadoghq.azurecr.io` (Azure)
- `public.ecr.aws/datadog` (AWS)
- `docker.io/datadog` (DockerHub)


## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /getting_started/site/
[2]: /tracing/
[3]: /llm_observability/
[4]: /infrastructure/containers/container_images
[5]: /infrastructure/livecontainers/
[6]: /infrastructure/process/
[7]: /network_monitoring/cloud_network_monitoring/
[8]: /universal_service_monitoring/
[9]: /network_monitoring/devices
[10]: /network_monitoring/network_path/
[11]: /network_monitoring/network_path/setup/#source-public-ip-resolution
[12]: /infrastructure/containers/#kubernetes-orchestrator-explorer
[13]: /profiler/
[14]: /real_user_monitoring/
[15]: /security/cloud_security_management/vulnerabilities/
[16]: /synthetics/private_locations
[20]: /logs/
[21]: /data_security/logs/#hipaa-enabled-customers
[22]: /logs/log_collection/#logging-endpoints
[23]: /metrics/
[24]: /extend/service_checks/
[25]: /events/
[26]: /agent/troubleshooting/send_a_flare
[31]: /agent/basic_agent_usage/#gui
[32]: /extend/dogstatsd/
[33]: /integrations/go_expvar/
[34]: /agent/configuration/proxy/
[35]: https://redmine.openinfosecfoundation.org/issues/7476#note-11
[36]: https://docs.aws.amazon.com/network-firewall/latest/developerguide/suricata-rule-evaluation-order.html#suricata-strict-rule-evaluation-order-drop-actions
[37]: https://github.com/DataDog/datadog-agent/issues/34323
[38]: https://csrc.nist.gov/pubs/ir/8547/final
