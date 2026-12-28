---
title: Instrumenting Cloud Run Jobs
type: multi-code-lang
further_reading:
- link: "https://www.datadoghq.com/blog/monitor-google-cloud-run-jobs/"
  tag: "Blog"
  text: "Monitor Google Cloud Run jobs end to end with Datadog"
---

First, set up the [Datadog-Google Cloud integration][1] to collect metrics and logs from Google Cloud services. Remember to add the `cloud asset viewer` role to your service account and enable the Cloud Asset Inventory API in Google Cloud.

Then, instrument your application with an agent skill, or manually.

To use an agent skill, paste this prompt into your coding assistant, such as Claude Code, Cursor, or Codex, from your project directory:

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run jobs.
{{< /code-block >}}

The skill detects your Cloud Run jobs and applies the In-Container setup to each job's image. It edits your code and configuration but doesn't deploy.

To instrument manually, select your runtime below:

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /integrations/google-cloud-platform/

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
