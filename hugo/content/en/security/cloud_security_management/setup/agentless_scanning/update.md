---
title: Updating Agentless Scanning
further_reading:
  - link: "/security/cloud_security_management/setup/agentless_scanning/enable"
    tag: "Documentation"
    text: "Enabling Agentless Scanning"
  - link: "/security/cloud_security_management/agentless_scanning"
    tag: "Documentation"
    text: "Cloud Security Agentless Scanning"
---

The steps on this page apply to self-hosted scanners. If you use Datadog-hosted scanning, Datadog updates the scanner automatically, and you don't need to take any action. For more information, see [Choose where scanners run][4].

Scanner instances are replaced every 24 hours and install the latest patch release of the scanner version pinned by your deployment. Update your deployment to get new scanner versions, permission changes, and infrastructure fixes.

<div class="alert alert-warning">Don't override the scanner version in your deployment (the <code>ScannerVersion</code> CloudFormation parameter, the <code>scanner_version</code> Terraform variable, or <code>DD_AGENTLESS_VERSION</code> in custom cloud-init scripts). Each template and module release sets the recommended scanner version. A pinned version blocks the scanner from upgrading: a full version such as <code>0.11.3</code> prevents patch releases, and an older minor version such as <code>0.10</code> stays in place when you update the template or module. If you already set one, remove it so the default applies.</div>

## Update the CloudFormation stack

Datadog recommends updating the CloudFormation stack regularly so you can get access to new features and bug fixes as they are released.

1. Log in to your AWS console and go to the CloudFormation Stacks page.
1. Expand the parent {{< ui >}}DatadogIntegration{{< /ui >}} stack to reveal its nested sub-stacks. Select the {{< ui >}}DatadogIntegration-DatadogAgentlessScanning-...{{< /ui >}} sub-stack, click {{< ui >}}Update{{< /ui >}}, then click {{< ui >}}Update nested stack{{< /ui >}}.
1. Click {{< ui >}}Replace existing template{{< /ui >}}.
1. In the following S3 URL: `https://datadog-cloudformation-template-quickstart.s3.amazonaws.com/aws/<VERSION>/datadog_agentless_scanning.yaml`, replace `<VERSION>` with the version found in [aws_quickstart/version.txt][1]. Paste that URL into the {{< ui >}}Amazon S3 URL{{< /ui >}} field.
1. Click {{< ui >}}Next{{< /ui >}} to advance through the next several pages without modifying them, then submit the form.

## Update the Terraform module

Update the `source` reference for the Agentless Scanner modules to the latest release. You can find the latest version on [GitHub Releases][2].

For usage examples, see the [GitHub repository][3].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/cloudformation-template/blob/master/aws_quickstart/version.txt
[2]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/releases
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/tree/main/examples
[4]: /security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run
