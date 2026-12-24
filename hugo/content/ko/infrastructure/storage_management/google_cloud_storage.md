---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: 블로그
  text: 대규모 환경에서 Storage Monitoring으로 클라우드 스토리지 최적화 및 문제 해결하기
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: 블로그
  text: Datadog Storage Monitoring으로 클라우드 스토리지 비용을 절감하고 운영 효율성을 향상시키기
private: true
title: Google Cloud Storage용 스토리지 관리
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  스토리지 관리는 미리 보기로 제공되고 있습니다. 객체 스토리지 모니터링을 시작하려면 액세스 권한을 요청하세요.
{{< /callout >}}

## 설정 {#setup}

### 1단계: Google Cloud 통합 설치 및 리소스 수집 사용 설정 {#step-1-install-the-google-cloud-integration-and-enable-resource-collection}

Google Cloud 프로젝트에서 Google Cloud Storage 메트릭을 수집하려면 Datadog에 Google Cloud 통합을 설치하세요. 모니터링하려는 버킷이 포함된 프로젝트에 대해 리소스 수집을 사용 설정하세요. 리소스 수집을 사용하면 Datadog에서 버킷의 라벨을 스토리지 관리를 통해 수집된 메트릭과 연결할 수 있습니다.

**참고**: 특정 메트릭 네임스페이스를 사용 중지할 수는 있지만, Cloud Storage 네임스페이스(gcp.storage)는 사용 설정된 상태로 유지하세요.

### 2단계: Storage Insights API 사용 설정 {#step-2-enable-the-storage-insights-api}

Google Cloud 프로젝트에서 [Storage Insights][2] API를 사용 설정하세요.

### 3단계: 서비스 에이전트 권한 부여 {#step-3-grant-service-agent-permissions}

Storage Insights API를 사용 설정하면 다음 형식의 프로젝트 수준 서비스 에이전트가 자동으로 생성됩니다. `service-PROJECT_NUMBER@gcp-sa-storageinsights.iam.gserviceaccount.com`

서비스 에이전트에는 다음 IAM 역할이 필요합니다:

1. `roles/storage.insightsCollectorService` 소스 버킷에 대한 권한(storage.buckets.getObjectInsights 및 storage.buckets.get 권한 포함)
2. `roles/storage.objectCreator` 대상 버킷에 대한 권한(storage.objects.create 권한 포함)

### 4단계: 인벤토리 보고서 구성 생성 {#step-4-create-an-inventory-report-configuration}

인벤토리 보고서 구성은 여러 가지 방법으로 생성할 수 있습니다. 가장 빠른 방법은 Google Cloud CLI 또는 Terraform 템플릿을 사용하는 것입니다. 방법과 관계없이 구성이 다음 조건을 충족하는지 확인하세요.

1. 다음 메타데이터 필드 포함: `"bucket", "name", "project", "size", "updated", "storageClass"`
2. CSV 보고서를 생성하며, 구분 기호는 `'\n'`, 분리 기호는 `','`입니다.
3. 다음 대상 경로 형식: `<BUCKET>/{{date}}`, where `<BUCKET>은 모니터링 대상 버킷 이름입니다.

{{< tabs >}}
{{% tab "Google Cloud CLI" %}}

[Google Cloud CLI][301]를 사용하여 다음 명령어를 실행합니다.

```
gcloud storage insights inventory-reports create <SOURCE_BUCKET_URL> \
  --no-csv-header \
  --display-name=datadog-storage-monitoring \
  --destination=gs://<DESTINATION_BUCKET>/<SOURCE_BUCKET>/{{date}}> \
  --metadata-fields=project,bucket,name,size,updated,storageClass \
  --schedule-starts=<YYYY-MM-DD> \
  --schedule-repeats=<DAILY|WEEKLY> \
  --schedule-repeats-until=<YYYY-MM-DD>
```

[301]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#create-config-cli

{{% /tab %}}
{{% tab "Terraform" %}}

다음 Terraform 템플릿을 복사하고 필요한 인수를 대체한 다음 버킷이 포함된 Google Cloud 프로젝트에 적용합니다.

<!-- vale off -->
{{% collapse-content title="인벤토리 보고서용 Terraform 구성" level="h4" expanded=true %}}

```hcl
locals {
  source_bucket      = "" # The name of the bucket you want to monitor
  destination_bucket = "" # The bucket where inventory reports are written
  frequency          = "" # Possible values: Daily, Weekly (report generation frequency)
  location           = "" # The location of your source and destination buckets
}

data "google_project" "project" {
}

resource "google_storage_insights_report_config" "config" {
  display_name = "datadog-storage-monitoring"
  location     = local.location
  frequency_options {
    frequency = local.frequency
    start_date {
      day   = "" # Fill in the day
      month = "" # Fill in the month
      year  = "" # Fill in the year
    }
    end_date {
      day   = "" # Fill in the day
      month = "" # Fill in the month
      year  = "" # Fill in the year
    }
  }
  csv_options {
    record_separator = "\n"
    delimiter        = ","
    header_required  = false
  }
  object_metadata_report_options {
    metadata_fields = ["bucket", "name", "project", "size", "updated", "storageClass"]
    storage_filters {
      bucket = local.source_bucket
    }
    storage_destination_options {
      bucket           = google_storage_bucket.report_bucket.name
      destination_path = "${local.source_bucket}/{{date}}"
    }
  }

  depends_on = [
    google_storage_bucket_iam_member.admin
  ]
}

resource "google_storage_bucket" "report_bucket" {
  name                        = local.destination_bucket
  location                    = local.location
  force_destroy               = true
  uniform_bucket_level_access = true
}

resource "google_storage_bucket_iam_member" "admin" {
  bucket = google_storage_bucket.report_bucket.name
  role   = "roles/storage.admin"
  member = "serviceAccount:service-${data.google_project.project.number}@gcp-sa-storageinsights.iam.gserviceaccount.com"
}
```

{{% /collapse-content %}}
<!-- vale on -->

{{% /tab %}}
{{% tab "Datadog이 사용자를 대신하여 구성을 생성하도록 허용" %}}

서비스 계정에 적절한 권한을 제공하면 Datadog이 인벤토리 보고서 구성을 처리하도록 허용할 수 있습니다.

1. IAM & Admin -> Service accounts로 이동합니다.
2. Datadog 서비스 계정을 찾아 `roles/storageinsights.Admin` 역할을 추가합니다.
3. 모니터링할 소스 버킷으로 이동하여 다음 권한을 부여합니다.
   - `roles/storage.insightsCollectorService`
   - `roles/storage.ObjectViewer`
4. 대상 버킷으로 이동하여 다음 권한을 부여합니다.
   - `roles/storage.objectCreator`
   - `roles/storage.insightsCollectorService`

또는 이러한 필수 권한이 포함된 Datadog 전용 사용자 지정 역할을 생성할 수 있습니다.

```
storage.buckets.get
storage.objects.list
storage.buckets.getObjectInsights
storage.buckets.get
storage.objects.create
storageinsights.reportConfigs.get
storageinsights.reportConfigs.create
storageinsights.reportConfigs.list
storageinsights.reportConfigs.update
storage.objects.get
storageinsights.reportDetails.get
storageinsights.reportDetails.list
```

필요한 권한을 부여하면 Datadog에서 설정 세부 정보를 사용하여 인벤토리 보고서 구성을 생성할 수 있습니다.

{{% /tab %}}
{{< /tabs >}}

### 5단계: Datadog 서비스 계정에 Storage Object Viewer 역할 추가 {#step-5-add-the-storage-object-viewer-role-to-your-datadog-service-account}

Google에서 생성된 인벤토리 보고서에 액세스하고 추출할 수 있는 권한을 Datadog에 부여합니다. 이 권한은 인벤토리 보고서가 저장되는 대상 버킷에 있어야 합니다.

1. 인벤토리 보고서의 대상 버킷을 선택합니다.
2. 버킷 세부정보 페이지에서 Permissions 탭을 클릭합니다.
3. Permissions에서 Grant Access를 클릭하여 새 주 구성원을 추가합니다.
4. Principal: Datadog 서비스 계정 이메일을 입력합니다.
5. Role: Storage Object Viewer(`roles/storage.objectViewer`)를 선택합니다.

### 설정 후 단계 {#post-setup-steps}

설정 단계를 완료한 후 다음 필수 정보를 [post-setup][3] 양식에 기입하세요.
1. 인벤토리 파일을 보관하는 대상 버킷의 이름
2. 권한이 부여된 서비스 계정의 이름
3. 대상 버킷에 파일이 저장되는 접두사(있는 경우)
4. 모니터링하려는 소스 버킷의 이름(인벤토리 파일을 생성하는 버킷)
5. 인벤토리 파일을 보관하는 대상 버킷의 Google Cloud 위치
6. 버킷이 포함된 Google Cloud 프로젝트 ID
7. Datadog 조직 이름

### 검증 {#validation}

설정이 올바른지 확인하려면 다음을 수행합니다.
1. 첫 번째 인벤토리 보고서가 생성될 때까지 기다리세요(일일 보고서의 경우 최대 24시간, 주간 보고서의 경우 최대 7일 소요).
2. 대상 버킷에서 인벤토리 파일을 확인하세요.
3. Datadog 통합이 파일에 액세스할 수 있는지 확인하세요.
4. 구성한 버킷이 목록에 나타나는지 확인하려면 **Infrastructure** > **Storage Management** > **Installation Recommendations**로 이동하세요.

### 문제 해결 {#troubleshooting}

문제가 발생하거나 도움이 필요한 경우:
- Google Cloud 프로젝트당 모든 인벤토리 파일에 대해 하나의 대상 버킷만 사용하세요.
- 모든 권한이 올바르게 구성되었는지 확인하세요.
- 문제가 지속되면 버킷 세부 정보, Google Cloud 프로젝트 ID, Datadog 조직 이름을 포함하여 [Datadog에 문의][1]하세요.

[1]: mailto:storage-monitoring@datadoghq.com
[2]: https://cloud.google.com/storage/docs/insights/using-inventory-reports#enable_the_api
[3]: https://forms.gle/c7b8JiLENDaUEqGk8