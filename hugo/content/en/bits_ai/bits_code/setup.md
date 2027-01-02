---
title: Bits Code Setup
aliases:
- /bits_ai/bits_ai_dev_agent/setup/
disable_toc: false
further_reading:
- link: "https://www.datadoghq.com/blog/bits-code/"
  tag: "Blog"
  text: "Turn Datadog findings into automated code fixes with Bits Code"
---

## Overview

[Bits Code][8] integrates with [source code providers][11] to open, update, and iterate on pull or merge requests based on issues detected in Datadog. After completing setup, you can [start using Bits Code][7].

## Prerequisites

To set up Bits Code, your Datadog user needs:
- The [Bits Code Write (`bits_dev_write`) permission][1]. This permission is included in managed Datadog roles such as the Datadog Standard Role.
- (If you plan to enable [Slack code channels][13]) At least one of the following permissions: 
  - Integrations Manage (`manage_integrations`)
  - User Access Manage (`user_access_manage`)
  - Org Management (`org_management`)

If your organization uses custom roles, an admin must add these permissions manually. For details, see [Access Control][1].

## Setup

1. Install one of the [supported source code providers][11] and grant the necessary permissions:

   {{< tabs >}}

{{% tab "GitHub" %}}
1. Install the [GitHub integration][1]. For full installation and configuration steps, see the [GitHub integration guide][2].
1. In your GitHub account, navigate to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Apps{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} to configure GitHub permissions.
   1. To enable basic Bits Code functionality, set the following permissions:
      - {{< ui >}}Repository permissions{{< /ui >}}
        - Repository contents: Read & write
        - Pull requests: Read & write
      - {{< ui >}}Subscribe to events{{< /ui >}}
        - Push
   1. (Optional) To allow Bits Code to use CI logs when iterating on pull requests, you must send CI logs to Datadog and enable the [auto-push](#enable-auto-push) feature. This requires additional permissions:  
       - {{< ui >}}Repository permissions{{< /ui >}}
         - Checks: Read  
         - Commit statuses: Read only 
       - {{< ui >}}Subscribe to events{{< /ui >}}
         - Check run
         - Check suite  
         - Issue comment  
         - Status

[1]: https://app.datadoghq.com/integrations/github
[2]: /integrations/github/
{{% /tab %}}

{{% tab "GitLab" %}}
1. Install the [GitLab Source Code integration][1]. For full installation and configuration steps, see the [GitLab Source Code integration guide][2].
1. Verify that the GitLab [service account][3] meets the following requirements:
   - The service account must have the [Developer role][4] on the project. This role can be inherited from a [group][5].
   - The service account's [personal access token][7] must have the following [scopes][6]: `api`, `write_repository`, and `read_user`. 

   <div class="alert alert-warning">You can't modify the scopes of an existing GitLab personal access token. If you need to create a token that includes the scopes above, add <a href="/integrations/gitlab-source-code/#required-gitlab-scopes">all scopes required</a> by other Datadog products that use the GitLab Source Code integration.</div>

[1]: https://app.datadoghq.com/integrations/gitlab-source-code
[2]: /integrations/gitlab-source-code/
[3]: https://docs.gitlab.com/user/profile/service_accounts/
[4]: https://docs.gitlab.com/user/permissions/#default-roles
[5]: https://docs.gitlab.com/user/permissions/#groups
[6]: https://docs.gitlab.com/user/profile/personal_access_tokens/#personal-access-token-scopes
[7]: https://docs.gitlab.com/user/profile/personal_access_tokens/
{{% /tab %}}

{{% tab "Azure DevOps" %}}
1. Install the [Azure DevOps Source Code integration][101]. For full installation and configuration steps, see the [Azure DevOps Source Code integration guide][102].
2. Verify that the Microsoft Entra app's service principal is a Project Contributor on each project, or belongs to a custom group with the following [repository permissions][103]:
   - Contribute
   - Contribute to pull requests
   - Create branch
   - Read
3. To make CI Auto-fix available in the status comment on pull requests, verify that the service principal can [view builds][105] on each project. Without this permission, the status comment prompts you to grant it instead of offering to fix failing CI checks.

If [commit author email validation][104] is enabled, add `no-reply@dtdg.co` to the allowed email addresses. Bits Code uses this address for commits it creates.

[101]: https://app.datadoghq.com/integrations/azure-devops-source-code
[102]: /integrations/azure-devops-source-code/
[103]: https://learn.microsoft.com/en-us/azure/devops/repos/git/set-git-repository-permissions
[104]: https://learn.microsoft.com/en-us/azure/devops/repos/git/repository-settings#commit-author-email-validation-policy
[105]: https://learn.microsoft.com/en-us/azure/devops/pipelines/policies/permissions
{{% /tab %}}

{{% tab "Bitbucket" %}}
1. Install the [Bitbucket Cloud Source Code integration][101]. For full installation and configuration steps, see the [Bitbucket Cloud Source Code integration guide][102].

[101]: https://app.datadoghq.com/integrations/bitbucket-source-code/
[102]: /integrations/bitbucket-source-code/
{{% /tab %}}

{{< /tabs >}}

2. (Optional) If you're planning to use [Slack code channels][13]:
      - Set up the [Bits Chat Slack integration][14] and grant the [Slack scopes][15] required for code channels:
         - `channels:history`
         - `groups:history`
         - `chat:write`
         - `channels:manage`
         - `app_mentions:read`
         - (Optional) `chat:write.customize`
      - On [{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}][16], set the {{< ui >}}Enable Slack Code Channels{{< /ui >}} toggle on. Under {{< ui >}}Repositories{{< /ui >}}, you can elect to disable Slack code channel creation for certain repositories.

3. (Optional) See the additional configuration options, below.

## Additional configuration  

These optional configurations help you get the most out of Bits Code.

### Configure telemetry tagging

Bits Code uses the `service` and `version` telemetry tags to match detected issues (such as errors or vulnerabilities) to the version of code that was running at the time.  

To configure telemetry tagging, see [Tag your APM telemetry with Git information][4]. 

You can also configure service-to-repository mapping manually in Bits Code settings under [{{< ui >}}Repositories{{< /ui >}}][5] > {{< ui >}}Service Repository Mapping{{< /ui >}}.

### Enable auto-push

Auto-push allows Bits Code to create branches, push code, and open PRs or MRs when it detects something it can help you with. Auto-push only opens PRs or MRs and pushes changes; it never merges code. When auto-push is disabled, you must review code in Datadog (or in a [Slack code channel][13]) before it gets pushed.

To enable auto-push, navigate to {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6].


#### Security considerations

Allowing any AI-based tool to read untrusted data can let attackers influence its output. Auto-push behavior depends on the type of data Bits Code works with: code-only workflows operate on source code the Agent can inspect directly, while telemetry-based workflows (such as errors or traces) may include untrusted runtime inputs.

To balance safety and automation, you can configure auto-push behavior in [Datadog][6] (for example, limiting auto-push to code-only workflows or requiring review when telemetry is involved). Datadog scans all Agent-generated code before pushing changes, but these safeguards are not foolproof.

### Configure custom instructions

Bits Code ingests custom instruction files from your repository, including:

- `AGENTS.md`
- `CLAUDE.md`
- `agent.md`
- `.cursorrules`
- `.windsurfrules`
- `copilot-instructions.md`

You can also define global custom instructions that apply to all Bits Code sessions in {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6], in the {{< ui >}}Global Agent Instructions{{< /ui >}} section.

A custom instruction file is a good place to mention [custom skills][12] you'd like Bits Code to use.

## Environment setup

Configure Bits Code's runtime environment, including network access policies and repository-specific tooling.

### Configure internet access

By default, Bits Code has **no internet access** during agent execution. To configure which external domains agents can reach, navigate to {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6], and find the {{< ui >}}Internet Access{{< /ui >}} section. Choose from the following access policies: {{< ui >}}No Internet Access{{< /ui >}}, {{< ui >}}Default Allowlist{{< /ui >}}, {{< ui >}}Custom + Default Allowlist{{< /ui >}}, or {{< ui >}}Custom Allowlist{{< /ui >}}.

Custom allowlists support leading wildcards for subdomains, subject to the following rules:

- The wildcard must be the complete leftmost subdomain, followed by a dot. For example, `*.example.com` is allowed, but `*example.com` is not.
- Wildcards in the middle of a domain, such as `foo.*.example.com`, are not allowed.
- For security reasons, wildcards on top-level domains (TLDs), such as `*.com`, or public suffixes are not allowed. Public suffixes are domains under which any user can register subdomains.

The default allowlist includes the following domains. This list will evolve over time based on user feedback and ecosystem changes. To avoid changes, configure a custom allowlist.

| Category | Domains |
|---|---|
| Clojure/JVM | `repo.clojars.org` |
| Datadog documentation | `docs.datadoghq.com` |
| Go | `pkg.go.dev`, `proxy.golang.org`, `sum.golang.org`, `vuln.go.dev` |
| Java/JVM | `repo1.maven.org` |
| JavaScript/TypeScript | `registry.npmjs.org`, `registry.yarnpkg.com`, `repo.yarnpkg.com` |
| .NET/C# | `api.nuget.org` |
| PHP | `packagist.org`, `repo.packagist.org` |
| Python | `files.pythonhosted.org`, `pypi.org`, `pypi.python.org`, `pythonhosted.org` |
| Ruby | `api.rubygems.org`, `index.rubygems.org`, `rubygems.org` |
| Rust | `index.crates.io`, `static.crates.io` |
| Ubuntu | `archive.ubuntu.com`, `ports.ubuntu.com`, `security.ubuntu.com` |

### Use Docker and Docker Compose

Bits Code sessions support Docker and Docker Compose commands. You can build images and run containers as part of repository setup, testing, and validation.

| Workflow | Supported capabilities |
|---|---|
| Build images | Standard Dockerfile builds with `docker build` and Compose. |
| Run containers | Foreground and background execution, logs, and commands inside running containers with `docker exec`. |
| Start dependent services | Compose health checks, `up --wait`, and `depends_on` with `condition: service_healthy`. |
| Connect services | Shared bridge networks, named networks, and service-name DNS. |
| Share files | Bind mounts for repository files and named volumes for container data. |

You do not need to install or start a Docker daemon. Images and builds share the sandbox's available storage.

Registry access follows your organization's [internet access](#configure-internet-access) policy. Allow the registry and any additional hosts used to download image layers. Private registries also require authentication.

#### Publish container ports

Publish individual TCP ports to make a container service reachable from other processes in the sandbox. For example, add this mapping under a service in your Compose file:

```yaml
ports:
  - "127.0.0.1:18080:8080"
```

Configure the application to listen on `0.0.0.0:8080` inside the container. Other processes in the sandbox can then reach it at `http://127.0.0.1:18080`. This mapping does not expose the service on your computer or create a public internet endpoint.

Omitting the host address, or specifying `0.0.0.0`, also binds the published port to sandbox loopback (`127.0.0.1`). Services on the same container network can communicate using their service names and container ports without publishing ports.

#### Docker limitations

- Port publishing supports IPv4 TCP only. UDP, IPv6, and port ranges are unsupported. Omit the host address or specify `127.0.0.1` or `0.0.0.0`; other host addresses are unsupported.
- A container with published ports must use a single network.
- BuildKit-specific features and `docker buildx` are unsupported.
- Per-container CPU and memory limits are unsupported.
- Running container processes do not survive sandbox restoration or replacement. Restart services using your container or Compose setup commands. Do not rely on cached images or saved volume data in a new sandbox.

### Configure repository environment

Configure a custom environment for Bits Code to install dependencies, formatters, linters, and build tools that are needed for your codebase. Each repository runs in its own isolated sandbox, and the environment defines the settings for that sandbox. 

To configure a repository environment:

1. Go to {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Repositories{{< /ui >}}][5], and find the {{< ui >}}Environments{{< /ui >}} section.
1. Click {{< ui >}}Add Environment{{< /ui >}} to create a repository configuration:
   1. Select a repository from the dropdown.
   1. (Optional) Under {{< ui >}}Pre-installed Languages{{< /ui >}}, click {{< ui >}}Select Versions{{< /ui >}} to specify the language versions the sandbox should use.
   1. (Optional) Define environment variables and secrets. Environment variables are available during both environment setup and Bits Code execution. Secrets are available as environment variables only during environment setup. A value defined here replaces the [organization value](#configure-organization-environment-variables-and-secrets) with the same name.
   1. (Optional) Add a shell script with setup commands to execute (for example: `pip install -r requirements.txt`).
1. Run the setup command to verify that it completes successfully. You need write access to the selected repository.
1. Save the configuration.

Bits Code runs the setup command at startup and can use any tools installed in your environment. The setup command runs with network access enabled to download dependencies. After setup is complete, your [internet access](#configure-internet-access) policy controls outbound network access during agent execution. Because setup commands execute against code in your repository, enable them only if you trust the repository's code.

**Note**: For best results, add a [custom instructions file](#configure-custom-instructions) (like `claude.md`) to your repository with instructions on how to build and test your code.

#### Review and apply setup proposals

In a setup session, Bits Code can propose an environment setup for a repository. To apply a setup proposal:

1. Open the proposal in the session.
1. Click {{< ui >}}Apply Setup{{< /ui >}} to open the repository's environment settings with the proposed setup filled in. Only the latest setup proposal in a session can be applied, so {{< ui >}}Apply Setup{{< /ui >}} is disabled on older proposals.
1. Review the proposed setup, and save the configuration.

For a repository whose setup fails, {{< ui >}}Fix with Bits{{< /ui >}} works the same way: click it, accept the proposed setup script on the repository's environment settings, and save the configuration.

When the repository's environment has {{< ui >}}Cache this environment{{< /ui >}} turned on, saving starts a build of the environment. Back in the session, the saved proposal's header shows the build status in place of {{< ui >}}Apply Setup{{< /ui >}}. This applies to proposals from both setup sessions and {{< ui >}}Fix with Bits{{< /ui >}} sessions. The proposal keeps showing its own build even if you save or roll back the environment later, and it doesn't offer {{< ui >}}Apply Setup{{< /ui >}} again.

| Status | Description |
|---|---|
| {{< ui >}}Building…{{< /ui >}} | The build is queued or running, and the button is disabled. The status refreshes automatically about every 10 seconds, so you don't need to reload the page. |
| {{< ui >}}View Build{{< /ui >}} | The build has finished. Click it to open the repository's environment settings in a new tab, with {{< ui >}}Execution History{{< /ui >}} open and the build's log expanded. The log includes a {{< ui >}}Copy log{{< /ui >}} button. |
| {{< ui >}}Saved{{< /ui >}} | There's no build to show, for example, because {{< ui >}}Cache this environment{{< /ui >}} is turned off. This status appears as text, not a button. |
| {{< ui >}}Reload Build Status{{< /ui >}} | The build status couldn't be loaded. Click it to check again and resume automatic refreshing. |

#### Configure organization environment variables and secrets

Define environment variables and secrets once for your organization instead of repeating them in each repository. Every repository environment inherits them. Organization environment variables are available during environment setup and Bits Code execution. Organization secrets are available as environment variables only during environment setup. A repository environment with no setup command still inherits organization environment variables, but not organization secrets.

To configure them, go to {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Repositories{{< /ui >}}][5], and find the {{< ui >}}Environments{{< /ui >}} section. Names must be valid shell environment variable identifiers. A repository environment can also opt out of an inherited environment variable or secret, which makes that name unavailable in the repository. Remove the opt-out to inherit the value again.

Managing organization environment variables and secrets requires one of the following permissions: [`Bits Code Write`][1], `Integrations Manage`, `User Access Manage`, or `Org Management`. None of these permissions require source code access to repositories that inherit the values. Users with any of these permissions can influence environment setup and agent execution across all repositories in your organization. Grant these permissions only to users who need them.

## Troubleshooting

### Creation of GitHub PRs fails unexpectedly

In some cases, especially in repositories with many branches, GitHub does not run the permission check when creating a branch for the session. If you use a custom GitHub App, you can work around this issue by adding the `workflows:write` permission to your app in the [GitHub integration][2].

**Note**: This permission allows Bits AI to create workflows in your repository and has security implications.

[1]: /account_management/rbac/permissions/#bits-ai
[2]: https://app.datadoghq.com/integrations/github
[4]: /integrations/guide/source-code-integration/?tab=go#tag-your-apm-telemetry-with-git-information
[5]: https://app.datadoghq.com/code/settings?tab=repositories
[6]: https://app.datadoghq.com/code/settings
[7]: /bits_ai/bits_code/#start-a-session
[8]: /bits_ai/bits_code/
[11]: /bits_ai/bits_code/#supported-source-code-providers
[12]: /bits_ai/bits_code/#custom-agent-skills-and-instructions
[13]: /bits_ai/bits_code/slack_code_channels/
[14]: /bits_ai/bits_chat/usage/#slack
[15]: https://docs.slack.dev/reference/scopes/
[16]: https://app.datadoghq.com/code/settings/slack

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
