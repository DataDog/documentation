---
title: Private Location Network Security Hardening
description: Restrict the network access of your Synthetic Monitoring private locations with egress allow and block lists.
further_reading:
- link: "synthetics/platform/private_locations/configuration"
  tag: "Documentation"
  text: "Private Locations Configuration"
- link: "synthetics/platform/private_locations/dimensioning"
  tag: "Documentation"
  text: "Dimension your private locations"
---

## Overview

<div class="alert alert-warning"><strong>Action required</strong>: If you upgrade to worker version 1.76.0 or later without explicitly setting <code>enableDefaultBlockedIpRanges</code>, tests that target private or reserved IP addresses fail. To prevent these tests from failing, add the addresses to <code>allowedIPRanges</code>. For tests that target critical infrastructure, see <a href="#critical-infrastructure-blocking">Critical infrastructure blocking</a>.</div>

A private location worker can reach any endpoint that its underlying host can reach, unless its configuration restricts outbound (egress) network access. Without restrictions, any user who can create a test on the private location can point that test at any reachable address.

To reduce this risk:

- [Restrict egress with allow and block lists](#restrict-egress-with-allow-and-block-lists) in the worker configuration. These lists apply to all test types that run on the private location.
- Keep [critical infrastructure blocking](#critical-infrastructure-blocking) turned on.
- [Apply the recommended defaults](#recommended-defaults).
- [Configure proxy settings](#proxy-settings).

## Restrict egress with allow and block lists

The worker supports five options to control which addresses and hostnames tests can reach. For the full reference, see [All configuration options][1].

| Option | Type | Default | Effect |
|--------|------|---------|--------|
| [`enableDefaultBlockedIpRanges`][1] | Boolean | `true` (in worker version 1.76.0 and later; `false` in earlier versions) | Blocks reserved and private IP ranges (see [Default blocked ranges](#default-blocked-ranges)). |
| [`blockedIPRanges`][1] | Array of strings, per IP family | none | Blocks additional IP addresses or CIDR ranges. |
| [`allowedIPRanges`][1] | Array of strings, per IP family | none | Allows IP addresses or CIDR ranges that a block list otherwise blocks. |
| [`blockedDomainNames`][1] | Array of strings | none | Blocks hostnames. Accepts wildcards such as `*.example.com`. |
| [`allowedDomainNames`][1] | Array of strings | none | Allows hostnames that a block list otherwise blocks. Accepts wildcards. |

The worker evaluates the lists in this order:

1. Before the DNS lookup, the worker checks the hostname. A hostname that matches `allowedDomainNames` is allowed, and the worker skips the IP checks for that request. A hostname that matches `blockedDomainNames` is blocked.
2. After the DNS lookup, the worker checks the resolved IP address. An address in `allowedIPRanges` is allowed. An address in `blockedIPRanges`, or in the default blocked ranges when `enableDefaultBlockedIpRanges` is `true`, is blocked.

Allow lists take precedence over block lists. `allowedIPRanges` has no effect if no IP range is blocked. In that case, the worker logs a warning at startup.

<div class="alert alert-warning">A hostname in <code>allowedDomainNames</code> bypasses all IP checks. If an allowed hostname resolves to a private or metadata address, tests can reach that address.</div>

### Default blocked ranges

The `enableDefaultBlockedIpRanges` option blocks reserved and private IP ranges. Its default depends on the worker version:

- **1.76.0 and later**: `true` (default), unless you set the option yourself.
- **Earlier than 1.76.0**: `false`.

<div class="alert alert-info">You can set <code>enableDefaultBlockedIpRanges</code> in the configuration file, with the <code>DATADOG_ENABLE_DEFAULT_BLOCKED_IP_RANGES</code> environment variable, or with the <code>--enableDefaultBlockedIpRanges</code> command-line option. If you set it to <code>false</code> in any of these places, the new default doesn't apply, and the worker doesn't block these ranges.</div>

When `enableDefaultBlockedIpRanges` is `true`, the worker blocks the following IPv4 ranges:

- `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`
- `192.0.0.0/24`, `192.0.2.0/24`, `192.31.196.0/24`, `192.52.193.0/24`, `192.88.99.0/24`, `192.175.48.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`
- `224.0.0.0/4`, `240.0.0.0/4`, `255.255.255.255/32`

It also blocks IPv6 special-purpose ranges, including `::1/128`, `fc00::/7`, `fe80::/10`, `::ffff:0:0/96`, and `2002::/16`. These ranges come from the IANA [IPv4][2] and [IPv6][3] Special-Purpose Address Registries.

**Note**: The default list includes the private ranges `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`. If your private location tests internal applications, add their address ranges to `allowedIPRanges`.

## Critical infrastructure blocking

In worker version 1.76.0 and later, the worker blocks requests to critical infrastructure by default. This block applies to the following services:

- HashiCorp Vault
- HashiCorp Consul
- HashiCorp Nomad
- The Kubernetes API
- kubelet
- etcd
- Docker Engine

The worker identifies these requests in two ways:

- **Request path and headers**: In HTTP, multistep, WebSocket, and browser tests, the worker blocks requests that match a service's signature. For example, it blocks an `X-Vault-Token` header or a `/v1/kv/data/` path.
- **Kubernetes API address**: When the private location runs in Kubernetes, the worker also blocks the cluster's Kubernetes API address. This block applies to every test type and to `kubernetes.default` hostnames.

This block takes precedence over `allowedIPRanges` and `allowedDomainNames`, so an allow list entry does not let tests reach these services. A blocked request fails the test with an error that names the service:

```text
Request denied because it matches a <SERVICE_NAME> signature (<SIGNATURE>). A private location administrator can allow it with the allowCriticalInfraRequests option.
```

To let tests reach these services, set [`allowCriticalInfraRequests`][1] to `true` in one of the following places:

- The configuration file: `"allowCriticalInfraRequests": true`
- The command line: `--allowCriticalInfraRequests`
- The environment: `DATADOG_ALLOW_CRITICAL_INFRA_REQUESTS=true`

## Recommended defaults

Datadog recommends the following configuration:

- Keep `enableDefaultBlockedIpRanges` set to `true`. In worker version 1.76.0 and later, the worker uses `true` if no configuration file, environment variable, or command-line option sets it. For earlier worker versions, set it to `true`.
- Keep `allowCriticalInfraRequests` set to `false` unless your tests need to reach the services listed in [Critical infrastructure blocking](#critical-infrastructure-blocking).
- Add only the ranges that your tests need to `allowedIPRanges`. Use the smallest range possible, and use `/32` (IPv4) or `/128` (IPv6) for single hosts.
- Use `allowedDomainNames` only for hostnames whose DNS records you control.
- Optionally, to restrict tests to a known set of hostnames, set `blockedDomainNames` to `*` and list the hostnames that tests need in `allowedDomainNames`. A `*` entry matches every hostname, so the worker blocks every hostname that is not explicitly allowed.

The following examples block the default ranges and allow one internal application subnet and one hostname:

{{< tabs >}}
{{% tab "JSON configuration" %}}

```json
{
  "enableDefaultBlockedIpRanges": true,
  "allowedIPRanges": {
    "4": ["10.20.30.0/24"]
  },
  "allowedDomainNames": ["app.internal.example.com"]
}
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker run --rm --cap-add=NET_ADMIN -v $PWD/worker-config.json:/etc/datadog/synthetics-check-runner.json \
  datadog/synthetics-private-location-worker \
  --enableDefaultBlockedIpRanges \
  --allowedIPRanges.4="10.20.30.0/24" \
  --allowedDomainNames="app.internal.example.com"
```

{{% /tab %}}
{{% tab "Helm chart" %}}

Merge the options into the JSON configuration that you pass in `configFile`:

```yaml
configFile: |-
  {
    "enableDefaultBlockedIpRanges": true,
    "allowedIPRanges": {
      "4": ["10.20.30.0/24"]
    },
    "allowedDomainNames": ["app.internal.example.com"]
  }
```

If you manage the configuration in your own secret with `configSecret`, add the same options to that secret.

{{% /tab %}}
{{< /tabs >}}

## Proxy settings

The allow and block lists apply to test traffic. The following table shows which checks apply to each proxy setting.

| Proxy | Traffic | Checks that apply |
|-------|---------|-------------------|
| [`proxyDatadog`][4] | Requests from the worker to Datadog | The allow and block lists do not apply to this traffic. |
| {{< ui >}}Proxy URL{{< /ui >}} on HTTP tests (`request.proxy.url`) | Test requests | The proxy URL and the target URL. |
| [`proxyTestRequests`][4] on HTTP tests | Test requests from HTTP tests that do not set a {{< ui >}}Proxy URL{{< /ui >}} | The proxy URL and the target URL. |

### Worker traffic to Datadog

`blockedIPRanges`, `allowedIPRanges`, `blockedDomainNames`, `allowedDomainNames`, and the [default blocked ranges](#default-blocked-ranges) apply to test traffic. They do not apply to the requests that the worker sends to Datadog, including requests sent through the proxy that you set in [`proxyDatadog`][4]. To control this traffic, use egress rules on your network or on the proxy.

### Test requests through a proxy

HTTP tests can send requests through a proxy with the [{{< ui >}}Proxy URL{{< /ui >}}][5] advanced option (`request.proxy.url`). HTTP tests that do not set a {{< ui >}}Proxy URL{{< /ui >}} use the proxy set in [`proxyTestRequests`][4], unless the target matches `proxyTestRequestsBypassList`. For both proxy sources, the worker applies the allow and block lists to the target URL and the proxy URL before the request. With an HTTP or HTTPS proxy, the proxy resolves the target hostname. The domain lists apply to the target hostname. The IP lists apply to the proxy address, not to the address that the proxy resolves for the target.

For a proxy URL that uses an IP address, such as `http://203.0.113.10:3128`, the worker applies the IP lists. The domain lists, including a `*` entry in `blockedDomainNames`, apply to hostnames only. For a `proxyTestRequests` URL that uses an IP address, the IP lists apply in worker version 1.76.0 and later. Earlier versions apply the lists to HTTP and HTTPS `proxyTestRequests` hostnames only, through the DNS lookup.

If your HTTP or HTTPS proxy is in a default blocked range, such as `10.0.0.0/8`, add its address to `allowedIPRanges` or its hostname to `allowedDomainNames`. Proxied HTTP tests need this entry to connect to the proxy.

### Recommended proxy settings

For the {{< ui >}}Proxy URL{{< /ui >}} option:

- To keep tests on the private location from using a proxy, add the proxy hostname to `blockedDomainNames`. For a proxy URL that uses an IP address, add the address to `blockedIPRanges`.
- To limit tests to a known set of hostnames, set `blockedDomainNames` to `*` and list the hostnames that tests need in `allowedDomainNames`, as described in [Recommended defaults](#recommended-defaults). Include the hostnames of the proxies that tests use.
- Restrict the destinations that the proxy allows.

For `proxyTestRequests`:

- Restrict the destinations that the proxy allows to the hosts that your tests need. Every HTTP test that does not set a {{< ui >}}Proxy URL{{< /ui >}} uses this proxy, so the proxy rules control this traffic.
- Add the hostnames that tests must not reach to `blockedDomainNames`. The worker applies the domain lists to the target hostname before it sends the request to the proxy.
- If you set `blockedDomainNames` to `*`, add the `proxyTestRequests` hostname to `allowedDomainNames`. The domain lists also apply to the proxy hostname, so tests that use the proxy need this entry.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /synthetics/platform/private_locations/configuration/#all-configuration-options
[2]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[3]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[4]: /synthetics/platform/private_locations/configuration/#proxy-configuration
[5]: /synthetics/api_tests/http_tests/#advanced-options
