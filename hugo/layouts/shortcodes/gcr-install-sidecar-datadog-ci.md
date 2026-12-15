{{- /* Keep in sync with gcr-install-sidecar-datadog-ci-ssi.md */ -}}
Run the following command from a shell that's authenticated with Google Cloud, such as [Cloud Shell][1002], or locally after you run `gcloud auth application-default login` with the [gcloud CLI][1003]. The command uses `npx` to run the latest [Datadog CLI][1001], so you don't need to install it first.

Run the command *after* your normal deployment to configure the sidecar container. To instrument multiple services, pass multiple `--service` flags.

```shell
export DD_API_KEY="<DD_API_KEY>"
export DD_SITE="<DD_SITE>"
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  --project <GCP-PROJECT-ID> \
  --service <CLOUD-RUN-SERVICE-NAME> \
  --region <GCP-REGION>
```

Set `DD_SITE` to {{ partial "region-param.html" (dict "key" "dd_site" "code" "true") }} (default is `datadoghq.com`). Use flags such as `--service-tag`, `--env`, and `--version` for unified service tagging.

You can pin to a specific image with the `--sidecar-image` flag. See the [latest releases on Docker Hub][1004].

Additional parameters can be found in the [CLI documentation][1005].

To stop sending data and remove all Datadog instrumentation, run `npx -y @datadog/datadog-ci@latest cloud-run uninstrument` with the same `--project`, `--service`, and `--region` flags.

[1001]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli
[1002]: https://shell.cloud.google.com/
[1003]: https://cloud.google.com/sdk/docs/install
[1004]: https://hub.docker.com/r/datadog/serverless-init
[1005]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run#arguments
