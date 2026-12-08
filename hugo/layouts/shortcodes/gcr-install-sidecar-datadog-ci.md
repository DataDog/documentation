{{- $language := .Get "language" -}}
{{- $ssi := in (slice "java" "nodejs" "csharp" "python" "ruby" "php") $language -}}
Use the latest [Datadog CLI][1001] from a shell authenticated with Google Cloud (such as [Cloud Shell][1002] or locally after running `gcloud auth application-default login` with the [gcloud CLI][1003]).

Run the following command *after* your normal deployment to configure the sidecar container{{ if $ssi }} and install the Datadog SDK with Single Step Instrumentation (Preview){{ end }}. You can specify multiple Cloud Run services to instrument by passing multiple `--service` flags.

```shell
export DD_API_KEY="<DD_API_KEY>"
export DD_SITE="<DD_SITE>"
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  --project <GCP-PROJECT-ID> \
  --service <CLOUD-RUN-SERVICE-NAME> \
  --region <GCP-REGION>{{ if $ssi }} \
  --tracing inject --language {{ $language }}{{ end }}
```

Set `DD_SITE` to {{ partial "region-param.html" (dict "key" "dd_site" "code" "true") }} (default is `datadoghq.com`). Use flags such as `--service-tag`, `--env`, and `--version` for unified service tagging.

You can pin to a specific image with the `--sidecar-image` flag. See the [latest releases on Docker Hub][1004].

Additional parameters can be found in the [CLI documentation][1005].
{{ if $ssi }}
**Single Step Instrumentation (Preview)**: `--tracing inject` installs the Datadog SDK automatically, so you can skip the Set up APM tracing section. See [Single Step Instrumentation compatibility][1006] for supported runtimes. Setting `--language {{ $language }}` is the recommended default. Omitting the `--language` flag enables multi-language auto-detection.

To avoid cold-start latency on scale-to-zero services or memory overhead, or to manage the SDK yourself, pass `--tracing manual` instead of `--tracing inject` (or re-run `instrument` with `--tracing manual` to stop automatic tracing), then install the SDK manually in the [Set up APM tracing](#set-up-apm-tracing) section.
{{ end }}
To stop sending data and remove all Datadog instrumentation, run `npx -y @datadog/datadog-ci@latest cloud-run uninstrument` with the same `--project`, `--service`, and `--region` flags.

[1001]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli
[1002]: https://shell.cloud.google.com/
[1003]: https://cloud.google.com/sdk/docs/install
[1004]: https://hub.docker.com/r/datadog/serverless-init
[1005]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run#arguments
[1006]: /tracing/trace_collection/single-step-apm/compatibility/#supported-language-runtimes
