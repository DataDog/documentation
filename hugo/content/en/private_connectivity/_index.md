---
title: Connect Datadog to your private resources
description: Connect Datadog products to resources in your AWS account over AWS PrivateLink, without a public endpoint or an IP allowlist.
further_reading:
- link: "https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html"
  tag: "External Site"
  text: "What is AWS PrivateLink?"
- link: "/agent/guide/private-link/"
  tag: "Documentation"
  text: "Connect to Datadog over AWS PrivateLink"
- link: "/data_observability/quality_monitoring/data_warehouses/snowflake/"
  tag: "Documentation"
  text: "Set up Snowflake for Data Observability"
- link: "/source_code/source-code-management/"
  tag: "Documentation"
  text: "Set up source code management providers"
algolia:
  tags: ['private connectivity', 'self-hosted', 'behind PrivateLink', 'private network', 'IP allowlist']
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Private connectivity is in Preview. Contact your Datadog representative to enable it for your organization.
{{< /callout >}}

## Overview

Private connectivity connects Datadog products to resources in your AWS account over [AWS PrivateLink][1], such as a data warehouse or a self-hosted Git server. Your resource doesn't need a public endpoint or an IP allowlist for Datadog.

You expose only the service Datadog needs, through a VPC endpoint service that you control, and you can revoke access at any time from your AWS account. Private connectivity is built into each supported product, and you set it up once per resource, from the product that needs it.

<div class="alert alert-info">This page covers Datadog connecting <strong>to your resources</strong>. To send your data <strong>to Datadog</strong> privately, see <a href="/agent/guide/private-link/">Connect to Datadog over AWS PrivateLink</a>.</div>

## Supported products

| Product | Connects to | 
| ------- | ----------- | 
| [Data Observability][2] | Snowflake | 
| [Source Code Integration][3] | GitLab Self-Managed, GitHub Enterprise Server |

CI Visibility, Code Security, and Bits Code reach your Git server through the Source Code Integration connection, so they need no separate setup.

## Requirements

{{< site-region region="us3,us5,eu,ap1,ap2,uk1,gov,gov2" >}}
<div class="alert alert-warning">Private connectivity is not available for your selected site. Contact your Datadog representative to express interest in this capability.</div>
{{< /site-region >}}

- **Cloud**: AWS only.
- **AWS regions**: `us-east-1`, `us-east-2`, `us-west-2`, `eu-west-1`, and `ap-northeast-2`. If your endpoint service is in another AWS region, Datadog may be able to connect through cross-region PrivateLink, where AWS and your provider support it. [Contact Datadog support][4].
- **Protocol**: Any TCP service. Use TLS end to end, so traffic stays encrypted between the Datadog product and your service.
- **AWS permissions**: Permissions to create a Network Load Balancer (NLB) and a VPC endpoint service.

{{< site-region region="us3,us5,eu,ap1,ap2,gov,gov2" >}}
<div class="alert alert-danger">Private connectivity is not supported on your selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

<!-- optional How it Works section here -->

## Set up private connectivity

### Step 1: Expose your resource through an endpoint service

{{< tabs >}}
{{% tab "Snowflake" %}}

Snowflake provides its own PrivateLink endpoint service, so you don't create an NLB. Instead, you authorize Datadog's AWS account in Snowflake.

1. Confirm that your Snowflake account is on the Business Critical edition or higher, which PrivateLink requires.
1. Ask Snowflake Support to enable AWS PrivateLink on your account and to authorize Datadog's AWS account ID, as an allowed principal. Snowflake typically processes this request within one to two business days.
<!-- do we want to list Datadog's AWS account ID? -->
1. After Snowflake confirms, run the following in a Snowflake worksheet and keep the full output:

   ```sql
   SELECT SYSTEM$GET_PRIVATELINK_CONFIG();
   ```

{{% /tab %}}
{{% tab "Self-hosted service" %}}

Use these steps for a self-hosted service, such as GitLab Self-Managed or GitHub Enterprise Server.

1. Create an NLB in your resource's VPC, with a listener and target group for your service's port. See [Create a Network Load Balancer][1] in the AWS documentation.
1. Create a VPC endpoint service backed by the NLB. See [Create an endpoint service][2] in the AWS documentation.
1. Add Datadog's AWS principal to the endpoint service's allowed principals: `arn:aws:iam::<DATADOG_AWS_ACCOUNT_ID>:root`.
<!-- note again about the datadog AWS account ID -->
1. Note the endpoint service name, for example `com.amazonaws.vpce.us-east-1.vpce-svc-0123456789abcdef0`, and its region.

[1]: https://docs.aws.amazon.com/elasticloadbalancing/latest/network/create-network-load-balancer.html
[2]: https://docs.aws.amazon.com/vpc/latest/privatelink/create-endpoint-service.html

{{% /tab %}}
{{< /tabs >}}

### Step 2: Connect from the Datadog product

Your Datadog account team handles onboarding. Send them:

- The endpoint service name and its region. For Snowflake, send the full output of `SYSTEM$GET_PRIVATELINK_CONFIG()` instead.
- The hostname Datadog should use for your resource. It must match your resource's TLS certificate.
- The port your service listens on.

Datadog sets up the connection with you. After Datadog confirms that the connection is healthy, configure the product to use it:

- **Data Observability**: See [Snowflake][7].
- **Source Code Integration**: See [Source code management providers][8].

### Step 3: Accept the connection

If your endpoint service requires acceptance, accept Datadog's connection request in the AWS console. See [Accept or reject connection requests][9] in the AWS documentation. Datadog doesn't accept its own endpoint for you.

Acceptance is optional. Allowing Datadog's principal is what lets Datadog create the endpoint.

### Step 4: Verify the connection

Run the product's connection test, or wait for the first successful sync.

## Webhooks for Source Code Integration

Private connectivity carries Datadog's requests to your Git server. Webhooks that your Git server sends to Datadog, such as pipeline events for CI Visibility, travel the other way and don't use the private connection.

If your Git server can't reach the internet, allow outbound HTTPS to `webhook-intake.datadoghq.com`. If your egress rules are IP-based, use the `webhooks` range from [Datadog IP ranges][10].

## Remove access

To remove access, remove Datadog's AWS principal from your endpoint service, or reject the connection in the AWS console. You can then delete the endpoint service and NLB.

To remove the connection on Datadog's side, [contact Datadog support][4].

## Costs

Private connectivity has no separate Datadog charge. AWS bills your account for the NLB, the endpoint service, and any cross-region data transfer. See [AWS PrivateLink pricing][11] and [Elastic Load Balancing pricing][12].

## Troubleshooting

### The connection stays pending
Check that Datadog's principal is allowed on the endpoint service. If your endpoint service requires acceptance, accept the connection request.

### The connection works, but the product can't reach the resource
Check that the NLB's target group is healthy, the listener port matches your service, and the hostname matches your resource's TLS certificate.

### Your region isn't listed
[Contact Datadog support][4]. Cross-region PrivateLink may work if both AWS and your provider support it.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html
[2]: /data_observability/
[3]: /source_code/
[4]: /help/
[5]: https://docs.aws.amazon.com/elasticloadbalancing/latest/network/create-network-load-balancer.html
[6]: https://docs.aws.amazon.com/vpc/latest/privatelink/create-endpoint-service.html
[7]: /data_observability/quality_monitoring/data_warehouses/snowflake/
[8]: /source_code/source-code-management/
[9]: https://docs.aws.amazon.com/vpc/latest/privatelink/configure-endpoint-service.html#accept-reject-connection-requests
[10]: https://ip-ranges.datadoghq.com/
[11]: https://aws.amazon.com/privatelink/pricing/
[12]: https://aws.amazon.com/elasticloadbalancing/pricing/
