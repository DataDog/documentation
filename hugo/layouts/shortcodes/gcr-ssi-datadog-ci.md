{{ $language := .Get "language" }}

#### Setup

Install the Datadog CLI

```shell
npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-cloud-run
```

Install the [gcloud CLI][1001] and authenticate with `gcloud auth login`.

#### Instrument

Run the following command *after* your normal deployment. You can specify multiple services to instrument by passing multiple `--service` flags.

```shell
datadog-ci cloud-run instrument --project <GCP-PROJECT-ID> --service <CLOUD-RUN-SERVICE-NAME> --region <GCP-REGION>{{ with $language }}{{ if in (slice "java" "nodejs" "csharp" "python" "ruby" "php") . }} --tracing inject --language {{ . }}{{ else if eq . "go" }} --tracing manual --language go{{ end }}{{ end }}
```


`--tracing inject` installs the Datadog SDK automatically. 

You can pin to a specific image with the `--sidecar-image` flag. See the [latest releases on Docker Hub][1003].

Additional parameters can be found in the [CLI documentation][1004].

[1001]: https://cloud.google.com/sdk/docs/install
[1002]: /getting_started/site/
[1003]: https://hub.docker.com/r/datadog/serverless-init
[1004]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run#arguments
