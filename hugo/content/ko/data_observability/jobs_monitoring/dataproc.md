---
aliases:
- /ko/data_jobs/dataproc
description: 'API 키 구성 및 서비스 태깅을 사용하여 Google Cloud Dataproc 클러스터의 Apache Spark 애플리케이션에
  대한 Data Observability: Jobs Monitoring을 설정합니다.'
further_reading:
- link: /data_jobs
  tag: 설명서
  text: 'Data Observability: Jobs Monitoring'
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
title: 'Google Cloud Dataproc의 Spark용 Data Observability: Jobs Monitoring 활성화'
---
[Data Observability: Jobs Monitoring][9]은 Google Cloud Dataproc에서 실행되는 Apache Spark 애플리케이션의 성능과 안정성에 대한 가시성을 제공합니다.

## 요구 사항 {#requirements}
이 가이드는 Compute Engine의 Dataproc 클러스터를 위한 것입니다. GKE에서 Dataproc을 사용하는 경우 대신 [Kubernetes 설치 가이드][11]를 참조하세요.

[Dataproc 릴리스 2.0.x][10] 이상이 필요합니다. Debian, Rocky Linux 및 Ubuntu Dataproc 표준 이미지가 모두 지원됩니다.


## 설정 {#setup}

다음 단계에 따라 GCP Dataproc용 Data Observability: Jobs Monitoring을 활성화합니다.

1. [Datadog API 키를](#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended) GCP Secret Manager에 저장합니다(권장).
1. [Dataproc 클러스터를 생성하고 구성합니다](#create-and-configure-your-dataproc-cluster).
1. [Spark 애플리케이션별로 서비스 태깅을 지정합니다](#specify-service-tagging-per-spark-application).

### Google Cloud Secret Manager에 Datadog API 키 저장(권장) {#store-your-datadog-api-key-in-google-cloud-secret-manager-recommended}
1. [Datadog API 키][1]를 기록해 둡니다.
1. [GCP Secret Manager][2]에서 {{< ui >}}Create secret{{< /ui >}} 항목을 선택합니다.
   - {{< ui >}}Name{{< /ui >}} 아래에서 {{< ui >}}Secret name{{< /ui >}} 값을 입력합니다. `dd_api_key` 항목을 사용할 수 있습니다.
   - {{< ui >}}Secret value{{< /ui >}} 아래의 {{< ui >}}Secret value{{< /ui >}} 텍스트 상자에 Datadog API 키를 붙여넣습니다.
      {{< img src="data_jobs/dataproc/key_value.png" alt="'Secret details'라는 제목의 보안 비밀 생성 페이지 섹션 상단의 'dd_api_key'가 포함된 이름 필드 하단의 API 키를 붙여넣는 텍스트 상자" style="width:80%;" >}}
   - {{< ui >}}Create Secret{{< /ui >}}를 클릭합니다.
1. 선택적으로 {{< ui >}}Rotation{{< /ui >}}에서 [자동 순환][3]을 켤 수 있습니다.
1. [GCP Secret Manager][2]에서 생성한 보안 비밀을 엽니다. "projects/<PROJECT_NAME>/secrets/<SECRET_NAME>" 형식의 리소스 ID를 기록해 둡니다.
1. Dataproc 클러스터에서 사용하는 서비스 계정에 보안 비밀을 읽을 수 있는 권한이 있는지 확인합니다. 기본값은 `Compute Engine default service account`입니다. 액세스 권한을 부여하려면 연결된 서비스 계정 주체를 복사하고 보안 비밀 페이지의 {{< ui >}}Permissions{{< /ui >}} 탭에서 {{< ui >}}Grant Access{{< /ui >}}을 클릭합니다. `secretmanager.secretAccessor` 역할 또는 `secretmanager.versions.access` 권한이 있는 다른 역할을 할당합니다. 사용 가능한 역할에 대한 자세한 설명은 [IAM 역할][12] 문서를 참조하세요.

### Dataproc 클러스터 생성 및 구성 {#create-and-configure-your-dataproc-cluster}

[Google Cloud Console][4]에서 새 {{< ui >}}Dataproc Cluster on Compute Engine{{< /ui >}}을 생성할 때 {{< ui >}}Customize cluster{{< /ui >}} 페이지에 초기화 작업을 추가합니다.

1. 다음 스크립트를 Dataproc 클러스터가 읽을 수 있는 GCS 버킷에 저장합니다. 이 스크립트의 경로를 기록해 둡니다.

   ```shell
   #!/bin/bash

   # Set required parameter DD_SITE
   export DD_SITE={{< region-param key="dd_site" code="true" >}}

   # 필수 매개변수 DD_API_KEY를 Datadog API 키로 설정합니다.
   # 아래 명령은 API 키가 GCP Secret Manager에 저장되어 있고, 보안 비밀 이름이 dd_api_key이며 프로젝트가 <PROJECT_NAME>인 것으로 가정합니다.
   # 중요: 보안 비밀을 다른 방식으로 관리하고 가져오려면 수정합니다.
   # 보안 비밀 페이지에서 찾을 수 있는 프로젝트 이름을 변경합니다. 리소스 ID는 "projects/<PROJECT_NAME>/secrets/<SECRET_NAME>" 형식입니다.
   PROJECT_NAME=<PROJECT_NAME>
   gcloud config set project $PROJECT_NAME
   SECRET_NAME=dd_api_key
   export DD_API_KEY=$(gcloud secrets versions access latest --secret $SECRET_NAME)

   # 최신 init 스크립트 다운로드 및 실행
   curl -L https://install.datadoghq.com/scripts/install-dataproc.sh > djm-install-script; bash djm-install-script || true
   ```

   The script above sets the required parameters, and downloads and runs the latest init script for Data Observability: Jobs Monitoring in Dataproc. If you want to pin your script to a specific version, you can replace the filename in the URL with `install-dataproc-0.13.5.sh` to use version `0.13.5`, for example. The source code used to generate this script, and the changes between script versions, can be found on the [Datadog Agent repository][13].

   Optionally, the script can be configured by adding the following environment variable:

| Variable                 | Description                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| DD_TAGS                  | Add tags to Dataproc cluster and Spark performance metrics. Comma or space separated key:value pairs. Follow [Datadog tag conventions][15]. Example: `env:staging,team:data_engineering` |
| DD_ENV                   | Set the `env` environment tag on metrics, traces, and logs from this cluster.

[15]: /ko/getting_started/tagging/

1. On the {{< ui >}}Customize cluster{{< /ui >}} page, locate the {{< ui >}}Initialization Actions{{< /ui >}} section. Enter the path where you saved the script from the previous step.

    When your cluster is created, this initialization action installs the Datadog Agent and downloads the Java tracer on each node of the cluster.

1. **Optional**: Enable logs collection for your cluster by following the Dataproc integration [Log collection setup][14] steps. This correlates application logs to Spark job run traces.


### Specify service tagging per Spark application 

Tagging enables you to better filter, aggregate, and compare your telemetry in Datadog. You can configure tags by passing `-Ddd.service`, `-Ddd.env`, `-Ddd.version`, and `-Ddd.tags` options to your Spark driver and executor `extraJavaOptions` properties.

In Datadog, each job's name corresponds to the value you set for `-Ddd.service`.

```shell
spark-submit \
 --conf spark.driver.extraJavaOptions="-Ddd.service=<JOB_NAME> -Ddd.env=<ENV> -Ddd.version=<VERSION> -Ddd.tags=<KEY_1>:<VALUE_1>,<KEY_2:VALUE_2>" \
 --conf spark.executor.extraJavaOptions="-Ddd.service=<JOB_NAME> -Ddd.env=<ENV> -Ddd.version=<VERSION> -Ddd.tags=<KEY_1>:<VALUE_1>,<KEY_2:VALUE_2>" \
 application.jar
```

## Validation 

In Datadog, view the [Data Observability: Jobs Monitoring][8] page to see a list of all your data processing jobs.

## Troubleshooting 

{{% djm-install-troubleshooting %}}

## 고급 구성 {#advanced-configuration}

### 런타임 시 스팬 태그 지정 {#tag-spans-at-runtime}

{{% djm-runtime-tagging %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://console.cloud.google.com/security/secret-manager
[3]: https://cloud.google.com/secret-manager/docs/secret-rotation?_gl=1*144zyx0*_ga*MTk0ODY1OTU1OS4xNzI0NzA5NDM4*_ga_WH2QY8WWF5*MTcyNTk1MDU4Mi4yMy4xLjE3MjU5Nzk3NzUuNDEuMC4w
[4]: https://console.cloud.google.com/dataproc/
[5]: https://console.cloud.google.com/iam-admin/iam
[8]: https://app.datadoghq.com/data-jobs/
[9]: /ko/data_jobs
[10]: https://cloud.google.com/dataproc/docs/concepts/versioning/overview
[11]: https://docs.datadoghq.com/ko/data_jobs/kubernetes/
[12]: https://cloud.google.com/secret-manager/docs/access-control
[13]: https://github.com/DataDog/datadog-agent/blob/main/pkg/fleet/installer/setup/djm/dataproc.go
[14]: /ko/integrations/google_cloud_dataproc/#log-collection