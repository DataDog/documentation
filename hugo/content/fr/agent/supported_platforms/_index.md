---
description: Liste complète des systèmes d'exploitation et des plateformes pris en
  charge par le Datadog Agent, incluant Linux, Windows, macOS et les environnements
  cloud.
disable_toc: false
further_reading:
- link: agent/
  tag: Documentation
  text: Le Datadog Agent
title: Plateformes prises en charge
---
Le Datadog Agent est pris en charge sur de nombreux systèmes d'exploitation et plateformes courants. Si votre système d'exploitation n'est pas répertorié ci-dessous, [une installation à partir de la source][1] pourrait fonctionner pour vous.

{{< tabs >}}
{{% tab "Linux" %}}

## X86 64 BITS {#64-bit-x86}

<table>
  <thead>
    <th>Système d'exploitation</th>
    <th>Versions du système d'exploitation</th>
    <th>Versions de l'Agent 5</th>
    <th>Versions de l'Agent 6</th>
    <th>Versions de l'Agent 7</th>
  </thead>
  <tr>
    <th rowspan='3'><a href='/agent/basic_agent_usage/amazonlinux/'>Amazon Linux</a></th>
    <td>2</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <td>2022</td>
    <td></td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <td>2023</td>
    <td></td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <th rowspan='2'><a href='/agent/basic_agent_usage/deb/'>Debian</a> (systemd)</th>
    <td>7.0 (wheezy)</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.35.2</td>
    <td><= 7.35.2</td>
  </tr>
  <tr>
    <td>>= 8.0 (jessie)</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th rowspan='2'>Debian (SysVinit)</th>
    <td>7.0 (wheezy)</td>
    <td></td>
    <td>6.6.0 - 6.35.2</td>
    <td><= 7.35.2</td>
  </tr>
  <tr>
    <td>>= 8.0 (jessie)</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th rowspan='2'><a href='/agent/basic_agent_usage/ubuntu/'>Ubuntu</a></th>
    <td>12.04</td>
    <td><i class='icon-check-bold'></td>
    <td></td>
    <td></td>
  </tr>
  <tr>
    <td>>= 14.04</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th rowspan='3'><a href='/agent/basic_agent_usage/redhat/'>RedHat/<br>CentOS/</a><br>
    <a href="/agent/basic_agent_usage/oracle">Oracle Linux</a><br></th>
    <td>5.0</td>
    <td><i class='icon-check-bold'></td>
    <td></td>
    <td></td>
  </tr>
  <tr>
    <td>6.0</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.51.1</td>
    <td><= 7.51.1</td>
  </tr>
  <tr>
    <td>>= 7.0</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/redhat/'>AlmaLinux /<br>Rocky</a></th>
    <td>>= 8.0</td>
    <td></td>
    <td>>= 6.33.0</td>
    <td>>= 7.33.0</td>
  </tr>
  <tr>
    <th rowspan='2'><a href='/agent/basic_agent_usage/suse/'>SUSE Enterprise Linux (systemd)</a></th>
    <td>11 SP4</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.32.4</td>
    <td><= 7.32.4</td>
  </tr>
  <tr>
    <td>>= 12.0</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th>SUSE Enterprise Linux (SysVinit)</th>
    <td>11 SP4</td>
    <td></td>
    <td>6.16.0 - 6.33.0</td>
    <td>7.16.0 - 7.33.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/suse/'>OpenSUSE (systemd)</a></th>
    <td>>= 15.0</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/fedora/'>Fedora</a></th>
    <td>>= 26</td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
  </tr>
</table>

Une coche ({{< X >}}) indique la prise en charge de toutes les versions mineures et versions de correctif.

## ARM V8 64 BITS {#64-bit-arm-v8}

<table>
  <thead>
    <th>Système d'exploitation</th>
    <th>Versions du système d'exploitation</th>
    <th>Versions de l'Agent 6</th>
    <th>Versions de l'Agent 7</th>
  </thead>
  <tr>
    <th rowspan=3><a href='/agent/basic_agent_usage/amazonlinux/'>Amazon Linux</a></th>
    <td>2</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <td>2022</td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <td>2023</td>
    <td>>= 6.40.0</td>
    <td>>= 7.40.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/deb/'>Debian</a> (systemd)</th>
    <td>>= 9.0 (stretch)</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/ubuntu/'>Ubuntu</a></th>
    <td>>= 16.04</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/redhat/'>RedHat /<br>CentOS/</a><br>
    <a href='/agent/basic_agent_usage/oracle/'>Oracle Linux<br></a></th>
    <td>>= 8.0</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/redhat/'>AlmaLinux /<br>Rocky</a></th>
    <td>>= 8.0</td>
    <td>>= 6.33.0</td>
    <td>>= 7.33.0</td>
  </tr>
  <tr>
    <th><a href='/agent/basic_agent_usage/fedora/'>Fedora</a></th>
    <td>>= 27</td>
    <td>>= 6.16.0</td>
    <td>>= 7.16.0</td>
  </tr>
</table>

[1]: /fr/agent/basic_agent_usage/amazonlinux/
[2]: /fr/agent/basic_agent_usage/deb/
[3]: /fr/agent/basic_agent_usage/ubuntu/
[4]: /fr/agent/basic_agent_usage/redhat/
[7]: /fr/agent/basic_agent_usage/fedora/

{{% /tab %}}
{{% tab "Windows" %}}

<table>
  <thead>
    <th>Système d'exploitation</th>
    <th>Versions du système d'exploitation</th>
    <th>Versions de l'Agent 5</th>
    <th>Versions de l'Agent 6</th>
    <th>Versions de l'Agent 7</th>
    <th>Remarques</th>
  </thead>
  <tr>
    <th rowspan=3><a href='/agent/basic_agent_usage/windows/'>Windows Server</a></th>
    <td>2008 R2</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.45.1</td>
    <td><= 7.45.1</td>
    <td>Server 2008 R2 est concerné par un <a href="https://github.com/golang/go/issues/24489">problème connu de dérive de l'horloge lié à Go</a>.</td>
  </tr>
  <tr>
    <td>2012/R2</td>
    <td></td>
    <td><= 6.49.1</td>
    <td><= 7.49.1</td>
    <td></td>
  </tr>
  <tr>
    <td>2016, 2019, 2022, 2025</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td></td>
  </tr>
  <tr>
    <td rowspan=4>Windows</td>
    <td>7</td>
    <td><i class='icon-check-bold'></td>
    <td></td>
    <td></td>
    <td></td>
  </tr>
  <!-- Supported versions intentionally lowered from 7.49.x to 7.46.x, for more information see https://github.com/DataDog/documentation/pull/22642 -->
  <tr>
    <td>8.1</td>
    <td></td>
    <td><= 6.46.0</td>
    <td><= 7.46.0</td>
    <td></td>
  </tr>
  <tr>
    <td>10</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td></td>
  </tr>
  <tr>
    <td>11</td>
    <td></td>
    <td><i class='icon-check-bold'></td>
    <td><i class='icon-check-bold'></td>
    <td></td>
  </tr>
</table>

Une coche ({{< X >}}) indique la prise en charge de toutes les versions mineures et de tous les correctifs.

Pour installer une version spécifique de l'Agent Windows, consultez la [liste des installateurs][8].

[8]: https://ddagent-windows-stable.s3.amazonaws.com/installers_v2.json

{{% /tab %}}
{{% tab "macOS" %}}

## x86 64 bits {#64-bit-x86-1}

| Version de macOS | Agent 5   | Agent 6   | Agent 7         |
|---------------|-----------|-----------|-----------------|
| 10.10 - 10.11 | <= 5.11.3 |           |                 |
| 10.12         |           | <= 6.34.0 | <= 7.34.0       |
| 10.13         |           | <= 6.38.2 | <= 7.38.2       |
| 10.14         |           |           | 7.39.0 - 7.61.0 |
| 11            |           |           | 7.39.0 - 7.74.1 |
| 12            |           |           | 7.39.0 - 7.87.x |
| >= 13.0       |           |           | >= 7.39.0       |

## Apple ARM64 {#apple-arm64}

| Version de macOS | Agent 7               |
|---------------|-----------------------|
| 11            | 7.70.0 - 7.74.1*      |
| 12            | 7.70.0 - 7.87.x*      |
| >= 13.0       | >= 7.70.0*            |

*Les versions antérieures pour x86 64 bits peuvent être utilisées sur Apple ARM64 via l'émulation [Rosetta 2](https://support.apple.com/en-us/102527).

{{% /tab %}}

{{% tab "Cloud et conteneurs" %}}

## Prise en charge de x86 64 bits {#64-bit-x86-support}

| Agent | [Docker][5] | [Kubernetes][6] | [Azure Stack HCI OS][7]  |
|-------|-------------|-----------------|--------------------------|
| 5 | >= 1.14 | 1.3 - 1.8 ||
| 6 | >= 1.14 | >= 1.3 | Toutes les versions |
| 7 | >= 1.14 | >= 1.3 | Toutes les versions |


## Prise en charge d'ARM V8 64 bits {#64-bit-arm-v8-support}

L'Agent 6 et l'Agent 7 prennent en charge les plateformes ARM V8 64 bits suivantes :

| Plateforme    | Versions prises en charge | Prise en charge d'ARM V8 64 bits | Prise en charge de x86 64 bits |
|-------------|--------------------|-----------------------|--------------------|
| [Docker][5] | >= 1.14     | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| [Kubernetes][6] | >= 1.3   | <i class='icon-check-bold'> | <i class='icon-check-bold'> |


[5]: /fr/agent/docker/
[6]: /fr/agent/basic_agent_usage/kubernetes/
[7]: /fr/agent/basic_agent_usage/windows/

{{% /tab %}}

{{% tab "AIX" %}}

## Agent 7 {#agent-7}

L'Agent 7.85.0 et les versions ultérieures prennent en charge les versions [AIX][1] suivantes :

- 7.2 TL5 et versions ultérieures
- 7.3 TL1 et versions ultérieures

## Datadog UNIX Agent {#datadog-unix-agent}

Le [Datadog UNIX Agent][2] est l'Agent historique pour AIX. Il prend en charge les versions AIX suivantes :

- 6.1 TL9 SP6
- 7.1 TL5 SP3
- 7.2 TL3 SP0
- 7.3 TL3 SP0

**Remarque** : Le Datadog UNIX Agent est développé pour des architectures système spécifiques et diffère des Agents Windows, Linux et macOS.

[1]: /fr/agent/supported_platforms/aix/
[2]: /fr/agent/guide/install-unix-agent-aix/
{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/supported_platforms/source/