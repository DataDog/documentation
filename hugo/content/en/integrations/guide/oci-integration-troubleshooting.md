---
title: OCI Integration Troubleshooting

description: "Troubleshooting steps for the Datadog OCI Integration"
further_reading:
- link: "https://docs.datadoghq.com/integrations/oracle-cloud-infrastructure/"
  tag: "Integration"
  text: "OCI Integration"
---

## Overview

Use this guide to troubleshoot issues related to the Datadog [OCI Integration][1].

## Integration issues

See configuration issues with your OCI integration on the **Issues** tab of the [OCI integration tile][2].

## Invalid Datadog API or app key credentials

This occurs when the Datadog API key or application key configured in the OCI integration has expired or is invalid. Both keys are validated during a stack apply. Look for the following error in your ORM stack's job logs to confirm:

```
Error: unexpected response code '403': {"errors":["Forbidden"]}

  with module.integration[0].restapi_object.datadog_tenancy_integration,
  on modules/integration/main.tf line 15, in resource "restapi_object" "datadog_tenancy_integration":
  15: resource "restapi_object" "datadog_tenancy_integration" {
```

With Terraform, the credential generated during setup is a [Personal Access Token (PAT)][12], which expires after 24 hours.

To remediate this, generate new credentials and update your integration deployment:

1. Go to [API Keys][6] in your Datadog organization settings and generate a new API key.
2. Generate a new credential for the integration: if you set it up with Terraform, generate a new [PAT][12] (or a [Service Access Token (SAT)][13] if you re-apply regularly); otherwise, generate a new application key on the [Application Keys page][9].
3. Update your integration deployment with the new keys and reapply it.

{{< tabs >}}
{{% tab "QuickStart (ORM stack)" %}}

1. Navigate to [Oracle Resource Manager stacks](https://cloud.oracle.com/resourcemanager/stacks) and locate your Datadog QuickStart stack.
2. Click **Edit** on the stack.
3. Click **Next** to reach the **Configure Variables** page.
4. Update the **Datadog API Key** and **Datadog Application Key** values with the new credentials.
5. Click **Next**.
6. Click **Save changes**.

{{% /tab %}}
{{% tab "Terraform" %}}

1. Update the `datadog_api_key` and `datadog_app_key` values in your Terraform `.tf` file with the new credentials. To re-apply Terraform later, generate a new [PAT][12] with the [required scopes][14]. If you plan to re-apply this regularly, use a long-lived [Service Access Token (SAT)][13] as `datadog_app_key` instead.
2. Run `terraform apply` to apply the updated configuration.

{{% /tab %}}
{{< /tabs >}}

## Required OCI IAM permissions are missing

Datadog has received a `403` error when querying OCI, indicating that not all necessary IAM permissions have been granted.
Check the [Policies page][4] in OCI to ensure that the `dd-svc-policy` and `dd-dynamic-group` policies have all **read-only** permissions properly configured.

## OCI tenancy reaching service connector hub limit

For each tenancy, at least one service connector hub is required per five compartments. [Request a service limit increase][5] in your OCI account.

## Cannot collect data from one or more subscribed regions

The application function used to forward Datadog metrics and logs was not found.
To remediate this, reapply the existing Datadog integration ORM Stack in your OCI tenancy. 

**Note**: If you specified the subnet OCIDs in the optional configuration section, ensure that there is one subnet OCID per subscribed region. Do not make any other modifications to the existing stack before reapplying it.

## Metrics not being collected

Complete the following checks for each monitored region:

1. In the integration compartment, verify that the `dd-function-app` function application exists.
2. In `dd-function-app`, verify that the `dd-metrics-forwarder` function exists.
3. If you use custom subnets, verify that they meet the [permissions][7] (detailed in the note after step 5).
4. For each Datadog-created metric service connector hub, confirm that its function target is the `dd-metrics-forwarder` function in `dd-function-app`. Datadog-created metric connector hubs use the format `dd-metrics-connectorhub-<suffix>`. If a connector hub targets a different forwarding function application, delete it and allow it to be automatically reprovisioned.

## OCI stack destroy issues

If the destroy job fails or is unable to be run:

1. Clone the [OCI integration repository][11] and enter the repository directory.
2. Use the [OCI integration cleanup script][10] to remove the remaining resources.
3. Set the required variables.
4. Review a dry run:

    ```shell
    export OCI_PROFILE="<YOUR_OCI_PROFILE>"
    export COMPARTMENT_OCID="<YOUR_COMPARTMENT_OCID>"
    export TENANCY_OCID="<YOUR_TENANCY_OCID>"

    python3 oci-integration-cleanup/integration_cleanup.py \
      --profile "$OCI_PROFILE" \
      --compartment-ocid "$COMPARTMENT_OCID" \
      --dry-run true
    ```

5. Review the resources planned for deletion in the dry run output. If the output looks correct, execute the cleanup:

    ```shell
    python3 oci-integration-cleanup/integration_cleanup.py \
      --profile "$OCI_PROFILE" \
      --compartment-ocid "$COMPARTMENT_OCID" \
      --confirm-tenancy-id "$TENANCY_OCID" \
      --region-workers <number of regions to be processed in parallel> \
      --dry-run false
    ```

## Outdated integration version

This occurs when your Datadog integration ORM stack or Terraform module is out of date. To remediate this, update your deployment to the latest version and reapply it. For instructions covering both QuickStart (ORM stack) and Terraform, see [Update the integration][8].

Still need help? Contact [Datadog support][3].

[1]: /integrations/oracle-cloud-infrastructure
[2]: https://app.datadoghq.com/integrations?integrationId=oracle-cloud-infrastructure
[3]: /help/
[4]: https://cloud.oracle.com/identity/domains/policies
[5]: https://docs.oracle.com/en/cloud/get-started/subscriptions-cloud/mmocs/requesting-service-limit-change.html
[6]: https://app.datadoghq.com/organization-settings/api-keys
[7]: https://docs.datadoghq.com/integrations/oracle-cloud-infrastructure/#deploy-the-quickstart-orm-stack
[8]: /integrations/oracle-cloud-infrastructure/#update-the-integration
[9]: https://app.datadoghq.com/organization-settings/application-keys
[10]: https://github.com/DataDog/oracle-cloud-integration/tree/master/oci-integration-cleanup#readme
[11]: https://github.com/DataDog/oracle-cloud-integration
[12]: /account_management/personal-access-tokens/
[13]: /account_management/service-access-tokens/
[14]: /integrations/oracle-cloud-infrastructure/#deploy-with-terraform
