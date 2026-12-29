---
title: Agent Data Security
description: "Datadog Agent Security measures"
aliases:
    - /agent/security/
further_reading:
- link: "/data_security/"
  tag: "Documentation"
  text: "Review the main categories of data submitted to Datadog"
---

<div class="alert alert-info">This page is about the security of data sent to Datadog. If you're looking for cloud and application security products and features, see the <a href="/security/" target="_blank">Security</a> section.</div>

You can send data to the Datadog service by using a locally installed [Agent][1] or through our [HTTP API][2]. While use of Datadog does not strictly require use of the Datadog Agent, the vast majority of customers leverage the Agent. This article describes the main security capabilities and features available to ensure your environment is secure.

## Agent distribution

The official repositories and binary packages of the Agent are signed. Verify the distribution channel by checking the signature against one of the following public keys:

- Linux DEB packages and repo metadata:
  - [D18886567EABAD8B2D2526900D826EB906462314][18]
  - [5F1E256061D813B125E156E8E6266D4AC0962C7D][15]
  - [D75CEA17048B9ACBF186794B32637D44F14F620E][4]
  - [A2923DFF56EDA6E76E55E492D3A80E30382E94DE][3]
- Linux RPM packages and repo metadata:
  - [2416A37757B1BB0268B3634B52AFC5994F09D16B][17]
  - [7408BFD56BC5BF0C361AAAE85D88EEA3B01082D3][16]
  - [C6559B690CA882F023BDF3F63F4D1729FD4BF915][5]
  - [A4C0B90D7443CF6E4E8AA341F1068E14E09422B3][6]
- MacOS PKG:
  - Apple certificate fingerprint `FDD2ADF623EA75E62C6DC6DBFBA7520CA549AB7314E660D78B0E3DCCF15B2FBA`

On Debian and Ubuntu, the `datadog-agent` package has a soft dependency on the `datadog-signing-keys` package, which makes the above keys trusted by APT. Keeping the package updated ensures the latest signing keys are present on your system.

### Windows MSI

To verify the signature of a Datadog Agent installer file on Windows, pipe the output of `Get-AuthenticodeSignature` through `FormatList` (`fl`) and make sure:
- the status is valid
- the certificate is signed by `Datadog, Inc`
- the issuer is `DigiCert`

For example, to verify an .msi file named `ddagent-cli-7.49.1.msi`:
{{< code-block lang="powershell" >}}
Get-AuthenticodeSignature ddagent-cli-7.49.1.msi | fl
{{< /code-block >}}

If the output of the command is `A certificate chain could not be built to a trusted root authority`, the machine may need a DigiCert root CA update.

## Information security

The Datadog Agent submits data to Datadog over a TLS-encrypted TCP connection by default. As of version 6, the Agent can be configured to enforce a minimum TLS version when connecting to Datadog. If you require the use of strong cryptography, for example, to meet PCI requirements, you should use Agent v6/7 and set the `min_tls_version: 'tlsv1.2'` setting, or `force_tls_12: true` for Agent < 6.39.0/7.39.0, in the Agent's configuration file.

## Networking and proxying

Datadog is a SaaS product: you need to establish an outbound connection from your network to the public internet in order to submit monitoring data. Traffic is always initiated by the Agent to Datadog from TLS-encrypted TCP connection by default. No sessions are ever initiated from Datadog back to the Agent. See the Agent's [Network][7] page for more information on configuring firewalls to allow list the required Datadog domains and ports. Additionally, if you want to monitor hosts with no direct connectivity to the public internet, or with restricted outbound traffic, consider submitting monitoring data from a [proxy][8].

## Agent logs obfuscation

The Datadog Agent generates local logs in order to support [Agent troubleshooting][9] as required. As a safety precaution, these local logs are filtered for some specific keywords and patterns that could indicate a potential credential (for example, API key, password, and token keywords), which are then obfuscated before being written to disk.

## Local HTTPS server

Agent v6/7 exposes a local HTTPS API to ease communication between a running Agent and Agent tools (for example, the `datadog-agent` commands). The API server can only be accessed from the local network interface (`localhost/127.0.0.1`), and authentication is enforced through a token that's only readable by the user that the Agent runs as. Communication to the local HTTPS API is encrypted in transport to protect from eavesdropping on `localhost`.

## Agent GUI

Agent v6/7 comes bundled with a Graphical User Interface (GUI) by default, which launches in your default web browser. The GUI is launched only if the user launching it has the correct user permissions, including the ability to open the Agent's configuration file. The GUI can only be accessed from the local network interface (`localhost/127.0.0.1`). Finally, the user's cookies must be enabled, as the GUI generates and saves a token used for authenticating all communications with the GUI server as well as protecting against Cross-Site Request Forgery (CSRF) attacks. The GUI can also be disabled altogether if needed.

## Agent security scans

Datadog's Vulnerability Management program includes regular assessments of supporting infrastructure and application components, including active scans of core supporting services. Datadog Security teams perform regular scans to identify configuration and software vulnerabilities, and track remediation of findings according to Datadog's Vulnerability Management policy.

Regarding its Container Agent specifically, Datadog performs regular vulnerability static analysis on both its general availability (GA) and release candidate (RC) releases. The Datadog Container Agent can be found in public registries as mentioned in [Docker Agent][10], and additionally, Datadog Agent source code is open source. This empowers customers to perform vulnerability scanning with their preferred tooling based on a cadence that meets their unique needs. This provides the required visibility for customers inclined to monitor the Datadog Agent for potential vulnerabilities.

If you believe you've discovered a bug in Datadog's security, see [Report An Issue][11].
To check the status of a specific CVE, see the [Public Artifact Vulnerabilities page][19]. For additional information, contact [Datadog Support][12] through your standard support process. When submitting a support ticket through the Datadog website, set the {{< ui >}}Product type{{< /ui >}} field to {{< ui >}}Vulnerability Inquiry on Datadog Product{{< /ui >}}.

## Running as an unprivileged user

By default, the Agent runs as the `dd-agent` user on Linux and as the `ddagentuser` account on [Windows][13]. The exceptions are as follows:

- The `system-probe` runs as `root` on Linux and as `LOCAL_SYSTEM` on Windows.
- The `process-agent` runs as `LOCAL_SYSTEM` on Windows.
- The `security-agent` runs as `root` on Linux.

## Secrets management

If you have a requirement to avoid storing secrets in plaintext in the Agent's configuration files, you can leverage the [secrets management][14] package. This package allows the Agent to call a user-provided executable to handle retrieval or decryption of secrets, which are then loaded in memory by the Agent. You can design your executable according to your preferred key management service, authentication method, and continuous integration workflow.

For more information, see the [Secrets Management][14] documentation.

## Telemetry collection

<!-- Keep the default telemetry description high level: do not list individual metrics. Update it only when the Agent starts collecting a new category of data. The Troubleshooting metrics table is the exception. -->

{{< site-region region="gov,gov2" >}}

The Agent on non-government sites collects environmental, performance, and feature usage information about the Datadog Agent. When the Agent detects a government site, or the [Datadog Agent FIPS Proxy][1] is used, the Agent automatically disables this telemetry collection. When such detection is impossible (for example, if a proxy is being used), Agent telemetry is emitted, but immediately dropped at Datadog's intake.

To avoid this data from being emitted in the first place, Datadog recommends disabling Agent telemetry explicitly by updating the `agent_telemetry` setting in the Agent configuration file, as shown in the example below.

{{< tabs >}}
{{% tab "datadog.yaml" %}}

```yaml
agent_telemetry:
  enabled: false
```
{{% /tab %}}
{{% tab "Environment variables" %}}

```bash
DD_AGENT_TELEMETRY_ENABLED=false
```
{{% /tab %}}
{{< /tabs >}}
[1]: https://docs.datadoghq.com/agent/configuration/fips-compliance?tab=hostorvm&site=gov
{{< /site-region >}}
{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Datadog may collect telemetry about the Datadog Agent to support and improve the Agent. Agent telemetry describes only the Agent and how the Agent runs on a host, in a container, or in Kubernetes, not the systems, applications, or data that you monitor with Datadog. Agent telemetry can include:

- **Environment information**: a machine identifier and name, the operating system and version, the Agent version, how the Agent was installed and managed, and basic characteristics of the host or node and its hardware
- **Configuration and feature usage**: which Agent features and integrations are enabled, and whether the Agent's configuration is valid
- **Operational and performance information**: how the Agent and its components are performing, such as how much data the Agent processes and sends, processing times, resource usage (for example, CPU and memory), and errors encountered
- **Diagnostic information**: the Datadog Agent's own error and warning logs, crash reports (with obfuscated stack traces), and the results of its internal health and self-diagnostic checks, which Datadog uses to detect and fix Agent problems

Agent telemetry includes only the Agent's own logs. It does not include your application or host logs.

The Agent sends only the information that applies to the features you have enabled. For example, if Database Monitoring is not enabled, no database-related information is sent.

To review the telemetry metrics your Agent reports at any time, run the following command:

```bash
agent diagnose show-metadata agent-telemetry
```

You can disable this telemetry collection by updating the `agent_telemetry` setting in the Agent configuration file, as shown in the example below.
{{< tabs >}}
{{% tab "datadog.yaml" %}}

```yaml
agent_telemetry:
  enabled: false
```
{{% /tab %}}
{{% tab "Environment variables" %}}

```bash
DD_AGENT_TELEMETRY_ENABLED=false
```
{{% /tab %}}
{{< /tabs >}}

### Troubleshooting metrics

Starting with Agent v7.85.0, Datadog Support can temporarily enable the following metrics, which are not part of default telemetry, on a host to investigate an issue such as missing data.
These metrics are not collected otherwise, and they are never collected when Agent telemetry or Remote Configuration is disabled.

| Metrics ([source][2])                       | Description                                                                                                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Data delivery**                           |                                                                                                                        |
| transactions.errors                         | Count of transaction errors, tagged by domain, endpoint, and error type (DNS, connection, TLS, write, or HTTP failure)  |
| transactions.dropped                        | Count of transactions dropped by the Agent, tagged by domain and endpoint                                              |
| transactions.retry_queue_size               | Number of transactions waiting to be retried, tagged by domain                                                         |
| transactions.connection_events              | Count of successful DNS lookups and new connections to Datadog, tagged by event type                                   |
| **Aggregation**                             |                                                                                                                        |
| aggregator.flush                            | Count of series, sketches, events, and service checks flushed by the Agent aggregator, tagged by data type and status  |
| aggregator.processed                        | Count of samples received by the Agent aggregator, tagged by data type                                                 |
| **DogStatsD**                               |                                                                                                                        |
| dogstatsd.processed                         | Count of metrics, events, and service checks processed by DogStatsD, tagged by message type and status (ok or error)   |
| dogstatsd.udp_packets                       | Count of DogStatsD UDP packets, tagged by status (ok or error)                                                         |
| dogstatsd.uds_packets                       | Count of DogStatsD UDS packets, tagged by transport and status (ok or error)                                           |
| dogstatsd.uds_origin_detection_error        | Count of DogStatsD UDS origin detection errors, tagged by transport                                                    |
| **Inputs**                                  |                                                                                                                        |
| checks.warnings                             | Count of warnings raised by checks, per check                                                                          |
| checks.metrics_samples                      | Count of metric samples submitted by checks, per check                                                                 |


[2]: https://github.com/search?q=repo%3ADataDog%2Fdatadog-agent+content%3A%2Fvar+defaultProfiles%2F+path%3Acomp%2Fcore%2Fagenttelemetry%2Fimpl%2Fconfig.go+content%3A%2Fprofiles%3A%2F+content%3A%2F-+name%3A+checks%2F+content%3A%2Fmetric%3A%2F+content%3A%2Fexclude%3A%2F&type=code

{{< /site-region >}}

### Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /agent/
[2]: /api/
[3]: https://keys.datadoghq.com/DATADOG_APT_KEY_382E94DE.public
[4]: https://keys.datadoghq.com/DATADOG_APT_KEY_F14F620E.public
[5]: https://keys.datadoghq.com/DATADOG_RPM_KEY_FD4BF915.public
[6]: https://keys.datadoghq.com/DATADOG_RPM_KEY_E09422B3.public
[7]: /agent/faq/network/
[8]: /agent/configuration/proxy/
[9]: /agent/troubleshooting/
[10]: /containers/docker/?tab=standard
[11]: https://www.datadoghq.com/security/?tab=contact
[12]: https://www.datadoghq.com/support/
[13]: /agent/faq/windows-agent-ddagent-user/
[14]: /agent/configuration/secrets-management/
[15]: https://keys.datadoghq.com/DATADOG_APT_KEY_C0962C7D.public
[16]: https://keys.datadoghq.com/DATADOG_RPM_KEY_B01082D3.public
[17]: https://keys.datadoghq.com/DATADOG_RPM_KEY_4F09D16B.public
[18]: https://keys.datadoghq.com/DATADOG_APT_KEY_06462314.public
[19]: /data_security/guide/public_artifact_vulnerabilities/
