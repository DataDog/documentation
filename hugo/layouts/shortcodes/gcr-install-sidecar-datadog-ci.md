{{- $language := .Get "language" -}}
{{- $ssi := in (slice "java" "nodejs" "csharp" "python" "ruby" "php") $language -}}
Use the latest [Datadog CLI][1001] from a shell authenticated with Google Cloud (such as [Cloud Shell][1002] or locally after running `gcloud auth login` with the [gcloud CLI][1003]).

#### Instrument

To set up the Datadog sidecar, configure the [Datadog site][1004], Datadog API key, and service name to use in Datadog, then run the `instrument` command *after* your normal deployment. You can specify multiple Cloud Run services to instrument by passing multiple `--service` flags.

```shell
export DATADOG_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DD_API_KEY>"
export DD_SERVICE="<SERVICE_NAME>"
npx -y @datadog/datadog-ci@latest cloud-run instrument --project <GCP-PROJECT-ID> --service <CLOUD-RUN-SERVICE-NAME> --region <GCP-REGION>{{ if $ssi }} --tracing inject --language {{ $language }}{{ end }}
```

You can pin to a specific image with the `--sidecar-image` flag. See the [latest releases on Docker Hub][1005].

Additional parameters can be found in the [CLI documentation][1006].
{{ if $ssi }}
**Single Step Instrumentation (Preview)**: `--tracing inject` installs the Datadog SDK automatically, so you can skip the [APM Tracing](#apm-tracing) section. See [Single Step Instrumentation compatibility][1007] for supported runtimes. To speed up deployment times or manage the SDK yourself, omit `--tracing inject` and `--language {{ $language }}`, then install it manually in the [APM Tracing](#apm-tracing) section.
{{ end }}

[1001]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli
[1002]: https://shell.cloud.google.com/
[1003]: https://cloud.google.com/sdk/docs/install
[1004]: /getting_started/site/
[1005]: https://hub.docker.com/r/datadog/serverless-init
[1006]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run#arguments
[1007]: /tracing/trace_collection/single-step-apm/compatibility/
