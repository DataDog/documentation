---
title: Setting up Workload Protection on Docker
description: Enable Workload Protection on Docker with the Datadog Agent.
aliases:
  - /security/workload_protection/setup/agent/docker
disable_toc: false
---

Use the following instructions to enable Workload Protection.

{{< partial name="security-platform/WP-billing-note.html" >}}

## Prerequisites

- Datadog Agent version `7.46` or later.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info"><strong>{{< region-param key="dd_site_name" >}} Remote Configuration requirements:</strong> Remote Configuration is not enabled by default on US1-FED and US2-FED. Enable it in <a href="https://app.datadoghq.com/organization-settings/remote-config">Organization Settings &gt; Remote Configuration</a>. Agents reporting to US1-FED or US2-FED, or running in FIPS mode, must explicitly set <code>remote_configuration.enabled: true</code> in <code>datadog.yaml</code> (or set <code>DD_REMOTE_CONFIGURATION_ENABLED=true</code>). Without Remote Configuration, managed default-rule updates, custom rules pushed over Remote Configuration, Active Protection, and signal remediation do not work.</div>
{{< /site-region >}}

## Installation

The following command starts the Runtime Security Agent and `system-probe` in a Docker environment:

{{< code-block lang="shell" filename="docker-runtime-security.sh" >}}

docker run -d --name dd-agent \
  --cgroupns host \
  --pid host \
  --security-opt apparmor:unconfined \
  --cap-add SYS_ADMIN \
  --cap-add SYS_RESOURCE \
  --cap-add SYS_PTRACE \
  --cap-add NET_ADMIN \
  --cap-add NET_BROADCAST \
  --cap-add NET_RAW \
  --cap-add IPC_LOCK \
  --cap-add CHOWN \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /etc/passwd:/etc/passwd:ro \
  -v /etc/group:/etc/group:ro \
  -v /:/host/root:ro \
  -v /sys/kernel/debug:/sys/kernel/debug \
  -v /etc/os-release:/etc/os-release \
  -e DD_COMPLIANCE_CONFIG_ENABLED=true \
  -e DD_COMPLIANCE_CONFIG_HOST_BENCHMARKS_ENABLED=true \
  -e DD_RUNTIME_SECURITY_CONFIG_ENABLED=true \
  -e DD_RUNTIME_SECURITY_CONFIG_REMOTE_CONFIGURATION_ENABLED=true \
  -e HOST_ROOT=/host/root \
  -e DD_API_KEY=<API KEY> \
  registry.datadoghq.com/agent:7

{{< /code-block >}}

