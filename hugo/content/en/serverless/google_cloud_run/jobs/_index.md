---
title: Instrumenting Cloud Run Jobs
type: multi-code-lang

---

{{< skill-callout
    title="Set up Cloud Run monitoring with an agent"
    text="Install the `dd-instrument-cloud-run` skill in your AI coding agent (Claude Code, Cursor, Codex, and others) for guided setup. It detects how your services, functions, and jobs are deployed (Terraform, service YAML, or gcloud and source deploys) and applies the matching Datadog setup: the Terraform module, the YAML sidecar, the Datadog CLI, or In-Container."
    action_name="copy_dd_instrument_cloud_run_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-instrument-cloud-run --full-depth -y
{{< /skill-callout >}}

First, set up the [Datadog-Google Cloud integration][1] to collect metrics and logs from Google Cloud services. Remember to add the `cloud asset viewer` role to your service account and enable the Cloud Asset Inventory API in Google Cloud.

Then, select your runtime below for instructions on how to instrument your application:

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /integrations/google-cloud-platform/
