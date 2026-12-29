{{- /* Keep in sync with gcr-install-sidecar-datadog-ci.md */ -}}
Run the following command from a shell that's authenticated with Google Cloud, such as [Cloud Shell][1002], or locally after you run `gcloud auth application-default login` with the [gcloud CLI][1003]. The command uses `npx` to run the latest [Datadog CLI][1001], so you don't need to install it first.

Run the command *after* your normal deployment to configure the sidecar container and install the Datadog SDK with Single Step Instrumentation (Preview). To instrument multiple services, pass multiple `--service` flags.

```shell
export DD_API_KEY="<DD_API_KEY>"
export DD_SITE="<DD_SITE>"
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  --project <GCP-PROJECT-ID> \
  --service <CLOUD-RUN-SERVICE-NAME> \
  --region <GCP-REGION> \
  --tracing inject --language {{ .Get "language" }}
```

Set `DD_SITE` to {{ partial "region-param.html" (dict "key" "dd_site" "code" "true") }} (default is `datadoghq.com`). Use flags such as `--service-tag`, `--env`, and `--version` for unified service tagging.

You can pin to a specific image with the `--sidecar-image` flag. See the [latest releases on Docker Hub][1004].

Additional parameters can be found in the [CLI documentation][1005].

**Single Step Instrumentation (Preview)**: `--tracing inject` installs the Datadog SDK automatically, so you can skip [Set up APM tracing](#set-up-apm-tracing). For supported runtimes, see [Single Step Instrumentation compatibility][1006]. Datadog recommends setting `--language`. If you omit it, the CLI detects the language automatically.

Single Step Instrumentation can add cold-start latency on scale-to-zero services and increase memory overhead. To avoid this, or to manage the SDK yourself, pass `--tracing manual` instead of `--tracing inject`, then follow [Set up APM tracing](#set-up-apm-tracing). To turn off SSI on a service that already uses it, run `instrument` again with `--tracing manual`.

To stop sending data and remove all Datadog instrumentation, run `npx -y @datadog/datadog-ci@latest cloud-run uninstrument` with the same `--project`, `--service`, and `--region` flags.

[1001]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli
[1002]: https://shell.cloud.google.com/
[1003]: https://cloud.google.com/sdk/docs/install
[1004]: https://hub.docker.com/r/datadog/serverless-init
[1005]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run#arguments
[1006]: /tracing/trace_collection/single-step-apm/compatibility/#supported-language-runtimes
