---
title: Run Synthetic Tests from Private Locations
description: Run Synthetic API and browser tests from private locations
aliases:
- /synthetics/private_locations
further_reading:
    - link: 'https://www.datadoghq.com/blog/synthetic-private-location-monitoring-datadog/'
      tag: 'Blog'
      text: 'Monitor your Synthetic private locations with Datadog'
    - link: /getting_started/synthetics/private_location
      tag: 'Documentation'
      text: 'Getting Started with Private Locations'
    - link: '/synthetics/private_locations/monitoring'
      tag: 'Documentation'
      text: 'Monitor your Private Locations'
    - link: '/synthetics/private_locations/dimensioning'
      tag: 'Documentation'
      text: 'Dimension your Private Locations'
    - link: "https://www.datadoghq.com/architecture/protect-sensitive-data-with-synthetics-private-location-runners/"
      tag: "Architecture Center"
      text: "Protect Sensitive Data with Synthetics Private Location Runners"
    - link: 'https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_private_location'
      tag: "External Site"
      text: 'Create and manage Synthetic Private Locations with Terraform'
---

## Overview

Private locations allow you to **monitor internal-facing applications or any private endpoints** that aren't accessible from the public internet. They can also be used to:

* **Create custom Synthetic locations** in areas that are mission-critical to your business.
* **Verify application performance in your internal CI environment** before you release new features to production with [Continuous Testing and CI/CD][28].
* **Compare application performance** from both inside and outside your internal network.
* **[Authenticate Synthetic Monitoring tests using Kerberos SSO][33]** for internal Windows-based sites and APIs.

{{< img src="synthetics/private_locations/private_locations_worker_1.png" alt="Architecture diagram of how a private location works in Synthetic Monitoring" style="width:100%;">}}

Private locations come as Docker containers or Windows services that you can install inside of your private network. After you create and install a private location, you can assign [Synthetic tests][29] to it, like with any managed location.

Your private location worker pulls your test configurations from Datadog's servers using HTTPS, executes the test on a schedule or on-demand, and returns the test results to Datadog's servers. You can then visualize your private locations test results in a completely identical manner to how you would visualize tests running from managed locations:

{{< img src="synthetics/private_locations/test_results_pl.png" alt="Assign a Synthetic test to a private location" style="width:100%;">}}

## Prerequisites

To use private locations for [Continuous Testing tests][23], you need v1.27.0 or later.

{{< tabs >}}
{{% tab "Docker" %}}

Private locations are Docker containers that you can install anywhere inside your private network. You can access the [private location worker image][101] on Docker hub. It can run on a Linux-based OS or Windows OS if the [Docker engine][102] is available on your host and can run in Linux containers mode.**\***

You can also run the private location worker with Podman. See the **Podman** tab in [Install your private location](#install-your-private-location).

{{< site-region region="gov,gov2" >}}

If you require FIPS support, use the [FIPS compliant image][26] on Docker hub.

[26]: https://hub.docker.com/r/datadog/synthetics-private-location-worker-fips

{{< /site-region >}}

**\*** **Use and operation of this software is governed by the End User License Agreement available [here][103].**

[101]: https://hub.docker.com/r/datadog/synthetics-private-location-worker
[102]: https://docs.docker.com/engine/install/
[103]: https://www.datadoghq.com/legal/eula/

{{% /tab %}}
{{% tab "Helm chart" %}}

Private locations are Kubernetes deployments that you can install on your Kubernetes cluster with Helm. The [helm chart][101] can run on Linux-based Kubernetes.

**Note**: Use and operation of this software is governed by the [End-User License Agreement][103].

[101]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location
[103]: https://www.datadoghq.com/legal/eula/

{{% /tab %}}
{{% tab "Windows" %}}

Private locations are Windows services that you can install anywhere inside your private network using an [MSI file][101]. Run this file from the virtual or physical machine that you would like to install the private location on.**\***

**\*** **Use and operation of this software is governed by the End User License Agreement available [here][102].**

This machine's requirements are listed in the table below. PowerShell scripting must be enabled on the machine where you are installing the private location worker.

| System | Requirements |
|---|---|
| OS | Windows Server 2025, Windows Server 2022, Windows Server 2019, Windows Server 2016, Windows 11, or Windows 10. |
| RAM | 4GB minimum. 8GB recommended. |
| CPU | Intel or AMD processor with 64-bit support. 2.8 GHz or faster processor recommended. |

**Note:** Browser tests require browsers installed on the Windows server:
- Windows Private Location 1.71.0 and later: Chrome and Firefox are included. Install Edge separately.
- Windows Private Location 1.70.0 and earlier: Install Chrome, Edge, and Firefox.

You must install .NET version 4.7.2 or later on your computer before using the MSI installer.

**Enable FIPS 140-2 cryptographic mode**: </br>
Enable FIPS-compliant cryptographic modules for secure communications. The Windows host must be running in Windows FIPS mode to use this option. Available in Private Location `v1.63.0` and above.

{{< img src="synthetics/private_locations/synthetics_pl_windows_fips_2.png" alt="Synthetics Private Location Worker wizard, MSI installer. FIPS 140-2 cryptographic mode setting is displayed." style="width:80%;" >}}

[101]: https://ddsynthetics-windows.s3.amazonaws.com/datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi
[102]: https://www.datadoghq.com/legal/eula/

{{% /tab %}}
{{< /tabs >}}

### Datadog private locations endpoints

To pull test configurations and push test results, the private location worker needs access to the following Datadog API endpoints.

| Port | Endpoint                               | Description                                                   |
| ---- | -------------------------------------- | ------------------------------------------------------------- |
| 443  | {{< region-param key=synthetics_intake_endpoint code="true" >}} | Used by the private location to pull test configurations and push test results to Datadog using an in-house protocol based on [AWS Signature Version 4 protocol][1].{{< site-region region="gov,gov2" >}} For versions `1.32.0` and later, requests from **Linux containerized Private Locations** are Federal Information Processing Standards (FIPS) compliant. For **Windows Private Locations**, FIPS-compliant encryption is supported in version `1.63.0` and later.{{< /site-region >}} |

[1]: https://docs.aws.amazon.com/general/latest/gr/signature-version-4.html

{{< site-region region="eu" >}}

**Note**: These domains are pointing to a set of static IP addresses. These addresses can be found at https://ip-ranges.datadoghq.eu.

{{< /site-region >}}

## Set up your private location

Only users with the **Synthetics Private Locations Write** role can create private locations. For more information, see [Permissions](#permissions).

### Create your private location

Navigate to [{{< ui >}}Synthetic Monitoring{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Private Locations{{< /ui >}}][22] and click {{< ui >}}Add Private Location{{< /ui >}}.

{{< img src="synthetics/private_locations/synthetics_pl_add_1.png" alt="Create a private location" style="width:90%;">}}

Fill out your private location details:

1. Specify your private location's {{< ui >}}Name{{< /ui >}} and {{< ui >}}Description{{< /ui >}}.
2. Add any {{< ui >}}Tags{{< /ui >}} you would like to associate with your private location.
3. Choose one of your existing {{< ui >}}API Keys{{< /ui >}}. Selecting an API key allows communication between your private location and Datadog. If you don't have an existing API key, click {{< ui >}}Generate API key{{< /ui >}} to create one on the dedicated page. Only `Name` and `API key` fields are mandatory.
4. Set access for your private location and click {{< ui >}}Save Location and Generate Configuration File{{< /ui >}}. Datadog creates your private location and generates the associated configuration file.

{{< img src="synthetics/private_locations/pl_creation_1.png" alt="Add details to private location" style="width:85%;">}}

### Configure your private location

Configure your private location by customizing the generated configuration file. When you add initial configuration parameters such as [proxies](#proxy-configuration) and [blocked reserved IPs](#blocking-reserved-ips) in **Step 3**, your generated configuration file updates automatically in **Step 4**.

You can access advanced options to adjust the configuration based on your internal network setup. For more information about the `help` command, see [Configuration][5].

#### Proxy configuration

If the traffic between your private location and Datadog has to go through a proxy, specify your proxy URL as `http://<YOUR_USER>:<YOUR_PWD>@<YOUR_IP>:<YOUR_PORT>` to add the associated `proxyDatadog` parameter to your generated configuration file.

{{<img src="synthetics/private_locations/pl_proxy_1.png" alt="Add a proxy to your private location configuration file" style="width:90%;">}}

#### Blocking reserved IPs

New private locations block the reserved IP ranges by default ([IPv4 address registry][6] and [IPv6 address registry][7]). Tests can't reach endpoints in these ranges unless you allow them.

<div class="alert alert-info">In worker version 1.76.0 and later, the worker blocks reserved IP ranges by default for all private locations, not only new ones. This default applies if no configuration file, environment variable, or command-line option sets <code>enableDefaultBlockedIpRanges</code>.</div>

Some of the endpoints you want to test might be in the blocked reserved IP ranges. To allow access to them, add their IPs, CIDRs, or domain names. This adds the associated `allowedIPRanges` parameters to your generated configuration file. You can also enter domain names in the {{< ui >}}Allowed domain names{{< /ui >}} input to add the associated `allowedDomainNames` parameter. Domain names match the full hostname and support the `*` wildcard (for example, `*.example.com`). Requests to an allowed domain name bypass the reserved IP block.

To disable the block entirely, turn off {{< ui >}}Block reserved IPs{{< /ui >}} or set `enableDefaultBlockedIpRanges` to `false` in your configuration file. Datadog doesn't recommend this, because tests can then reach all reserved IP ranges. Instead, allow only the addresses that your tests need.

For recommended egress settings and examples, see [Private Location Network Security Hardening][35].

{{< img src="synthetics/private_locations/pl_reserved_ips_1.png" alt="Configure reserved IPs" style="width:90%;">}}

### View your configuration file

After adding the appropriate options to your private location configuration file, you can copy and paste this file into your working directory. The configuration file contains secrets for private location authentication, test configuration decryption, and test result encryption.

{{< img src="synthetics/private_locations/pl_view_file_1.png" alt="Configure reserved IPs" style="width:90%;">}}

Datadog does not store your secrets, so store them locally before clicking {{< ui >}}View Installation Instructions{{< /ui >}}.

**Note:** You need to be able to reference these secrets again if you decide to add more workers or install workers on another host.

To install the worker, see [Install your private location](#install-your-private-location). The section has steps for Docker, Podman, Kubernetes, Amazon ECS, AWS Fargate, Amazon EKS, and Windows.

### Install your private location

You can use `DATADOG_API_KEY`, `DATADOG_ACCESS_KEY`, `DATADOG_SECRET_ACCESS_KEY`, `DATADOG_PUBLIC_KEY_PEM` and `DATADOG_PRIVATE_KEY` environment variables in your task definition.

Launch your private location on:

{{< tabs >}}
{{% tab "Docker" %}}

Run this command to boot your private location worker by mounting your configuration file to the container. The `$PWD` in the command below refers to the directory you run the command from, so replace it with the path to wherever your `<MY_WORKER_CONFIG_FILE_NAME>.json` file is stored. The path before the colon (the location on your host machine) can be any directory; only the path after the colon (`/etc/datadog/synthetics-check-runner.json`) must match exactly, since that is where the worker expects to find its configuration inside the container:

```shell
docker run -d --restart unless-stopped -v $PWD/<MY_WORKER_CONFIG_FILE_NAME>.json:/etc/datadog/synthetics-check-runner.json datadog/synthetics-private-location-worker:latest
```

**Note**: Configuration files generated for new private locations block reserved IPs by default. When reserved IP blocking is enabled, add the NET_ADMIN [Linux capabilities][26] to your private location container.

This command starts a Docker container and makes your private location ready to run tests. **Datadog recommends running the container in detached mode with proper restart policy.**

[26]: https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities

{{< /tab >}}

{{% tab "Docker Compose" %}}

You can run the private location worker with Docker Compose in two modes:

- **Standard (single-container)**: Runs all worker processes in one container. Requires `sudo` inside the container and `NET_ADMIN` for `iptables` reserved IP blocking.
- **Non-root (multi-container)**: Runs the long-running worker processes in separate non-root containers with read-only root file systems, `cap_drop: [ALL]`, and `no-new-privileges:true`. Uses a one-shot root setup service with only the `CHOWN` capability for volume ownership. Does not use `sudo` or `NET_ADMIN`.

#### Standard (single-container)

1. Create a `docker-compose.yml` file with:

    ```yaml
    version: "3"
    services:
        synthetics-private-location-worker:
            image: datadog/synthetics-private-location-worker:latest
            volumes:
                - PATH_TO_PRIVATE_LOCATION_CONFIG_FILE:/etc/datadog/synthetics-check-runner.json
    ```
    **Note**: Configuration files generated for new private locations block reserved IPs by default. In single-container mode, add the `NET_ADMIN` [Linux capability][26] to your private location container when reserved IP blocking is enabled.

2. Start your container with:

    ```shell
    docker-compose -f docker-compose.yml up
    ```

#### Non-root (multi-container)

Non-root mode requires private location worker image version `1.76.3` or later and Docker Compose v2 (`docker compose`). It runs `pl-worker`, `pl-deno-executor`, `pl-browser-pool`, and (optionally) `pl-traceroute-server` as separate non-root services, with two one-shot setup services (`pl-init-chown` and `pl-init-policies`) that prepare shared volumes before the daemons start.

| Container | Capabilities | Network | Purpose |
| --- | --- | --- | --- |
| `pl-deno-executor` | None | `none` | Executes JavaScript steps over a Unix socket |
| `pl-browser-pool` | None | `synthetics-pl-browser` (internal) | Runs Chrome, Edge, and Firefox tests |
| `pl-traceroute-server` (optional) | `NET_RAW` | `synthetics-pl-traceroute` | Runs network path and traceroute checks |
| `pl-worker` | None | `synthetics-pl`, `synthetics-pl-browser`, `synthetics-pl-traceroute` | Polls Datadog and runs API tests |

`pl-browser-pool` has no route to the internet. It shares the internal `synthetics-pl-browser` network with `pl-worker` only, and every browser request goes through the worker's forward proxy. Your IP and domain rules apply to browser tests without host `iptables` rules. `pl-traceroute-server` gets its own network because `NET_RAW` lets it forge packets.

1. Generate the authentication tokens for `pl-browser-pool` and `pl-traceroute-server` in the directory where you create `docker-compose.yml`. They are saved in files only you can read, so they do not show in the host's process list. Keep these files: Docker Compose reuses them when it recreates containers, for example during an upgrade:

    ```shell
    (
      umask 077
      echo "BROWSER_POOL_ADMIN_TOKEN=$(openssl rand -hex 32)" > pl-browser-pool.env
      echo "DATADOG_TRACEROUTE_AUTH_TOKEN=$(openssl rand -hex 32)" > pl-traceroute.env
    )
    ```

2. Create a `docker-compose.yml` file in the same directory as your token files and replace `<MY_WORKER_CONFIG_FILE_NAME>.json` with your worker configuration filename.

    - `pl-deno-executor`, `pl-browser-pool`, and `pl-traceroute-server` set memory, CPU, and process limits so a runaway browser or script stays in its container. All four long-running services disable core dumps. `pl-browser-pool` needs about 1.2 GB of memory per concurrent test: `12g` fits the default `concurrency` of 10. Adjust `mem_limit` and `cpus` if you change `concurrency`.
    - Browsers reach the worker's forward proxy at its fixed address on `synthetics-pl-browser`, `172.30.2.10`. This must be an IP address: Chrome resolves names through the worker's DNS firewall, which cannot resolve Docker container names. If `172.30.2.0/24` is already used on your host, pick another subnet under `networks.synthetics-pl-browser` and update both `172.30.2.10` values in `pl-worker`.
    - If your security policy does not allow `NET_RAW`, remove the `pl-traceroute-server` service, the `synthetics-pl-traceroute` network, and from `pl-worker`: the `synthetics-pl-traceroute` network, `pl-traceroute.env`, the `pl-traceroute-server` dependency, and both `DATADOG_TRACEROUTE_*` environment variables.

    ```yaml
    networks:
      synthetics-pl:
      synthetics-pl-browser:
        internal: true
        ipam:
          config:
            - subnet: 172.30.2.0/24
      synthetics-pl-traceroute:

    volumes:
      pl-deno-socket:
      pl-pki:
      pl-chrome-policies:
      pl-edge-policies:

    services:
      pl-init-chown:
        image: datadog/synthetics-private-location-worker:latest
        user: "0:0"
        read_only: true
        network_mode: none
        cap_drop:
          - ALL
        cap_add:
          - CHOWN
        security_opt:
          - no-new-privileges:true
        restart: "no"
        volumes:
          - pl-deno-socket:/run/deno-executor
          - pl-pki:/run/pki
          - pl-chrome-policies:/run/policies/chrome
          - pl-edge-policies:/run/policies/edge
        entrypoint: ["sh", "-c"]
        command:
          - "chown 0:502 /run/deno-executor && chmod 0770 /run/deno-executor && chown 501:501 /run/pki /run/policies/chrome /run/policies/edge"

      pl-init-policies:
        image: datadog/synthetics-private-location-worker:latest
        user: "501:501"
        read_only: true
        network_mode: none
        cap_drop:
          - ALL
        security_opt:
          - no-new-privileges:true
        restart: "no"
        depends_on:
          pl-init-chown:
            condition: service_completed_successfully
        volumes:
          - pl-chrome-policies:/run/policies/chrome
          - pl-edge-policies:/run/policies/edge
        entrypoint: ["bash", "-c"]
        command:
          - >-
            set -euo pipefail;
            shopt -s nullglob;
            rm -f /run/policies/chrome/*.json /run/policies/edge/*.json;
            for f in /etc/opt/chrome/policies/managed/*.json; do cp "$$f" /run/policies/chrome/; done;
            for f in /etc/opt/edge/policies/managed/*.json; do cp "$$f" /run/policies/edge/; done

      pl-deno-executor:
        image: datadog/synthetics-private-location-worker:latest
        restart: unless-stopped
        user: "502:502"
        read_only: true
        network_mode: none
        cap_drop:
          - ALL
        security_opt:
          - no-new-privileges:true
        mem_limit: 1g
        cpus: 1
        pids_limit: 1024
        ulimits:
          core: 0
        logging:
          options:
            max-size: "10m"
            max-file: "3"
        tmpfs:
          - /tmp
        depends_on:
          pl-init-chown:
            condition: service_completed_successfully
        volumes:
          - pl-deno-socket:/run/deno-executor
        healthcheck:
          test: ["CMD", "node", "--no-warnings", "/home/dog/packages/runtime/deno-executor/dist/cli/healthcheck.js", "/run/deno-executor/deno-executor.sock"]
          interval: 30s
          start_period: 30s
        entrypoint: ["node"]
        command:
          - "--no-warnings"
          - "/home/dog/packages/runtime/deno-executor/dist/cli/daemon.js"
          - "/run/deno-executor/deno-executor.sock"

      pl-browser-pool:
        image: datadog/synthetics-private-location-worker:latest
        restart: unless-stopped
        user: "65534:65534"
        read_only: true
        networks:
          - synthetics-pl-browser
        cap_drop:
          - ALL
        security_opt:
          - no-new-privileges:true
        mem_limit: 12g
        cpus: 4
        pids_limit: 4096
        ulimits:
          core: 0
        logging:
          options:
            max-size: "10m"
            max-file: "3"
        tmpfs:
          - /tmp
        shm_size: 2g
        env_file:
          - pl-browser-pool.env
        environment:
          BROWSER_POOL_PORT: "9444"
          BROWSER_POOL_HOST: pl-browser-pool
          POD_IP: pl-browser-pool
          CERTIFICATE_STORE: /home/dog/.pki/nssdb
        depends_on:
          pl-init-policies:
            condition: service_completed_successfully
        volumes:
          - pl-pki:/home/dog/.pki:ro
          - pl-chrome-policies:/etc/opt/chrome/policies/managed:ro
          - pl-edge-policies:/etc/opt/edge/policies/managed:ro
        healthcheck:
          test: ["CMD", "node", "-e", "fetch('http://pl-browser-pool:9444/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
          interval: 30s
          start_period: 30s
        entrypoint: ["/usr/local/bin/dumb-init", "--"]
        command:
          - "node"
          - "--no-warnings"
          - "/home/dog/packages/runtime/browser-pool/dist/cli/daemon.js"

      # Optional: omit this service if your security policy does not allow NET_RAW.
      pl-traceroute-server:
        image: datadog/synthetics-private-location-worker:latest
        restart: unless-stopped
        user: "65534:65534"
        read_only: true
        networks:
          - synthetics-pl-traceroute
        cap_drop:
          - ALL
        cap_add:
          - NET_RAW
        security_opt:
          - no-new-privileges:true
        mem_limit: 128m
        cpus: 0.5
        pids_limit: 128
        ulimits:
          core: 0
        logging:
          options:
            max-size: "10m"
            max-file: "3"
        env_file:
          - pl-traceroute.env
        healthcheck:
          test: ["CMD", "wget", "-q", "-T", "2", "-O", "/dev/null", "http://127.0.0.1:3765/health"]
          interval: 30s
          start_period: 30s
        entrypoint: ["/usr/bin/datadog-traceroute-server"]
        command:
          - "--addr"
          - ":3765"
          - "--log-level"
          - "info"

      pl-worker:
        image: datadog/synthetics-private-location-worker:latest
        restart: unless-stopped
        user: "501"
        read_only: true
        stop_grace_period: 10m
        networks:
          synthetics-pl:
          synthetics-pl-browser:
            ipv4_address: 172.30.2.10
          synthetics-pl-traceroute:
        cap_drop:
          - ALL
        security_opt:
          - no-new-privileges:true
        ulimits:
          core: 0
        logging:
          options:
            max-size: "10m"
            max-file: "3"
        tmpfs:
          - /tmp
          - /usr/local/bin/log:uid=501,gid=501
        sysctls:
          - net.ipv4.ping_group_range=501 501
        env_file:
          - pl-browser-pool.env
          - pl-traceroute.env
        environment:
          DENO_EXECUTOR_SOCKET_PATH: /run/deno-executor/deno-executor.sock
          DATADOG_BROWSER_POOL_URL: http://pl-browser-pool:9444
          DATADOG_BROWSER_FORWARD_PROXY: "true"
          POD_IP: 172.30.2.10
          DATADOG_TRACEROUTE_USE_HTTP: "true"
          DATADOG_TRACEROUTE_HTTP_URL: http://pl-traceroute-server:3765
        depends_on:
          pl-deno-executor:
            condition: service_healthy
          pl-browser-pool:
            condition: service_healthy
          pl-traceroute-server:
            condition: service_healthy
        volumes:
          - ./<MY_WORKER_CONFIG_FILE_NAME>.json:/etc/datadog/synthetics-check-runner.json:ro
          - pl-deno-socket:/run/deno-executor
          - pl-pki:/home/dog/.pki
          - pl-chrome-policies:/etc/opt/chrome/policies/managed
          - pl-edge-policies:/etc/opt/edge/policies/managed
        entrypoint: ["/bin/bash"]
        command:
          - "/home/dog/scripts/multi-pod/start-worker.sh"
          - "--config=/etc/datadog/synthetics-check-runner.json"
    ```

3. Start the private location:

    ```shell
    docker compose up -d
    ```

    `pl-init-chown` sets volume ownership and exits, `pl-init-policies` copies browser policies from the image and exits, and `pl-worker` starts after the daemon services report healthy.

##### Stop the private location

To stop the private location, stop `pl-worker` first so that in-flight tests finish within its 10-minute grace period (`stop_grace_period: 10m`). Then remove the stopped containers while keeping the volumes and `.env` files:

```shell
docker compose stop pl-worker
docker compose down
```

##### Upgrade the worker image

To upgrade to a newer worker image without deleting your volumes or `.env` files:

1. Stop the private location as described above (do not pass `-v` to `docker compose down`).
2. Pull the newer image. If you pinned a specific version tag in `docker-compose.yml`, update the image tag on every service first:

    ```shell
    docker compose pull
    ```

3. Start the private location again. `pl-init-chown` and `pl-init-policies` rerun automatically to refresh browser policies from the new image:

    ```shell
    docker compose up -d
    ```

##### Limits compared to standard mode

- **No in-container `iptables` firewall**: Because `NET_ADMIN` is dropped, the worker cannot apply `iptables` rules. API tests and browser tests still enforce `enableDefaultBlockedIpRanges`, `allowedIPRanges`, `blockedIPRanges`, `allowedDomainNames`, `blockedDomainNames`, and `allowCriticalInfraRequests`, because browsers can only reach the internet through the worker's forward proxy. Chrome and Edge also use the worker's DNS-over-HTTPS browser firewall. Use worker version `1.77.0` or later to also block loopback addresses for browser tests that use the forward proxy. To block direct egress from `pl-traceroute-server` at the network layer, configure host-level egress rules on the `synthetics-pl-traceroute` network (for example, in the `DOCKER-USER` `iptables` chain).
- **Traceroute requires `NET_RAW`**: Only `pl-traceroute-server` requests `NET_RAW`. Traceroute and network path features are unavailable if you omit `pl-traceroute-server`.
- **ICMP ping requires `net.ipv4.ping_group_range`**: Unprivileged ping inside `pl-worker` requires the `net.ipv4.ping_group_range=501 501` sysctl. If your Docker host restricts this sysctl, ICMP ping tests fail.
- **Shared memory for browsers**: `pl-browser-pool` requires `shm_size: 2g`. Docker's default `64m` `/dev/shm` limit crashes browser renderers on heavier pages.
- **Log rotation**: The `logging.options` settings apply to the default `json-file` and `local` logging drivers. Remove the `logging` blocks if your Docker host uses another logging driver.

[26]: https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities

{{< /tab >}}

{{% tab "Podman" %}}

The Podman setup is similar to Docker, with these differences:

- To run ICMP tests, allow unprivileged ping on the host and add the `NET_RAW` capability.
- Podman has no daemon. A restart policy restarts the worker if it stops, but not after the host restarts. To start the worker at boot, see step 3.

These steps run the worker as a rootless container, which is the default when you run `podman` without `sudo`.

1. Allow unprivileged ping on the host. Rootless containers send ICMP traffic through the host's ping sockets, so without this setting, ICMP tests report 100% packet loss:

   ```shell
   sudo sysctl -w "net.ipv4.ping_group_range=0 2147483647"
   ```

   This setting resets when the host restarts. To keep it, add it to a file in `/etc/sysctl.d/`:

   ```shell
   echo "net.ipv4.ping_group_range=0 2147483647" | sudo tee /etc/sysctl.d/99-synthetics-ping.conf
   ```

2. Run this command to start your private location worker in detached mode, with your configuration file mounted to the container. Replace `$PWD` with the directory that contains your `<MY_WORKER_CONFIG_FILE_NAME>.json` file. Keep the path after the colon, `/etc/datadog/synthetics-check-runner.json`, as shown:

   ```shell
   podman run -d --restart always --cap-add=NET_RAW -v $PWD/<MY_WORKER_CONFIG_FILE_NAME>.json:/etc/datadog/synthetics-check-runner.json gcr.io/datadoghq/synthetics-private-location-worker:latest
   ```

   - If you block reserved IP addresses, also add `--cap-add=NET_ADMIN`.
   - On hosts with SELinux in enforcing mode, such as Fedora or RHEL, add `:Z` to the end of the volume mount. This lets the container read the configuration file.

3. To start the worker when the host restarts, enable the user-level `podman-restart` service. This service starts containers that use the `always` restart policy. Also enable lingering, so your user's services start at boot without a login session:

   ```shell
   systemctl --user enable podman-restart.service
   sudo loginctl enable-linger $USER
   ```

   On Podman 4.4 and later, you can use a Quadlet file instead to run the worker as a systemd service. For more information, see the [Podman Quadlet documentation][101].

[101]: https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html

{{< /tab >}}

{{% tab "Kubernetes Deployment" %}}

To deploy the private locations worker in a secure manner, set up and mount a Kubernetes Secret resource in the container under `/etc/datadog/synthetics-check-runner.json`.

1. Create a Kubernetes Secret with the previously created JSON file by executing the following:

    ```shell
    kubectl create secret generic private-location-worker-config --from-file=<MY_WORKER_CONFIG_FILE_NAME>.json
    ```

2. Use deployments to describe the desired state associated with your private locations. Create the following `private-location-worker-deployment.yaml` file:

    ```yaml
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: datadog-private-location-worker
      namespace: default
    spec:
      selector:
        matchLabels:
          app: private-location
      template:
        metadata:
          name: datadog-private-location-worker
          labels:
            app: private-location
        spec:
          containers:
          - name: datadog-private-location-worker
            image: datadog/synthetics-private-location-worker
            volumeMounts:
            - mountPath: /etc/datadog/synthetics-check-runner.json
              name: worker-config
              subPath: <MY_WORKER_CONFIG_FILE_NAME>
          volumes:
          - name: worker-config
            secret:
              secretName: private-location-worker-config
    ```

    **Note**: Configuration files generated for new private locations block reserved IPs by default. When reserved IP blocking is enabled, add the NET_ADMIN [Linux capabilities][26] to your private location container.

3. Apply the configuration:

    ```shell
    kubectl apply -f private-location-worker-deployment.yaml
    ```

For OpenShift, run the private location with the `anyuid` SCC. This is required for your browser test to run.

[26]: https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities

{{< /tab >}}

{{% tab "Helm chart" %}}

The [Datadog Synthetic Monitoring Private Location Helm chart][2] supports two deployment modes:

- **Standard (single-container)**: Runs all worker processes in one container and uses `iptables` (`NET_ADMIN`) for reserved IP blocking.
- **Non-root (multi-container)**: Runs separate non-root containers in one pod without `sudo`, `NET_ADMIN`, or `allowPrivilegeEscalation`. Firewall rules are enforced with a Kubernetes NetworkPolicy.

#### Standard (single-container)

You can set environment variables in your configuration parameters that point to secrets you have already configured. To create environment variables with secrets, see the [Kubernetes documentation][3].

Alternatively:

1. Add the [Datadog Synthetics Private Location][2] to your Helm repositories:

    ```shell
    helm repo add datadog https://helm.datadoghq.com
    helm repo update
    ```

2. Install the chart with the release name `<RELEASE_NAME>` by using the previously created JSON file:

    ```shell
    helm install <RELEASE_NAME> datadog/synthetics-private-location --set-file configFile=<MY_WORKER_CONFIG_FILE_NAME>.json
    ```

**Note**: Configuration files generated for new private locations block reserved IPs by default. In single-container mode, add the `NET_ADMIN` [Linux capability][26] to your private location container when reserved IP blocking is enabled.

#### Non-root (multi-container)

Set `multiContainer.enabled=true` to run `worker`, `deno-executor`, `browser-pool`, and `traceroute-server` as separate containers in one pod. None of these containers use `sudo`, `NET_ADMIN`, or `allowPrivilegeEscalation`. This mode works on clusters that enforce `allowPrivilegeEscalation: false` and `readOnlyRootFilesystem: true`.

This mode requires private location worker image version 1.75.0 or later and Helm chart version 1.1.0 or later.

For setup instructions and configuration details, see the Helm chart README:

- [Multi-container deployment][36]: Installation steps, browser-pool Secret setup, and `restricted` Pod Security Standard configuration.
- [Firewall changes][37]: Kubernetes NetworkPolicy behavior and YAML examples.
- [OpenShift][38]: SecurityContextConstraints (SCC), fixed non-root UIDs, and OpenShift DNS port `5353` configuration.
- [Chart values][39]: Full Helm chart values reference.

[2]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location
[3]: https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/#define-container-environment-variables-using-secret-data
[26]: https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities
[36]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location#multi-container-deployment
[37]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location#firewall-changes
[38]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location#openshift
[39]: https://github.com/DataDog/helm-charts/tree/main/charts/synthetics-private-location#values

{{< /tab >}}

{{% tab "ECS" %}}

Create a new EC2 task definition that matches the following. Replace each parameter with the corresponding value found in your previously generated private location configuration file:

```yaml
{
    ...
    "containerDefinitions": [
        {
            "command": [
                "--site='...'",
                "--locationID='...'",
                "--accessKey='...'",
                "--datadogApiKey='...'",
                "--secretAccessKey='...'",
                "--privateKey='-----BEGIN RSA PRIVATE KEY-----XXXXXXXX-----END RSA PRIVATE KEY-----'",
                "--publicKey.pem='-----BEGIN PUBLIC KEY-----XXXXXXXX-----END PUBLIC KEY-----'",
                "--publicKey.fingerprint='...'"
            ],
            ...
            "image": "datadog/synthetics-private-location-worker:latest",
            ...
        }
    ],
    ...
    "compatibilities": [
        "EC2"
    ],
    ...
}
```
**Notes:**

- Configuration files generated for new private locations block reserved IPs by default. When reserved IP blocking is enabled, add the NET_ADMIN [Linux capabilities][31] to your private location container.
- If you use the `DATADOG_API_KEY`, `DATADOG_ACCESS_KEY`, `DATADOG_SECRET_ACCESS_KEY`, `DATADOG_PUBLIC_KEY_PEM` and `DATADOG_PRIVATE_KEY` environment variables, you do not need to include them in the `"command": [ ]` section.

[31]: https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_LinuxParameters.html

{{< /tab >}}

{{% tab "Fargate" %}}

Create a new Fargate task definition that matches the following. Replace each parameter with the corresponding value found in your previously generated private location configuration file:

```yaml
{
    ...
    "containerDefinitions": [
        {
            "command": [
                "--site='...'",
                "--locationID='...'",
                "--accessKey='...'",
                "--datadogApiKey='...'",
                "--secretAccessKey='...'",
                "--privateKey='-----BEGIN RSA PRIVATE KEY-----XXXXXXXX-----END RSA PRIVATE KEY-----'",
                "--publicKey.pem='-----BEGIN PUBLIC KEY-----XXXXXXXX-----END PUBLIC KEY-----'",
                "--publicKey.fingerprint='...'"
            ],
            ...
            "image": "datadog/synthetics-private-location-worker:latest",
            ...
        }
    ],
    ...
    "compatibilities": [
        "EC2",
        "FARGATE"
    ],
    ...
}
```

**Note**: AWS Fargate doesn't support the `NET_ADMIN` capability, so the worker can't use `iptables` rules to block [reserved IPs](#blocking-reserved-ips). The worker still blocks reserved IPs for API tests. In worker version 1.76.0 and later, it also blocks them for Chrome and Edge browser tests. Use version 1.77.0 or later, which also blocks loopback addresses for browser tests that use a proxy. Without `iptables`, the worker enforces these blocks itself, without the extra protection of kernel-level rules.

{{< /tab >}}

{{% tab "Fargate with AWS Secrets Manager" %}}

Create a secret in AWS secret manager to store all or part of the previously generated private location configuration. Keep in mind that the `publicKey` cannot be kept as it is in the configuration file. For example:

```json
{
    "datadogApiKey": "...",
    "id": "...",
    "site": "...",
    "accessKey": "...",
    "secretAccessKey": "...",
    "privateKey": "...",
    "pem": "...",
    "fingerprint": "..."
}
```

Permissions are required to allow the task definition and the AWS Fargate instance to read from the secret manager. See [Specifying sensitive data using Secrets Manager secrets in Amazon ECS][25] for more information.

Create a Fargate task definition that matches the following example, replacing the values in the list of secrets with the ARN of the secret you created in the previous step. For example: `arn:aws:secretsmanager:<region>:<account-id>:secret:<secret_arn>:<secret_key>::`.

If you didn't save all the configuration in the secret manager, you can still pass the value as hardcoded string arguments.

```yaml
{
    ...
    "containerDefinitions": [
        {
            "entryPoint": [
                "/bin/bash",
                "-c"
            ],
            "command": [
                "/home/dog/scripts/entrypoint.sh --locationID=$locationID --publicKey.fingerprint=$fingerprint"
            ],
            "secrets": [
              {
                "name": "DATADOG_ACCESS_KEY",
                "valueFrom": "..."
              },
              {
                "name": "DATADOG_API_KEY",
                "valueFrom": "...",
              },
              {
                "name": "fingerprint",
                "valueFrom": "...",
              },
              {
                "name": "locationID",
                "valueFrom": "...",
              },
              {
                "name": "DATADOG_PUBLIC_KEY_PEM",
                "valueFrom": "...",
              },
              {
                "name": "DATADOG_PRIVATE_KEY",
                "valueFrom": "...",
              },
              {
                "name": "DATADOG_SECRET_ACCESS_KEY",
                "valueFrom": "...",
              },
              {
                "name": "DATADOG_SITE",
                "valueFrom": "...",
              }
            ],
            ...
            "image": "datadog/synthetics-private-location-worker:latest",
            ...
        }
    ],
    ...
    "compatibilities": [
        "EC2",
        "FARGATE"
    ],
    ...
}
```

**Note**: AWS Fargate doesn't support the `NET_ADMIN` capability, so the worker can't use `iptables` rules to block [reserved IPs](#blocking-reserved-ips). The worker still blocks reserved IPs for API tests. In worker version 1.76.0 and later, it also blocks them for Chrome and Edge browser tests. Use version 1.77.0 or later, which also blocks loopback addresses for browser tests that use a proxy. Without `iptables`, the worker enforces these blocks itself, without the extra protection of kernel-level rules.

[25]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data-tutorial.html

{{< /tab >}}

{{% tab "EKS" %}}

Because Datadog already integrates with Kubernetes and AWS, it is ready-made to monitor EKS.

1. Create a Kubernetes Secret with the previously created JSON file by executing the following:

    ```shell
    kubectl create secret generic private-location-worker-config --from-file=<MY_WORKER_CONFIG_FILE_NAME>.json
    ```

2. Use deployments to describe the desired state associated with your private locations. Create the following `private-location-worker-deployment.yaml` file:

    ```yaml
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: datadog-private-location-worker
      namespace: default
    spec:
      selector:
        matchLabels:
          app: private-location
      template:
        metadata:
          name: datadog-private-location-worker
          labels:
            app: private-location
        spec:
          containers:
          - name: datadog-private-location-worker
            image: datadog/synthetics-private-location-worker
            volumeMounts:
            - mountPath: /etc/datadog/synthetics-check-runner.json
              name: worker-config
              subPath: <MY_WORKER_CONFIG_FILE_NAME>
          volumes:
          - name: worker-config
            configMap:
              name: private-location-worker-config
    ```

    **Note**: Configuration files generated for new private locations block reserved IPs by default. When reserved IP blocking is enabled, add the NET_ADMIN [Linux capabilities][26] to your private location container.

3. Apply the configuration:

    ```shell
    kubectl apply -f private-location-worker-deployment.yaml
    ```

[26]: https://docs.docker.com/engine/containers/run/#runtime-privilege-and-linux-capabilities

{{< /tab >}}

{{% tab "Windows via GUI" %}}

1. Download the [`datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi` file][101] and run this file from the machine you want to install the private location on.
1. Click {{< ui >}}Next{{< /ui >}} on the welcome page, read the EULA, and accept the terms and conditions. Click {{< ui >}}Next{{< /ui >}}.
1. Modify where the application will be installed, or leave the default settings. Click {{< ui >}}Next{{< /ui >}}.
1. To configure your Windows private location, you can either:
   - Paste and enter a JSON configuration for your Datadog Synthetics Private Location Worker. This file is generated by Datadog when you [create a private location][102].
   - Browse or type a file path to a file containing a JSON configuration for your Datadog Synthetics Private Location Worker.
   - You can leave it blank and run `C:\\Program Files\Datadog-Synthetics\Synthetics\synthetics-pl-worker.exe --config=<PathToYourConfiguration>` in the Windows command-line prompt after the installation is complete.

   {{< img src="synthetics/private_locations/configuration_selector_paste.png" alt="Synthetics Private Location Worker wizard, MSI installer. The option 'Paste in a JSON configuration' is selected. A text field for this JSON configuration is displayed." style="width:80%;" >}}

1. You can apply the following configuration options:

   {{< img src="synthetics/private_locations/synthetics_pl_windows_fips_2.png" alt="Synthetics Private Location Worker wizard, MSI installer. FIPS 140-2 cryptographic mode setting is displayed." style="width:80%;" >}}

   Enable File Logging
   : Allow the Synthetics Private Location Worker to log files in the installation directory.

   Log Rotation Days
   : Specifies how many days to keep logs before deleting them from the local system.

   Logging Verbosity
   : Specifies the verbosity of the console and file logging for the Synthetics Private Location Worker.

   Enable FIPS 140-2 cryptographic mode
   : Enable FIPS-compliant cryptographic modules for secure communications. The Windows host must be running in Windows FIPS mode to use this option. Available in Private Location v1.63.0 and above.

   <div class="alert alert-info">Windows Firewall cannot block loopback addresses. The private location still blocks other reserved and private IP ranges for Chrome, Edge, and Firefox browser tests.</div>

1. Click {{< ui >}}Next{{< /ui >}} and {{< ui >}}Install{{< /ui >}} to start the installation process.

Once the process is complete, click {{< ui >}}Finish{{< /ui >}} on the installation completion page.

<div class="alert alert-danger">If you entered your JSON configuration, the Windows Service starts running using that configuration. If you did not enter your configuration, run <code>C:\\Program Files\Datadog-Synthetics\Synthetics\synthetics-pl-worker.exe --config=< PathToYourConfiguration ></code> from a command prompt or use the <code>start menu</code> shortcut to start the Synthetics Private Location Worker.</div>

[101]: https://ddsynthetics-windows.s3.amazonaws.com/datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi
[102]: https://app.datadoghq.com/synthetics/settings/private-locations

{{< /tab >}}

{{% tab "Windows via CLI" %}}

1. Download the [`datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi` file][101] and run this file from the machine you want to install the private location on.
2. Run one of the following commands inside the directory where you downloaded the installer:

   - In a PowerShell Terminal:

     ```powershell
     Start-Process msiexec "/i datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi /quiet /qn CONFIG_FILEPATH=<path_to_your_worker_config_file>";
     ```

   - Or in a Command Terminal:

     ```cmd
     msiexec /i datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi /quiet /qn CONFIG_FILEPATH=<path_to_your_worker_config_file>
     ```

Additional parameters can be added:

| Optional Parameter | Definition | Value | Default Value | Type |
|---|---|---|---|---|
| LOGGING_ENABLED | When enabled, this configures file logging. These logs are stored in the installation directory under the logs folder. | 0 | `--enableFileLogging` | 0: Disabled<br>1: Enabled |
| LOGGING_VERBOSITY | Configures the logging verbosity for the program. This affects console and file logs. | This affects console and file logs. | `-vvv` | `-v`: Error<br>`-vv`: Warning<br>`-vvv`: Info<br>`vvvv`: Debug |
| LOGGING_MAXDAYS | Number of days to keep file logs on the system before deleting them. Can be any number when running an unattended installation. | 7 | `--logFileMaxDays` | Integer |
| CONFIG_FILEPATH | This should be changed to the path to your Synthetics Private Location Worker JSON configuration file. Wrap this path in quotes if your path contains spaces. | <None> | `--config` | String |
| ENABLE_FIPS | Enables FIPS 140-2 cryptographic mode. The Windows host must be running in Windows FIPS mode to use this option. Available in private location v1.63.0 or later. | 0 | N/A | 0: Disabled<br>1: Enabled |

**Note**: Windows Firewall cannot block loopback addresses. The private location still blocks other reserved and private IP ranges for Chrome, Edge, and Firefox browser tests.

[101]: https://ddsynthetics-windows.s3.amazonaws.com/datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi

{{< /tab >}}
{{< /tabs >}}

For more information about private locations parameters for admins, see [Configuration][32].

#### Root certificates

You can upload custom root certificates to your private locations to have your API and browser tests perform the SSL handshake using your own `.pem` files.

{{< tabs >}}
{{% tab "Linux container" %}}

When spinning up your private location containers, mount the relevant certificate `.pem` files to `/etc/datadog/certs` in the same way you mount your private location configuration file. These certificates are considered trusted CA and are used at test runtime.

<div class="alert alert-info">If you combine all your <code>.pem</code> files into one file, the sequence of the certificates within the file is important. It is required that the intermediate certificate precedes the root certificate to successfully establish a chain of trust.</div>

{{% /tab %}}

{{% tab "Windows service" %}}

To install root certificates for private locations on a Windows service, use the following steps:

1. Open the Registry Editor App.
2. Navigate to the entry `Computer\HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\synthetics-private-location`.
3. Create a Registry key named `Environment` with the `Multi-string` value type.

<div class="alert alert-info">Your certificate needs to be in the same folder as the your Synthetic Monitoring Service:
default: <code>C:\Program Files\Datadog-Synthetics\Synthetics</code>.</div>

4. Set the value `NODE_EXTRA_CA_CERTS=C:\Program Files\Datadog-Synthetics\Synthetics\CACert.pem`

   {{< img src="synthetics/private_locations/windows_pl_set_service.png" alt="Your image description" style="width:100%;" >}}

5. Open the Services App and reload the Datadog Synthetic Monitoring Private Location service.

{{% /tab %}}

{{% tab "Windows standalone" %}}

To install root certificates for private locations on a standalone Windows process with `synthetics-pl-worker.exe`, use the following steps:

1. Open your Windows command prompt or PowerShell.

2. Set the environment variable and call the executable.

Example:

```text
set NODE_EXTRA_CA_CERTS=C:\Program Files\Datadog-Synthetics\Synthetics\CACert.pem && .\synthetics-pl-worker.exe --config "C:\ProgramData\Datadog-Synthetics\worker-config.json"
```

FIPS 140-2 cryptographic mode is not available for the standalone Windows worker. It applies only to the Windows service. Enable FIPS mode during installation with the **Enable FIPS 140-2 cryptographic mode** option or the `ENABLE_FIPS=1` MSI parameter. For the installer parameters, see the [Install your private location][101] section.

[101]: /synthetics/platform/private_locations/?tab=windowsviacli#install-your-private-location

{{% /tab %}}
{{< /tabs >}}

#### Set up liveness and readiness probes

Add a liveness or readiness probe so your orchestrator can ensure the workers are running correctly.

For readiness probes, you need to enable private location status probes on port `8080` in your private location deployment. For more information, see [Private Locations Configuration][5].

{{< tabs >}}

{{% tab "Docker Compose" %}}

```yaml
healthcheck:
  retries: 3
  test: [
    "CMD", "wget", "-O", "/dev/null", "-q", "http://localhost:8080/liveness"
  ]
  timeout: 2s
  interval: 10s
  start_period: 30s
```

{{% /tab %}}

{{% tab "Kubernetes Deployment" %}}

```yaml
livenessProbe:
  httpGet:
    path: /liveness
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
readinessProbe:
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
  httpGet:
    path: /readiness
    port: 8080
```

{{% /tab %}}

{{% tab "Helm chart" %}}

```yaml
livenessProbe:
  httpGet:
    path: /liveness
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
readinessProbe:
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
  httpGet:
    path: /readiness
    port: 8080
```

{{% /tab %}}

{{% tab "ECS" %}}

```json
"healthCheck": {
  "retries": 3,
  "command": [
    "CMD-SHELL", "wget -O /dev/null -q http://localhost:8080/liveness || exit 1"
  ],
  "timeout": 2,
  "interval": 10,
  "startPeriod": 30
}
```

{{% /tab %}}

{{% tab "Fargate" %}}

```json
"healthCheck": {
  "retries": 3,
  "command": [
    "CMD-SHELL", "wget -O /dev/null -q http://localhost:8080/liveness || exit 1"
  ],
  "timeout": 2,
  "interval": 10,
  "startPeriod": 30
}
```

{{% /tab %}}

{{% tab "EKS" %}}

```yaml
livenessProbe:
  httpGet:
    path: /liveness
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
readinessProbe:
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
  httpGet:
    path: /readiness
    port: 8080
```

{{% /tab %}}
{{< /tabs >}}

#### Additional health check configurations

<div class="alert alert-warning">This method of adding private location health checks is no longer supported. Datadog recommends using liveness and readiness probes.</div>

The `/tmp/liveness.date` file of private location containers gets updated after every successful poll from Datadog (2s by default). The container is considered unhealthy if no poll has been performed in a while, for example: no fetch in the last minute.

Use the configuration below to set up health checks on your containers with `livenessProbe`:

{{< tabs >}}

{{% tab "Docker Compose" %}}

```yaml
healthcheck:
  retries: 3
  test: [
    "CMD", "/bin/sh", "-c", "'[ $$(expr $$(cat /tmp/liveness.date) + 300000) -gt $$(date +%s%3N) ]'"
  ]
  timeout: 2s
  interval: 10s
  start_period: 30s
```

{{% /tab %}}

{{% tab "Kubernetes Deployment" %}}

```yaml
livenessProbe:
  exec:
    command:
      - /bin/sh
      - -c
      - '[ $(expr $(cat /tmp/liveness.date) + 300000) -gt $(date +%s%3N) ]'
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
  failureThreshold: 3
```

{{% /tab %}}

{{% tab "Helm chart" %}}

```yaml
livenessProbe:
  exec:
    command:
      - /bin/sh
      - -c
      - '[ $(expr $(cat /tmp/liveness.date) + 300000) -gt $(date +%s%3N) ]'
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
  failureThreshold: 3
```

{{% /tab %}}

{{% tab "ECS" %}}

```json
"healthCheck": {
  "retries": 3,
  "command": [
    "CMD-SHELL", "/bin/sh -c '[ $(expr $(cat /tmp/liveness.date) + 300000) -gt $(date +%s%3N) ]'"
  ],
  "timeout": 2,
  "interval": 10,
  "startPeriod": 30
}
```

{{% /tab %}}

{{% tab "Fargate" %}}

```json
"healthCheck": {
  "retries": 3,
  "command": [
    "CMD-SHELL", "/bin/sh -c '[ $(expr $(cat /tmp/liveness.date) + 300000) -gt $(date +%s%3N) ]'"
  ],
  "timeout": 2,
  "interval": 10,
  "startPeriod": 30
}
```

{{% /tab %}}

{{% tab "EKS" %}}

```yaml
livenessProbe:
  exec:
    command:
      - /bin/sh
      - -c
      - '[ $(expr $(cat /tmp/liveness.date) + 300000) -gt $(date +%s%3N) ]'
  initialDelaySeconds: 30
  periodSeconds: 10
  timeoutSeconds: 2
  failureThreshold: 3
```

{{% /tab %}}

{{< /tabs >}}

### Upgrade a private location image

To upgrade an existing private location, click the {{< ui >}}Gear{{< /ui >}} icon on the private location side panel and click {{< ui >}}Installation instructions{{< /ui >}}.

{{< img src="synthetics/private_locations/pl_edit_config.png" alt="Access the setup workflow for a private location" style="width:90%;" >}}

Then, run the [configuration command based on your environment](#install-your-private-location) to get the latest version of the private location image.

**Note**: If you're using `docker run` to launch your Private Location image and you've previously installed the Private Location image using the `latest` tag, make sure to add `--pull=always` to the `docker run` command to make sure the newest version is pulled rather than relying on the cached version of the image that may exist locally with the same `latest` tag.

#### Upgrade a Windows private location

1. Back up your configuration file (`C:\ProgramData\Datadog Synthetics Private Location\config.json`) before upgrading or changing it.
2. Download the latest [MSI installer][34], run it, and follow the prompts. If prompted to modify or update your configuration, always use your backed-up file.
3. If you use the installer's **Modify** option, select your existing configuration file. Leaving the field blank or generating a new configuration replaces your current one.
4. Confirm that the private location worker service is running and references the correct configuration file.

### Run the latest browser versions

The Chrome, Edge, and Firefox versions in the `latest` image are updated with each private location release after being tested. As a result, they can be older than the newest versions released by the browser vendors. Use the opt-in `browsers-latest` image to run the newest browsers and their security patches sooner, which reduces the browser vulnerabilities (CVEs) reported against your private location.

The `browsers-latest` image is rebuilt every week. To use it, pull the `browsers-latest` tag instead of `latest`:

```shell
docker run -d --restart unless-stopped -v $PWD/<MY_WORKER_CONFIG_FILE_NAME>.json:/etc/datadog/synthetics-check-runner.json datadog/synthetics-private-location-worker:browsers-latest
```

To pin a worker to a specific weekly build, use the dated, immutable tag published alongside it, in the form `X.Y.Z-rc.N-browsers-YYYY-MM-DD`. A FIPS-compliant image is published as `datadog/synthetics-private-location-worker-fips:browsers-latest`.

**Note**: The `browsers-latest` image trades stability for the newest browser versions. These browsers are not validated on Datadog-managed locations, so browser tests may be less stable than those using the latest image.

### Test your internal endpoint

Once at least one private location worker starts reporting to Datadog, the private location status displays green.

{{< img src="synthetics/private_locations/pl_reporting.png" alt="Private location reporting" style="width:90%;">}}

You can see a `REPORTING` health status and an associated monitor status displayed on the Private Locations list in the {{< ui >}}Settings{{< /ui >}} page.

{{< img src="synthetics/private_locations/pl_monitoring_table_reporting_1.png" alt="Private location health and monitor status" style="width:100%;">}}

Start testing your first internal endpoint by launching a fast test on one of your internal endpoints to see if you get the expected response:

{{< img src="synthetics/private_locations/pl_fast_test.mp4" alt="Fast test on private location" video="true" width="90%">}}

**Note:** Datadog only sends outbound traffic from your private location, no inbound traffic is transmitted.

## Launch Synthetic tests from your private location

Create an API, multistep API, or browser test, and select your {{< ui >}}Private Locations{{< /ui >}} of interest.

{{< img src="synthetics/private_locations/assign-test-pl_3.png" alt="Assign Synthetic test to private location" style="width:90%;">}}

Use private locations just like your Datadog managed locations: assign [Synthetic tests][29] to private locations, visualize test results, retrieve [Synthetic metrics][11], and more.

## Scale your private location

Because you can run several workers for one single private location with a single configuration file, you can **horizontally scale** your private locations by adding or removing workers to them. When doing so, make sure to set a `concurrency` parameter and allocate worker resources that are consistent with the types and the number of tests you want your private location to execute.

You can also **vertically scale** your private locations by increasing the load your private location workers can handle. Similarly, you should use the `concurrency` parameter to adjust the maximum number of test your workers allowed to run and update the resources allocated to your workers.

For more information, see [Dimensioning Private Locations][18].

In order to use private locations for Continuous Testing, set a value in the `concurrency` parameter to control your parallelization. For more information, see [Continuous Testing][23].

## Monitor your private location

While you initially add resources that are consistent with the number and type of tests to execute from your private location, the easiest way to know if you should downscale or upscale your private location is to closely monitor them. [Private Location Monitoring][19] provides insight about the performance and state of your private location as well as out-of-the-box metrics and monitors.

For more information, see [Private Location Monitoring][19].

## Permissions

By default, only users with the Datadog Admin Role can create private locations, delete private locations, and access private location installation guidelines.

Users with the [Datadog Admin and Datadog Standard roles][40] can view private locations, search for private locations, and assign Synthetic tests to private locations. Grant access to the [**Private Locations** page][22] by upgrading your user to one of these two [default roles][40].

If you are using the [custom role feature][21], add your user to a custom role that includes `synthetics_private_location_read` and `synthetics_private_location_write` permissions.

<div class="alert alert-warning">If a test includes restricted private locations, updating the test removes those locations from the test.</div>

## Restrict access

Use [granular access control][24] to limit who has access to your test based on roles, teams, or individual users:

1. Open the permissions section of the form.
2. Click {{< ui >}}Edit Access{{< /ui >}}.
  {{< img src="synthetics/settings/grace_2.png" alt="Set permissions for your test from Private Locations configuration form" style="width:100%;" >}}
3. Click {{< ui >}}Restrict Access{{< /ui >}}.
4. Select teams, roles, or users.
5. Click {{< ui >}}Add{{< /ui >}}.
6. Select the level of access you want to associate with each of them.
7. Click {{< ui >}}Done{{< /ui >}}.

<div class="alert alert-info">You can view results from a Private Location even without Viewer access to that Private Location. <br><br>
Restricting a Private Location may limit other users from adding it to a test or editing it, but they are still able to see the location's name if it was added to a test by an authorized user.</div>

| Access level | View PL instructions | View PL metrics | Use PL in test | Edit PL configuration  |
| ------------ | ---------------------| --------------- | -------------- | ---------------------- |
| No access    |                      |                 |                |                        |
| Viewer       | {{< X >}}            | {{< X >}}       | {{< X >}}      |                        |
| Editor       | {{< X >}}            | {{< X >}}       | {{< X >}}      | {{< X >}}              |

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://console.cloud.google.com/gcr/images/datadoghq/GLOBAL/synthetics-private-location-worker?pli=1
[4]: https://docs.docker.com/engine/install/
[5]: /synthetics/private_locations/configuration/
[6]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[7]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[10]: https://docs.docker.com/engine/reference/builder/#healthcheck
[11]: /synthetics/metrics
[12]: /synthetics/api_tests/
[13]: /synthetics/multistep?tab=requestoptions
[14]: /synthetics/browser_tests/?tab=requestoptions
[16]: /agent/
[17]: /synthetics/metrics/
[18]: /synthetics/private_locations/dimensioning
[19]: /synthetics/private_locations/monitoring
[21]: /account_management/rbac#custom-roles
[22]: https://app.datadoghq.com/synthetics/settings/private-locations
[23]: /continuous_testing/cicd_integrations/configuration
[24]: /account_management/rbac/granular_access
[25]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data-tutorial.html
[26]: https://docs.docker.com/engine/reference/run/#runtime-privilege-and-linux-capabilities
[27]: https://docs.datadoghq.com/synthetics/private_locations/configuration/#private-locations-admin
[28]: /continuous_testing/cicd_integrations
[29]: /synthetics/
[30]: https://github.com/DataDog/helm-charts/tree/master/charts/synthetics-private-location
[31]: https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_LinuxParameters.html
[32]: /synthetics/platform/private_locations/configuration
[33]: /synthetics/guide/kerberos-authentication/
[34]: https://ddsynthetics-windows.s3.amazonaws.com/datadog-synthetics-worker-{{< synthetics-worker-version "synthetics-windows-pl" >}}.amd64.msi

[35]: /synthetics/platform/private_locations/network_security/
[40]: /account_management/rbac/#datadog-default-roles