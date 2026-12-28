---
description: Lista completa de sistemas operativos y plataformas compatibles con el
  Datadog Agent, incluyendo Linux, Windows, macOS y entornos en la nube.
disable_toc: false
further_reading:
- link: agent/
  tag: Documentación
  text: El Datadog Agent
title: Plataformas compatibles
---
El Datadog Agent es compatible con una variedad de sistemas operativos y plataformas de uso común. Si su sistema operativo no aparece en la lista a continuación, una [instalación desde el código fuente][1] podría servirle.

{{< tabs >}}
{{% tab "Linux" %}}

## X86 de 64 bits {#64-bit-x86}

<table>
  <thead>
    <th>Sistema operativo</th>
    <th>Versiones del SO</th>
    <th>Versiones del Agent 5</th>
    <th>Versiones del Agent 6</th>
    <th>Versiones del Agent 7</th>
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

Una marca de verificación ({{< X >}}) indica compatibilidad con todas las versiones menores y de parches.

## ARM V8 de 64 bits {#64-bit-arm-v8}

<table>
  <thead>
    <th>Sistema operativo</th>
    <th>Versiones del SO</th>
    <th>Versiones del Agent 6</th>
    <th>Versiones del Agent 7</th>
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

[1]: /es/agent/basic_agent_usage/amazonlinux/
[2]: /es/agent/basic_agent_usage/deb/
[3]: /es/agent/basic_agent_usage/ubuntu/
[4]: /es/agent/basic_agent_usage/redhat/
[7]: /es/agent/basic_agent_usage/fedora/

{{% /tab %}}
{{% tab "Windows" %}}

<table>
  <thead>
    <th>Sistema operativo</th>
    <th>Versiones del SO</th>
    <th>Versiones del Agent 5</th>
    <th>Versiones del Agent 6</th>
    <th>Versiones del Agent 7</th>
    <th>Notas</th>
  </thead>
  <tr>
    <th rowspan=3><a href='/agent/basic_agent_usage/windows/'>Windows Server</a></th>
    <td>2008 R2</td>
    <td><i class='icon-check-bold'></td>
    <td><= 6.45.1</td>
    <td><= 7.45.1</td>
    <td>Server 2008 R2 se ve afectado por un <a href="https://github.com/golang/go/issues/24489">problema conocido relacionado con el desfase del reloj y Go</a>.</td>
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

Una marca de verificación ({{< X >}}) indica compatibilidad con todas las versiones menores y de parches.

Para instalar una versión específica del Agent de Windows, consulte la [lista del instalador][8].

[8]: https://ddagent-windows-stable.s3.amazonaws.com/installers_v2.json

{{% /tab %}}
{{% tab "macOS" %}}

## X86 de 64 bits {#64-bit-x86-1}

| Versión de macOS | Agent 5   | Agent 6   | Agent 7         |
|---------------|-----------|-----------|-----------------|
| 10.10 - 10.11 | <= 5.11.3 |           |                 |
| 10.12         |           | <= 6.34.0 | <= 7.34.0       |
| 10.13         |           | <= 6.38.2 | <= 7.38.2       |
| 10.14         |           |           | 7.39.0 - 7.61.0 |
| 11            |           |           | 7.39.0 - 7.74.1 |
| 12            |           |           | 7.39.0 - 7.87.x |
| >= 13.0       |           |           | >= 7.39.0       |

## Apple ARM64 {#apple-arm64}

| Versión de macOS | Agent 7               |
|---------------|-----------------------|
| 11            | 7.70.0 - 7.74.1*      |
| 12            | 7.70.0 - 7.87.x*      |
| >= 13.0       | >= 7.70.0*            |

*Es posible utilizar versiones anteriores para X86 de 64 bits en Apple ARM64 mediante la emulación de [Rosetta 2](https://support.apple.com/en-us/102527).

{{% /tab %}}

{{% tab "Nube y contenedores" %}}

## Compatibilidad con X86 de 64 bits {#64-bit-x86-support}

| Agent | [Docker][5] | [Kubernetes][6] | [Azure Stack HCI OS][7]  |
|-------|-------------|-----------------|--------------------------|
| 5 | >= 1.14 | 1.3 - 1.8 ||
| 6 | >= 1.14 | >= 1.3 | Todas las versiones |
| 7 | >= 1.14 | >= 1.3 | Todas las versiones |


## Compatibilidad con ARM V8 de 64 bits {#64-bit-arm-v8-support}

Agent 6 y Agent 7 son compatibles con las siguientes plataformas ARM V8 de 64 bits:

| Plataforma    | Versiones compatibles | Compatibilidad con ARM V8 de 64 bits | Compatibilidad con X86 de 64 bits |
|-------------|--------------------|-----------------------|--------------------|
| [Docker][5] | >= 1.14     | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| [Kubernetes][6] | >= 1.3   | <i class='icon-check-bold'> | <i class='icon-check-bold'> |


[5]: /es/agent/docker/
[6]: /es/agent/basic_agent_usage/kubernetes/
[7]: /es/agent/basic_agent_usage/windows/

{{% /tab %}}

{{% tab "AIX" %}}

## Agent 7 {#agent-7}

Agent 7.85.0 y las versiones posteriores son compatibles con las siguientes versiones de [AIX][1]:

- 7.2 TL5 y versiones posteriores
- 7.3 TL1 y versiones posteriores

## Datadog UNIX Agent {#datadog-unix-agent}

El [Datadog UNIX Agent][2] es el Agent heredado para AIX. Es compatible con las siguientes versiones de AIX:

- 6.1 TL9 SP6
- 7.1 TL5 SP3
- 7.2 TL3 SP0
- 7.3 TL3 SP0

**Nota**: El Datadog UNIX Agent está desarrollado para arquitecturas de sistema específicas y es distinto de los Agents de Windows, Linux y macOS.

[1]: /es/agent/supported_platforms/aix/
[2]: /es/agent/guide/install-unix-agent-aix/
{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/supported_platforms/source/