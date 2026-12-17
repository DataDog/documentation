---
title: Cloud Security Vulnerabilities
aliases:
    - /security/infrastructure_vulnerabilities/
    - /security/vulnerabilities/
further_reading:
- link: "/containers/monitoring/container_images/#enable-sbom-collection"
  tag: "Documentation"
  text: "Enable SBOM collection in Cloud Security Vulnerabilities"
- link: "/security/cloud_security_management/setup/agent/"
  tag: "Documentation"
  text: "Setting up host vulnerabilities"
- link: "/containers/monitoring/container_images"
  tag: "Documentation"
  text: "Viewing Container Images"
- link: "/security/cloud_security_management/troubleshooting/vulnerabilities"
  tag: "Documentation"
  text: "Troubleshooting Cloud Security Vulnerabilities"
- link: "https://www.datadoghq.com/blog/datadog-container-image-view/"
  tag: "Blog"
  text: "Enhance your troubleshooting workflow with Container Images in Datadog Container Monitoring"
- link: "/security/cloud_security_management/setup/dockerfile_labels"
  tag: "Documentation"
  text: "Link container images to Dockerfiles"
- link: "/security/remediation_inbox/"
  tag: "Documentation"
  text: "Remediation Inbox"
---

## Overview

Cloud Security Vulnerabilities helps you improve your security posture and achieve compliance, by continuously scanning container images, hosts, host images, and serverless functions for vulnerabilities, from CI/CD pipelines to live production. Leveraging runtime observability, it helps you prioritize and remediate exploitable vulnerabilities in your daily workflows, all in a single view, and without any dependencies on other Datadog products.

Cloud Security Vulnerabilities scans container images in three contexts: images used by running containers, images stored in supported registries, and images scanned in CI/CD before deployment. These contexts have different coverage. See [Cloud Security Coverage and Data Collection Methods][27] before choosing a data collection method.

With Cloud Security Vulnerabilities, you can manage your cloud security management strategy, all in one place:

- Create a vulnerability management program, from CI/CD pipelines to production resources
- Pass compliance audits (such as SOC2, PCI, HIPAA, CIS, and FedRamp)
- Remediate emerging vulnerabilities (0-day CVEs)

<div class="alert alert-info">For vulnerability management in application libraries, see <a href="/security/code_security/software_composition_analysis/">Software Composition Analysis</a>. For application code, see <a href="/security/code_security/iast/">Code Security</a>. For runtime threat detection, see <a href="/security/workload_protection/">Workload Protection</a>.</div>

## Key capabilities

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Agentless Scanning is not available in the selected site ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Collect vulnerability data with Agentless Scanning or the Unified Datadog Agent
: Use [Agentless Scanning][11] for supported AWS, Azure, and Google Cloud assets without installing an Agent on each resource. You can combine it with the [Unified Datadog Agent][12], which provides host and runtime context and real-time updates.

Inventory cloud resources, in real-time
: Inventory container images, hosts, serverless functions, and all packages deployed in your infrastructure, in real time, and export your SBOM (software bill of materials).

Detect vulnerabilities continuously
: Scan recent updates and newly published CVEs, across running container images from hosts and registries, host, host images, and serverless, and identify vulnerable container image layers.

Prioritize exploitable vulnerabilities, using runtime observability
: Leverage Datadog's security scoring, which is based on CVSS, by incorporating intel from CISA KEV, EPSS, and public exploit availability. With runtime observability, you can monitor production, exposure to attacks, sensitive data processing, and privileged access.

Take advantage of guided remediation
: See which layers are impacted, get suggestions specific to each image, and action on your vulnerability lifecycle management.

Implement automation and integrations
: Automate the creation of Jira tickets and implement SLAs. Use Datadog's public API to export vulnerabilities, coverage, and SBOMs.

Explore reports
: View and monitor vulnerability data in your dashboards.

## Deployment methods

Get started with Cloud Security Vulnerabilities and cover your infrastructure in minutes, using:
- [Agentless Scanning][11]
- [Unified Datadog Agent][12]
- [CI/CD Container Image Scanning][21]

You can also use multiple deployment methods together: use the unified Datadog Agent where you already have it deployed, Agentless elsewhere, and CI/CD scanning to catch vulnerabilities before production.

After you've enabled it, Datadog starts scanning your resources continuously, and starts reporting prioritized vulnerabilities in your [{{< ui >}}Cloud Security Vulnerabilities Findings{{< /ui >}} page][1] within an hour.

Use these tables to decide which solution to start with:
| Feature                                   | Agentless                                     | Unified Datadog Agent          |
|-------------------------------------------|-----------------------------------------------|--------------------------------|
| Time to deploy across your infrastructure | Minutes                                       | Hours to weeks                 |
| Vulnerability prioritization              | Yes                                           | Yes, with runtime context      |
| Vulnerability scanning frequency          | 12 hours                                      | Real-time                      |

| Vulnerability detection scope | Agentless                                                                                                                                                    | Unified Datadog Agent          |
|-------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------|
| Host and host image           | OS packages and app packages, mapped to image                                                                                                                | OS packages                    |
| Container image               | OS packages and app packages, mapped to image                                                                                                                | OS packages                    |
| Cloud provider                | AWS, Azure, GCP                                                                                                                                              | AWS, Azure, GCP, on-prem, etc. |
| Operating system              | Linux, Windows                                                                                                                                               | Linux, Windows                 |
| Serverless                    | AWS Lambda, Amazon ECS Fargate, Azure Functions, Azure Container Apps, Azure Container Instances, GCP Cloud Run, GCP Cloud Functions                         | Not applicable                 |
| Container registries          | Amazon ECR and Google Artifact Registry (running + at-rest); Azure Container Registry, Docker Hub, GitHub Container Registry, Microsoft Container Registry, and Kubernetes registry (authenticated pull only). See [Container image registries][24] for details | Not applicable                 |

For more information on compatibility, see [Cloud Security Vulnerabilities Hosts and Containers Compatibility][13]. If you need any assistance, see the [troubleshooting guide][14], or contact [Datadog support][26].

## Continuously detect, prioritize, and remediate exploitable vulnerabilities
The [{{< ui >}}Cloud Security Vulnerabilities Findings{{< /ui >}} page][1] helps you investigate vulnerabilities detected across your container images, host images, running hosts, and serverless functions using filtering and grouping capabilities.

Focus on exploitable vulnerabilities first, using the Datadog Severity Score, combining the base CVSS score with many risk factors, including sensitive data, environment sensitivity, exposure to attacks, exploit availability, or threat intelligence sources.

For vulnerabilities with available fixes, the {{< ui >}}Findings{{< /ui >}} page provides guided remediation steps to assist Dev and Ops teams in resolving issues more quickly and effectively. You can also triage, mute, comment, and assign vulnerabilities to manage their lifecycle.

<div class="alert alert-info">To reuse your explorer settings on the Vulnerabilities Findings page, bookmark the full page URL. Your search query and facet selections are preserved in the URL.</div>

{{< img src="security/vulnerabilities/csm-vm-explorer-actionability-2.png" alt="The Cloud Security Vulnerabilities Findings page displaying a vulnerability and the actions a user can take to remediate it" width="100%">}}

For container images running in production, use the [Remediation Inbox][28] to prioritize fixes. Actions are ranked by the number of critical findings they close, then high findings, then total findings. Instead of triaging findings one by one, start with the single package or container image upgrade that closes the most critical findings. From a remediation, you can assign an owner and track the work in a case. For images [linked to their Dockerfile][25], you can also [generate a pull request with AI][29].

{{< img src="security/remediation_inbox/cloud_security_remediations.png" alt="The Remediations tab of Security Inbox showing container image and package upgrades with the critical and high findings each one addresses." width="100%">}}

In [{{< ui >}}Container Images{{< /ui >}}][7], you can trace vulnerabilities found in an image to specific layers, so you can pinpoint and remediate your security risks faster.

{{< img src="infrastructure/containerimages/image_layer_vulnerabilities.png" alt="A list of vulnerabilities associated with each layer of an image" width="100%">}}

For non-flattened, single-stage container images built from a public base image, Datadog automatically identifies the base image and distinguishes vulnerabilities inherited from it from packages added by your image. When attribution is available, Datadog displays the base image name and digest, indicating when remediation requires updating that base image instead of changing application code. [View vulnerabilities inherited from base images][23].

## Trace production vulnerabilities to source code

When Datadog detects a CVE on a running container image, it can link the CVE directly to the Dockerfile and commit that introduced the vulnerable package. This closes the gap between a production alert and the code change that caused it, giving developers the context they need to remediate at the source rather than chasing package versions across registries.

To enable this code-to-cloud mapping, add image source metadata to your container images. Datadog uses this metadata to preview the Dockerfile in the Container Image Vulnerabilities panel. It also shows the repository, commit, and file path for the vulnerability. Add the metadata in one of two ways:

- **Image source labels**: Merge pull requests that Datadog opens from the Cloud Security Setup page. You can also set the labels in your Dockerfile or at build time. See [Link Container Images to Dockerfiles][22].
- **OCI image annotations**: Add annotations when you build the image, and scan it with the Datadog Security CLI. See [Link Dockerfile to vulnerabilities][25] in the CI/CD container image scanning guide.

## Automation and Jira integration
Make Cloud Security Vulnerabilities part of your daily workflow by setting up [{{< ui >}}security notification rules{{< /ui >}}][17] and [automation pipelines][20]:
- Get alerted upon detection of an exploitable vulnerability for your scope
- Automatically create Jira tickets
- Configure SLAs to remediate vulnerabilities

{{< img src="security/vulnerabilities/csm-notifications.png" alt="The notification rule setup screen" width="100%">}}

## Tracking and reporting
Use the out-of-the-box [{{< ui >}}Cloud Security Vulnerabilities{{< /ui >}} dashboard][18] to track and report progress to stakeholders. Clone and modify it as needed to fit your unique needs.

{{< img src="security/vulnerabilities/csm-vm-reporting.png" alt="The Cloud Security Vulnerabilities dashboard" width="100%">}}

## Explore infrastructure packages

The [{{< ui >}}Infrastructure Packages Catalog{{< /ui >}}][19] provides a real-time inventory of all packages across hosts, host images, and container images deployed in your infrastructure. It offers an interface you can use to investigate your SBOMs, enriched with vulnerability and runtime context.

Quickly assess the impact of a critical emerging vulnerability by searching for affected package versions and identifying all of the resources that use it.

{{< img src="security/vulnerabilities/csm_package_explorer_3.png" alt="The inventory of packages deployed in the infrastructure with vulnerability context and pivot to resources using them" width="100%">}}

[1]: https://app.datadoghq.com/security/csm/vm
[7]: https://app.datadoghq.com/container-images
[11]: /security/cloud_security_management/setup/agentless_scanning/
[12]: /security/cloud_security_management/setup/agent
[13]: /security/cloud_security_management/vulnerabilities/hosts_containers_compatibility
[14]: /security/cloud_security_management/troubleshooting/vulnerabilities/
[17]: https://app.datadoghq.com/security/configuration/notification-rules
[18]: https://app.datadoghq.com/dash/integration/csm_vulnerabilities
[19]: https://app.datadoghq.com/security/catalog/libraries
[20]: /security/automation_pipelines/
[21]: /security/cloud_security_management/setup/ci_cd
[22]: /security/cloud_security_management/setup/dockerfile_labels/
[23]: https://app.datadoghq.com/security/csm/vm?query=-%40risk.is_image_running%3Afalse%20%40status%3Aopen%20%40risk.has_exploit_available%3Atrue%20%40remediation.is_available%3Atrue%20%40severity%3A%28high%20OR%20critical%29%20%40vulnerability.is_inherited_from_base_image%3Atrue&group=none&order=desc&sort=score
[24]: /security/cloud_security_management/setup/agentless_scanning/compatibility/#container-image-registries
[25]: /security/cloud_security_management/setup/ci_cd/#link-dockerfile-to-vulnerabilities
[26]: /help/
[27]: /security/cloud_security_management/setup/coverage_data_collection_methods/
[28]: /security/remediation_inbox/
[29]: /security/remediation_inbox/#remediate-with-ai

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
