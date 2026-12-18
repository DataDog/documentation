---
title: AWS IAM Identity Center Entity Pack
description: Sync AWS IAM Identity Center users into Cloud SIEM to identify the users behind CloudTrail activity.
further_reading:
- link: "/security/cloud_siem/ingest_and_enrich/entity_packs/"
  tag: "Documentation"
  text: "Learn more about Entity Packs"
- link: "/security/cloud_siem/triage_and_investigate/user_inventory/"
  tag: "Documentation"
  text: "Browse synced users in the User Inventory"
- link: "/integrations/amazon_web_services/"
  tag: "Documentation"
  text: "Configure the AWS integration"
---

{{< site-region region="gov" >}}
<div class="alert alert-warning">Entity Packs are not available for the US1-FED Datadog site.</div>
{{< /site-region >}}

## Overview

The AWS IAM Identity Center Entity Pack syncs your user directory into Cloud SIEM through the [AWS integration][1]. It helps identify the IAM Identity Center users behind entities in CloudTrail logs.

Synced users appear in the [User Inventory][2], with identity context attached to related security signals and [Entity Risks][3]. You do not enter separate credentials in Cloud SIEM.

## Prerequisites

- An AWS IAM Identity Center directory with users.
- The [AWS integration][1] configured for your AWS Organizations management account, with resource collection enabled.
- The [AWS resource collection permissions][4], including `organizations:DescribeOrganization`, `sso:ListInstances`, `identitystore:ListUsers`, and `identitystore:ListGroupMembershipsForMember`.
- The Datadog **SIEM Entities Admin** permission to enable synchronization, and **Integrations Manage** to configure the AWS integration. Analysts need **SIEM Entities Read** to view identity context. See [Entity Pack permissions][5].

CloudTrail log collection is separate from directory synchronization. To associate users with CloudTrail activity, configure the [AWS CloudTrail integration][6].

## Setup

1. Open the [AWS integration][7]. If needed, follow [Getting Started with AWS][8] to connect your AWS Organizations management account.
1. Select the management account and enable resource collection on its **Resource collection** tab. Confirm that the integration has the required permissions and includes the region where IAM Identity Center is configured.
1. Go to **Cloud SIEM** > [**Content Packs**][9], filter by **Entity Pack**, and open **AWS IAM Identity Center**.
1. Turn on **Sync users**. If the toggle is unavailable, follow the prerequisite message in the panel. Use **Open AWS integration** or **Configure** to update the account setup.

Directory synchronization depends on AWS resource collection. Users do not appear immediately after setup.

## Verify the sync

Open the Entity Pack side panel:

- Check the sync status, last sync time, and last sync duration.
- Review the AWS account list. A red dot means resource collection is disabled. A yellow dot means collection is enabled, but no IAM Identity Center users have been collected yet. A green dot means users are being collected.
- Check **Entities**, then click **View in User Inventory** to inspect synced users.
- Open a signal associated with a synced IAM Identity Center user and check for a user pill.

Use **Sync users** to pause or resume synchronization. To connect another AWS organization, add its management account through the AWS integration and enable resource collection.

## Troubleshooting

### No users appear

Confirm that resource collection is enabled on the AWS Organizations management account. Enabling it only on member accounts does not collect IAM Identity Center users.

Check the AWS integration for missing permissions, excluded regions, or collection errors. After correcting the setup, allow time for resource collection and directory synchronization to run.

### Users appear without identity context on signals

Confirm that the relevant CloudTrail logs are ingested and the source's [OCSF pipeline][10] is active. Directory synchronization alone does not collect CloudTrail activity.

Also confirm that the analyst viewing the signals has **SIEM Entities Read**.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/amazon_web_services/
[2]: /security/cloud_siem/triage_and_investigate/user_inventory/
[3]: /security/cloud_siem/triage_and_investigate/entities_and_risk_scoring/
[4]: /integrations/amazon_web_services/#resource-collection
[5]: /security/cloud_siem/ingest_and_enrich/entity_packs/#permissions
[6]: /integrations/amazon_cloudtrail/
[7]: https://app.datadoghq.com/integrations/amazon-web-services
[8]: /getting_started/integrations/aws/
[9]: https://app.datadoghq.com/security/siem/content-packs
[10]: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
