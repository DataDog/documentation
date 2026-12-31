---
title: Catalog Manager
description: Review recommended service owners and code locations to keep your Catalog complete and up to date.
further_reading:
  - link: "/internal_developer_portal/catalog/set_up/"
    tag: "Documentation"
    text: "Set Up Catalog"
  - link: "/internal_developer_portal/catalog/set_up/ownership/"
    tag: "Documentation"
    text: "Define ownership for Catalog entities"
---

{{< callout url="https://www.datadoghq.com/product-preview/catalog-manager-preview/" btn_hidden="false" header="Join the Preview!" >}}
Catalog Manager is in Preview. Use this form to request access.
{{< /callout >}}

Catalog Manager reduces the manual work of keeping your Catalog complete and up to date by detecting code locations and recommending service owners. With one click, you can fill in missing metadata instead of editing entity definitions by hand.

Accurate ownership and code locations help your teams:

- **Identify and resolve issues**: Go from a problem in production to the code behind it.
- **Respond to incidents faster**: Route alerts and incidents to the team that owns the affected service.
- **Make ownership clear**: Give every service a team that is accountable for its health and standards.

{{< img src="/internal_developer_portal/manager/catalog-manager.png" alt="The Catalog Manager page in Datadog." style="width:60%;">}}

## Prerequisites

- The [GitHub][1] or [GitLab][2] source code integration, set up with read permissions enabled.
- [Datadog Teams][3] set up for your organization, so recommendations can map to existing teams.

## Review recommendations

1. In Datadog, go to {{< ui >}}IDP{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} > [{{< ui >}}Catalog Manager{{< /ui >}}][4].
1. (Optional) Toggle the list to show recommendations relevant to your Datadog teams:
   - Entities your team already owns
   - Entities Datadog recommends your team should own
1. Choose an action:
   - {{< ui >}}Accept{{< /ui >}}: Save the value to the entity in Catalog.
   - {{< ui >}}Dismiss{{< /ui >}}: Reject an incorrect recommendation.

Recommendations also appear in the Catalog table and in each service's side panel.

### Update entities managed as code

Accepting a recommendation saves the value to Catalog. If you manage the entity with a YAML file, Datadog also automatically opens a pull request to add the value to that file. Merge the pull request to prevent later syncs from overwriting the accepted value.

To open pull requests automatically, Datadog needs:
  - The [GitHub integration][1] set up for your organization
  - A GitHub account connected to Datadog for the user making the change
  - Write access for that user to the repository that holds the YAML file

You can turn off automatic pull requests in [settings][5]. If you do, update the YAML file manually after you accept a recommendation.

## How recommendations work

### Service owner recommendations

Datadog uses the following signals to recommend a service owner:

| Signal | Description |
|---|---|
| **GitHub CODEOWNERS** | The service's code lives in a path that your GitHub `CODEOWNERS` file assigns to this team. |
| **GitLab CODEOWNERS** | The service's code lives in a path that your GitLab `CODEOWNERS` file assigns to this team. |
| **Monitor notification routing** | The service's monitor notifications are routed to this on-call team. |
| **Monitor tags** | The service's monitors have a `team` tag for this team. |

### Code location recommendations

Datadog uses the following signals to find where a service's code lives. Each recommendation shows the signals it's based on:

| Signal | Description |
|---|---|
| **Manual link** | The service was manually linked to this repository in [Source Code Integration settings][6]. |
| **Reported by APM SDK** | The service's APM SDK [reports this repository][7]. |
| **Commit match** | The service's APM spans include a commit ID from this repository (for example, in the `version` tag). |
| **Container image match** | The service runs a container image that CI built from this repository. |
| **Service entry point** | Datadog found the file in the repository where the service is initiated. |
| **Name match** | The repository's name is similar to the service name. Review before accepting. |

Most signals detect only the repository. **Service entry point** can also detect the file path.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/github/configuration
[2]: https://app.datadoghq.com/integrations/gitlab-source-code?subPath=configuration
[3]: /account_management/teams/
[4]: https://app.datadoghq.com/software?selectedComponent=suggestionsTable
[5]: https://app.datadoghq.com/software/settings/code-sync
[6]: https://app.datadoghq.com/source-code/setup/apm
[7]: /source_code/service-mapping/
