---
title: "Error: Datadog is not authorized to perform sts:AssumeRole"
description: "Troubleshoot the sts:AssumeRole error in the Datadog AWS integration by checking the IAM role's trust relationship and policy."

further_reading:
- link: "/integrations/amazon_web_services/#installation"
  tag: "Documentation"
  text: "AWS Datadog installation"
aliases:
  - /integrations/faq/error-datadog-not-authorized-sts-assume-role
---

This error usually indicates an issue with the trust policy associated with the Datadog integration role. Most of the time, this issue is caused by the [role delegation process][1].

## Check the IAM role configuration

Check the following points for the AWS account mentioned in the error:

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
1. If you created an IAM role, ensure that you are using the correct IAM role name in the [Datadog AWS integration page][2]. Extra spaces or characters in AWS or Datadog causes the role delegation to fail. If you deployed the role using CloudFormation, the default IAM role name is set to [DatadogIntegrationRole][3].

2. On the Datadog integration role's page in AWS, under the **Trust relationships** tab, ensure that the **Principal** is configured as below. Replace `<DATADOG_AWS_ACCOUNT_ID>` with {{< region-param key="aws_customer_access_id" code="true" >}}:

{{< code-block lang="json" filename="" disable_copy="true" collapsible="false" >}}

{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::<DATADOG_AWS_ACCOUNT_ID>:root"
            },
            "Action": "sts:AssumeRole",
            "Condition": {
                "StringEquals": {
                    "sts:ExternalId": "<YOUR_AWS_EXTERNAL_ID>"
                }
            }
        }
    ]
}

{{< /code-block >}}

[2]: https://app.datadoghq.com/integrations/amazon-web-services
[3]: https://github.com/DataDog/cloudformation-template/blob/master/aws/datadog_integration_role.yaml
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
1. If you created an IAM role, ensure that you are using the correct IAM role name in the [Datadog AWS integration page][2]. Extra spaces or characters in AWS or Datadog causes the role delegation to fail. If you deployed the role using CloudFormation, the default IAM role name is set to [DatadogIntegrationRole][3].

2. On the Datadog integration role's page in AWS, under the **Trust relationships** tab, ensure that the **Principal** is configured with the correct Datadog account ID for your AWS partition. Replace `<DATADOG_AWS_ACCOUNT_ID>` in the following example with {{< region-param key="aws_customer_access_id" code="true" >}} for commercial AWS accounts or {{< region-param key="aws_customer_access_govcloud_id" code="true" >}} for GovCloud accounts:

{{< code-block lang="json" filename="" disable_copy="true" collapsible="false" >}}

{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::<DATADOG_AWS_ACCOUNT_ID>:root"
            },
            "Action": "sts:AssumeRole",
            "Condition": {
                "StringEquals": {
                    "sts:ExternalId": "<YOUR_AWS_EXTERNAL_ID>"
                }
            }
        }
    ]
}

{{< /code-block >}}

[2]: https://app.ddog-gov.com/integrations/amazon-web-services
[3]: https://github.com/DataDog/cloudformation-template/blob/master/aws/datadog_integration_role.yaml
{{< /site-region >}}

3. The AWS External ID on the role page needs to match the AWS External ID value on the **Account Details** tab of the [AWS integration page][2]. Update the IAM role in AWS with the AWS External ID value from the integration page in Datadog, or generate a new AWS External ID in Datadog and click **Save**:
  {{< img src="integrations/guide/aws_error_sts_assume_role/new-aws-external-id.png" alt="Datadog AWS integration page with the AWS Role Name and AWS External ID fields and Generate New ID button" >}}

4. If you generated a new AWS External ID, add it to your AWS trust policy:
  {{< img src="integrations/guide/aws_error_sts_assume_role/aws-trust-policy-document.png" alt="AWS Trust Policy document with the sts:ExternalId parameter highlighted" >}}

**Note**: The error **may** persist in the UI for a few hours while the changes propagate.

## Errors limited to specific regions

If you see the STS AssumeRole error limited to one or a few regions:
```
Datadog is not authorized to perform action sts:AssumeRole Account affected:<account_id> Regions affected: us-east-1, eu-west-1
```
The source of the issue could be [AWS Service Control Policies][4].
```
Service control policies (SCPs) are a type of organization policy that you can use to manage permissions in your organization. SCPs offer central control over the maximum available permissions for all accounts in your organization. SCPs help you to ensure your accounts stay within your organization's access control guidelines.
```

To remove the error in the integration page, you can exclude regions in your AWS integration under the **General** tab, or use the [Update an AWS integration][5] API.

## Resource control policies

If the IAM role name, trust policy, and AWS External ID are all correct, an [AWS Resource Control Policy (RCP)][7] could be blocking access. An RCP can deny `sts:AssumeRole` requests from principals outside your organization, including Datadog, even when the role's trust policy allows them.

If your AWS account is an AWS project (managed in AWS Settings at `settings.aws.com`), AWS applies an RCP named [`ManagedAccountResourceControlPolicy`][8] to it. This policy denies `sts:*` actions to principals outside your organization.

- **If your organization created the RCP**: Add an exception for the Datadog AWS account ID used in your trust policy.
- **If the RCP is `ManagedAccountResourceControlPolicy`**: AWS manages this policy until you [activate advanced features][10]. Review what changes when you activate them. After activation, edit the policy to add an exception for the Datadog AWS account ID. For steps, see [Remove organization policies][9].

Still need help? Contact [Datadog support][6].

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /integrations/amazon_web_services/?tab=roledelegation#setup
[2]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html
[5]: https://docs.datadoghq.com/api/latest/aws-integration/#update-an-aws-integration
[6]: /help/
[7]: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html
[8]: https://docs.aws.amazon.com/accounts/latest/reference/scps-and-rcps-for-projects.html#rcps-for-projects
[9]: https://docs.aws.amazon.com/accounts/latest/reference/remove-org-policies.html
[10]: https://docs.aws.amazon.com/accounts/latest/reference/activate-advanced-features.html
