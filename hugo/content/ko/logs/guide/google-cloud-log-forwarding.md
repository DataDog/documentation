---
further_reading:
- link: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
  tag: 블로그
  text: Dataflow를 사용하여 Google Cloud 로그를 Datadog으로 스트리밍
- link: https://learn.datadoghq.com/courses/getting-started-gcp
  tag: Learning Center
  text: Datadog을 활용한 Google Cloud 관측 가능성 시작하기
title: Google Cloud Log Forwarding 설정
---
## 개요 {#overview}

Google Cloud 환경에서 로그를 전달하면 조직이나 폴더에서 발생하는 리소스 및 활동을 실시간에 가깝게 모니터링할 수 있습니다. [로그 모니터][5]를 설정하여 문제에 대한 알림을 받거나, [Cloud SIEM][6]을 사용하여 위협을 탐지하거나, [Watchdog][7]을 활용하여 알려지지 않은 문제나 비정상적인 동작을 식별할 수 있습니다.

로그는 [Datadog Dataflow 템플릿][3]을 사용하는 [Google Cloud Dataflow][4]에 의해 전달됩니다. 이 방식은 로그 이벤트를 Datadog으로 전달하기 전에 일괄 처리하고 압축할 수 있어, 네트워크를 가장 효율적으로 사용하여 로그를 전달할 수 있습니다. 포함 및 제외 필터를 사용하여 전달할 로그를 지정할 수 있습니다.

## 설정 {#setup}

{{% collapse-content title="Quick Start(권장)" level="h3" id="quick-start-log-setup" %}}
#### 다음에 해당하는 경우 빠른 시작 설정 방법을 선택하세요… {#choose-the-quick-start-setup-method-if}

- Google Cloud에서 로그 전달을 처음 설정하는 경우.
- UI 기반 워크플로를 선호하며, 필요한 리소스를 생성하고 구성하는 데 걸리는 시간을 최소화하려는 경우.
- 스크립트나 CI/CD 파이프라인에서 설정 단계를 자동화하려는 경우

##### 필수 권한 {#prerequisite-permissions}

{{% google-cloud-logging-setup-permissions %}}

##### 지침 {#instructions}

1. [Google Cloud 통합 타일][100]에서 {{< ui >}}Configure Log Collection{{< /ui >}} 버튼을 클릭합니다.
1. {{< ui >}}Quick Start{{< /ui >}}을 선택합니다. Datadog 자격 증명 및 사이트로 구성된 설정 스크립트가 자동으로 생성됩니다.
1. 설정 스크립트를 복사합니다. 스크립트를 로컬 또는 Google Cloud Shell에서 실행할 수 있습니다.
   - 로컬: 더 빠를 수 있지만 Google Cloud 자격 증명이 필요하며 머신에 [gcloud CLI][101]가 설치되어 있어야 합니다.
   - [Google Cloud Shell][102]: {{< ui >}}Open Google Cloud Shell{{< /ui >}}을 클릭하여 스크립트를 실행합니다.
1. 스크립트를 실행한 후 Google Cloud 통합 타일로 돌아갑니다.
1. {{< ui >}}Select Projects{{< /ui >}} 섹션에서 로그를 전달할 폴더와 프로젝트를 선택합니다. 폴더를 선택하면 해당 폴더의 모든 하위 프로젝트에서 로그가 전달됩니다.<br>
   **참고**: 필요한 접근 권한이 있는 폴더와 프로젝트만 이 섹션에 표시됩니다. 마찬가지로 표시 이름이 없는 폴더와 프로젝트는 표시되지 않습니다.
1. {{< ui >}}Dataflow Job Configuration{{< /ui >}} 섹션에서 Dataflow 작업의 구성 옵션을 지정합니다.
   - 배포 설정 선택(생성된 리소스(Pub/Sub 주제 및 구독, 로그 라우팅 싱크, Secret Manager 항목, 서비스 계정, Cloud Storage 버킷, Dataflow 작업)를 호스팅할 Google Cloud 리전 및 프로젝트)
   - 확장 설정 선택(작업자 수 및 최대 작업자 수)
   - 성능 설정 선택(최대 병렬 요청 수 및 배치 크기)
   - 실행 옵션 선택
1. {{< ui >}}Advanced Configuration{{< /ui >}} 섹션에서 선택적으로 Dataflow 작업자 VM의 머신 유형을 지정합니다. 머신 유형을 선택하지 않으면 Dataflow가 작업 요구사항에 따라 적절한 머신 유형을 자동으로 선택합니다. 
1. 선택적으로 Google Cloud의 [로깅 쿼리 언어][105]를 사용하여 포함 및 제외 필터를 지정할 수 있습니다.
1. {{< ui >}}Complete Setup{{< /ui >}} 섹션에서 실행할 단계를 검토합니다. 모든 설정이 만족스러우면 {{< ui >}}Complete Setup{{< /ui >}}을 클릭합니다.


[100]: https://app.datadoghq.com/integrations/gcp
[101]: https://docs.cloud.google.com/sdk/docs/install
[102]: https://docs.cloud.google.com/shell/docs
[104]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[105]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /collapse-content %}}

{{% collapse-content title="Terraform" level="h3" id="terraform-log-setup" %}}
#### 다음에 해당한다면 Terraform 설정 방법을 선택하세요… {#choose-the-terraform-setup-method-if}

- 코드형 인프라를 관리하고 Datadog Google Cloud 통합에 대한 버전 관리를 유지하려는 경우
- 재사용 가능한 공급자 블록으로 여러 폴더 또는 프로젝트를 일관되게 구성해야 하는 경우
- Terraform 관리 환경에 적합한 반복 가능하고 감사 가능한 배포 프로세스를 원하는 경우

##### 필수 권한 {#prerequisite-permissions-1}

{{% google-cloud-logging-setup-permissions %}}

##### 지침 {#instructions-1}

{{< tabs >}}
{{% tab "Datadog UI 기반 설정" %}}

1. [Google Cloud 통합 타일][200]에서 {{< ui >}}Configure Log Collection{{< /ui >}} 버튼을 클릭합니다.
1. {{< ui >}}Terraform{{< /ui >}}를 선택합니다.
1. {{< ui >}}Select Projects{{< /ui >}} 섹션에서 로그를 전달할 폴더와 프로젝트를 선택합니다. 폴더를 선택하면 해당 폴더의 모든 하위 프로젝트에서 로그가 전달됩니다.<br>
   **참고**: 이 섹션에는 접근할 수 있고 필요한 권한이 있는 폴더와 프로젝트만 표시됩니다. 마찬가지로 표시 이름이 없는 폴더와 프로젝트는 표시되지 않습니다.
1. {{< ui >}}Dataflow Job Configuration{{< /ui >}} 섹션에서 Dataflow 작업에 대한 구성 옵션을 지정합니다.
   - 배포 설정(생성된 리소스인 Pub/Sub 토픽 및 구독, 로그 라우팅 싱크, Secret Manager 항목, 서비스 계정, Cloud Storage 버킷, Dataflow 작업을 호스팅할 Google Cloud 리전 및 프로젝트)을 선택합니다.
   - 확장 설정(최대 작업자 수)을 선택합니다.
   - 성능 설정(최대 병렬 요청 수 및 배치 크기)을 선택합니다.
   - 실행 옵션을 선택합니다(Streaming Engine은 기본적으로 활성화되어 있습니다. [이점][201]에 대해 자세히 알아보세요).
1. {{< ui >}}Advanced Configuration{{< /ui >}} 섹션에서 선택적으로 Dataflow 작업자 VM의 머신 유형을 지정합니다. 머신 유형을 선택하지 않으면 Dataflow가 작업 요구사항에 따라 적절한 머신 유형을 자동으로 선택합니다. 
1. 선택적으로 Google Cloud의 [로깅 쿼리 언어][203]를 사용하여 포함 및 제외 필터를 지정할 수 있습니다.


[200]: https://app.datadoghq.com/integrations/gcp
[201]: https://docs.cloud.google.com/dataflow/docs/streaming-engine#benefits
[202]: https://docs.cloud.google.com/dataflow/docs/guides/enable-dataflow-prime
[203]: https://cloud.google.com/logging/docs/view/logging-query-language
{{% /tab %}}

{{% tab "Terraform 모듈을 사용한 수동 설정" %}}
Terraform을 통해 필요한 인프라를 설정하고 관리하려면 [`terraform-gcp-datadog-integration`][300] 저장소의 지침을 참조하세요.

[300]: https://github.com/GoogleCloudPlatform/terraform-gcp-datadog-integration?tab=readme-ov-file#log-collection-integration---google-cloud-platform-to-datadog
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="수동" level="h3" id="manual-logging-setup" %}}
이 섹션의 지침은 다음 과정을 안내합니다.

1. 구성된 로그 싱크에서 로그를 수신하기 위한 Pub/Sub [토픽][401] 및 [풀 구독][402] 생성
2. Dataflow 파이프라인 작업자에게 [최소 권한][403]을 제공하기 위한 사용자 지정 Dataflow 작업자 서비스 계정 생성
3. Pub/Sub 토픽에 로그를 게시하기 위한 [로그 싱크][404] 생성
4. [Datadog 템플릿][400]을 사용하여 Pub/Sub 구독에서 Datadog으로 로그를 스트리밍하는 Dataflow 작업 생성

GCE 및 GKE 로그를 포함하여 로그 싱크에서 생성하는 로깅 필터를 통해 Datadog으로 전송되는 로그를 완전히 제어할 수 있습니다. 필터 작성에 대한 자세한 내용은 Google의 [로깅 쿼리 언어 페이지][405]를 참조하세요. 생성된 아키텍처에 대한 자세한 내용은 Cloud Architecture Center의 [Google Cloud에서 Datadog으로 로그 스트리밍][406]을 참조하세요.

**참고**: Google Cloud Dataflow를 사용하려면 **Dataflow API**를 활성화해야 합니다. 자세한 내용은 Google Cloud 설명서의 [API 활성화][407]를 참조하세요.

GCE 또는 GKE에서 실행 중인 애플리케이션에서 로그를 수집하려면 [Datadog Agent][408]를 사용할 수도 있습니다.

#### 1. Cloud Pub/Sub 토픽 및 구독 생성 {#1-create-a-cloud-pubsub-topic-and-subscription}

1. [Cloud Pub/Sub 콘솔][409]로 이동하여 새 토픽을 생성합니다. 설정을 간소화하려면 **Add a default subscription** 옵션을 선택합니다.

   **참고**: **Pull** 전달 유형으로 [Cloud Pub/Sub 구독][410]을 수동으로 구성할 수도 있습니다. Pub/Sub 구독을 수동으로 생성하는 경우 `Enable dead lettering` 상자를 **unchecked** 상태로 둡니다. 자세한 내용은 [지원되지 않는 Pub/Sub 기능][411]을 참조하세요.

{{< img src="integrations/google_cloud_platform/create_a_topic.png" alt="Add a default subscription 확인란이 선택된 Google Cloud 콘솔의 Create a topic 페이지" style="width:80%;">}}

2. 해당 토픽에 `export-logs-to-datadog`와 같은 명시적인 이름을 지정하고 **Create**를 클릭합니다.

3. Datadog API에서 거부된 로그 메시지를 처리하기 위해 추가 토픽 및 기본 구독을 생성합니다. 이 토픽의 이름은 `outputDeadletterTopic` [템플릿 매개변수][412]의 경로 구성 일부로 Datadog Dataflow 템플릿 내에서 사용됩니다. 실패한 메시지의 문제를 검사하고 수정한 후 [Pub/Sub to Pub/Sub 템플릿][413] 작업을 실행하여 원래 `export-logs-to-datadog` 토픽으로 다시 보냅니다.

4. Datadog은 나중에 Datadog Dataflow 템플릿에서 사용할 수 있도록 유효한 Datadog API 키 값을 [Secret Manager][414]에 보안 비밀로 생성할 것을 권장합니다.

<div class="alert alert-danger">
Cloud Pub/Sub은 <a href="https://cloud.google.com/pubsub/quotas#quotas">Google Cloud 할당량 및 제한</a>의 적용을 받습니다. 로그 수가 이러한 제한을 초과하면 Datadog은 여러 토픽에 걸쳐 로그를 분할할 것을 권장합니다. 제한에 가까워질 경우 모니터 알림을 설정하는 방법에 대한 정보는 <a href="#monitor-the-cloud-pubsub-log-forwarding">Pub/Sub Log Forwarding 모니터링</a> 섹션을 참조하세요.
</div>

#### 2. 사용자 지정 Dataflow 작업자 서비스 계정 생성 {#2-create-a-custom-dataflow-worker-service-account}

Dataflow 파이프라인 작업자의 기본 동작은 프로젝트의 [Compute Engine 기본 서비스 계정][416]을 사용하는 것이며, 이 계정은 프로젝트의 모든 리소스에 대한 권한을 부여합니다. **프로덕션** 환경에서 로그를 전달하는 경우 필요한 역할과 권한만 있는 사용자 지정 작업자 서비스 계정을 생성하고 이 서비스 계정을 Dataflow 파이프라인 작업자에 할당해야 합니다.

1. Google Cloud 콘솔의 [Service Accounts][417] 페이지로 이동하여 프로젝트를 선택합니다.
2. {{< ui >}}CREATE SERVICE ACCOUNT{{< /ui >}}을 클릭하고 서비스 계정을 설명하는 이름을 입력합니다. {{< ui >}}CREATE AND CONTINUE{{< /ui >}}를 클릭합니다.
3. 필수 권한 표에 나열된 프로젝트 역할을 추가하고 {{< ui >}}DONE{{< /ui >}}을 클릭합니다.
4. Dataflow 임시 파일에 사용하는 Cloud Storage 버킷으로 이동하여 해당 버킷에 대한 `roles/storage.objectAdmin` 역할을 [서비스 계정][431]에 부여합니다.

##### 필수 권한 {#required-permissions}

프로젝트 역할:

[Dataflow Worker][419]
: `roles/dataflow.worker` <br> 이 서비스 계정이 Dataflow 작업 관련 작업을 수행하도록 허용합니다.

[Pub/Sub Viewer][420]
: `roles/pubsub.viewer` <br> 이 서비스 계정이 Google Cloud 로그가 포함된 Pub/Sub 구독의 메시지를 조회하도록 허용합니다.

[Pub/Sub Subscriber][421]
: `roles/pubsub.subscriber` <br> 이 서비스 계정이 Google Cloud 로그가 포함된 Pub/Sub 구독의 메시지를 소비하도록 허용합니다.

[Pub/Sub Publisher][422]
: `roles/pubsub.publisher`<br> 이 서비스 계정이 실패한 메시지를 별도의 구독에 게시하도록 허용하여 로그를 분석하거나 다시 보낼 수 있게 합니다.

[Secret Manager Secret Accessor][423]
: `roles/secretmanager.secretAccessor` <br> 이 서비스 계정이 Secret Manager의 Datadog API 키에 액세스하도록 허용합니다.

버킷 역할(임시 파일 버킷에만 부여):

[Storage Object Admin][424]
: `roles/storage.objectAdmin`<br> 이 서비스 계정이 Dataflow 임시 파일을 읽고 쓰도록 허용합니다. 이 역할을 프로젝트에 부여하면 서비스 계정에 프로젝트 내 모든 버킷에 대한 액세스 권한이 제공됩니다.

**참고**: 서비스 계정에 `roles/dataflow.admin` 권한이 필요하지 않습니다. Dataflow 작업을 생성하는 사용자에게는 작업자 서비스 계정에 대한 `roles/iam.serviceAccountUser` 권한을 포함해 [작업을 시작할 권한][432]이 필요합니다.

**참고**: Dataflow 파이프라인 작업자용 사용자 지정 서비스 계정을 생성하지 않는 경우 기본 Compute Engine 서비스 계정에 위의 필수 권한이 있는지 확인합니다.

#### 3. Google Cloud Pub/Sub 토픽에서 로그 내보내기 {#3-export-logs-from-google-cloud-pubsub-topic}

1. Google Cloud 콘솔에서 [로그 탐색기 페이지][425]로 이동합니다.
2. {{< ui >}}Log Router{{< /ui >}} 탭에서 {{< ui >}}Create Sink{{< /ui >}} 항목을 선택합니다.
3. 싱크의 이름을 입력합니다.
4. 대상으로 _Cloud Pub/Sub_을 선택하고 해당 목적으로 생성된 Cloud Pub/Sub 토픽을 선택합니다. **참고**: Cloud Pub/Sub 토픽은 다른 프로젝트에 위치할 수 있습니다.
   {{< img src="integrations/google_cloud_pubsub/creating_sink2.png" alt="Google Cloud Pub/Sub 로그의 Pub/Sub 내보내기" >}}
5. 선택적 포함 또는 제외 필터를 사용하여 싱크에 포함할 로그를 선택합니다. 검색 쿼리로 로그를 필터링하거나 [샘플 함수][426]를 사용할 수 있습니다. 예를 들어 `severity` 수준이 `ERROR`인 로그의 10%만 포함하려면 `severity="ERROR" AND sample(insertId, 0.1)` 조건으로 포함 필터를 만듭니다.
   {{< img src="integrations/google_cloud_platform/sink_inclusion_filter_2.png" alt="severity=ERROR 및 sample(insertId, 0.1) 쿼리를 사용하는 Google Cloud 로깅 싱크의 포함 필터" >}}
6. {{< ui >}}Create Sink{{< /ui >}} 버튼을 클릭합니다.

**참고**: 서로 다른 싱크를 사용하여 Google Cloud Logging에서 동일한 Cloud Pub/Sub 토픽으로 여러 내보내기를 만들 수 있습니다.

#### 4. Dataflow 작업 생성 및 실행 {#4-create-and-run-the-dataflow-job}

1. Google Cloud 콘솔에서 [Create job from template][427] 페이지로 이동합니다.
2. 작업 이름을 지정하고 Dataflow 리전 엔드포인트를 선택합니다.
3. {{< ui >}}Dataflow template{{< /ui >}} 드롭다운에서 `Pub/Sub to Datadog` 항목을 선택하면 {{< ui >}}Required parameters{{< /ui >}} 섹션이 나타납니다.
   1. {{< ui >}}Pub/Sub input subscription{{< /ui >}} 드롭다운에서 입력 구독을 선택합니다.
   1. {{< ui >}}Datadog Logs API URL{{< /ui >}} 필드에 다음을 입력합니다.
      <pre>https://{{< region-param key="http_endpoint" code="true" >}}</pre>

      **Note**: Ensure that the Datadog site selector on the right of the page is set to your [Datadog site][428] before copying the URL above.

   1. {{< ui >}}Output deadletter Pub/Sub topic{{< /ui >}} 드롭다운에서 실패한 메시지를 수신하기 위해 생성된 토픽을 선택합니다.
   1. {{< ui >}}Temporary location{{< /ui >}} 필드에 스토리지 버킷의 임시 파일 경로를 지정합니다.

      {{< img src="integrations/google_cloud_platform/dataflow_parameters.png" alt="Datadog Dataflow 템플릿의 필수 매개변수" style="width:80%;">}}

4. {{< ui >}}Optional Parameters{{< /ui >}}에서 {{< ui >}}Include full Pub/Sub message in the payload{{< /ui >}}을(를) 선택합니다.

5. [1단계](#1-create-a-cloud-pubsub-topic-and-subscription)에서 언급한 대로 Datadog API 키 값이 포함된 보안 비밀을 Secret Manager에 생성한 경우, {{< ui >}}Google Cloud Secret Manager ID{{< /ui >}} 필드에 해당 보안 비밀의 **리소스 이름**을 입력합니다.

   {{< img src="integrations/google_cloud_platform/dataflow_template_optional_parameters.png" alt="Google Cloud Secret Manager ID 및 Source of the API key passed 필드가 모두 강조 표시된 Datadog Dataflow 템플릿의 선택적 매개변수" style="width:80%;">}}

   사용 가능한 다른 옵션 사용에 관한 자세한 내용은 Dataflow 템플릿의 [Template parameters][412]를 참조하세요.

      - `apiKeySource=KMS` with `apiKeyKMSEncryptionKey` set to your [Cloud KMS][429] key ID and `apiKey` set to the encrypted API key
      - **Not recommended**: `apiKeySource=PLAINTEXT` with `apiKey` set to the plaintext API key

6. 사용자 지정 작업자 서비스 계정을 생성한 경우 {{< ui >}}Service account email{{< /ui >}} 드롭다운에서 선택합니다.

   {{< img src="integrations/google_cloud_platform/dataflow_template_service_account.png" alt="서비스 계정 이메일 드롭다운이 강조 표시된 Datadog Dataflow 템플릿의 선택적 매개변수" style="width:80%;">}}

7. {{< ui >}}RUN JOB{{< /ui >}} 버튼을 클릭합니다.

**참고**: 공유 VPC를 사용하는 경우, `Network` 및 `Subnetwork` 매개변수 지정에 대한 가이드라인은 Dataflow 문서의 [네트워크 및 서브네트워크 지정][430] 페이지를 참조하세요.

[400]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[401]: https://cloud.google.com/pubsub/docs/create-topic
[402]: https://cloud.google.com/pubsub/docs/create-subscription
[403]: https://cloud.google.com/iam/docs/using-iam-securely#least_privilege
[404]: https://cloud.google.com/logging/docs/export/configure_export_v2#creating_sink
[405]: https://cloud.google.com/logging/docs/view/logging-query-language
[406]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[407]: https://cloud.google.com/apis/docs/getting-started#enabling_apis
[408]: https://docs.datadoghq.com/ko/agent/
[409]: https://console.cloud.google.com/cloudpubsub/topicList
[410]: https://console.cloud.google.com/cloudpubsub/subscription/
[411]: https://cloud.google.com/dataflow/docs/concepts/streaming-with-cloud-pubsub#unsupported-features
[412]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog#template-parameters
[413]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-pubsub
[414]: https://console.cloud.google.com/security/secret-manager
[415]: https://cloud.google.com/pubsub/quotas#quotas
[416]: https://cloud.google.com/compute/docs/access/service-accounts#default_service_account
[417]: https://console.cloud.google.com/iam-admin/serviceaccounts
[419]: https://cloud.google.com/dataflow/docs/concepts/access-control#dataflow.worker
[420]: https://cloud.google.com/pubsub/docs/access-control#pubsub.viewer
[421]: https://cloud.google.com/pubsub/docs/access-control#pubsub.subscriber
[422]: https://cloud.google.com/pubsub/docs/access-control#pubsub.publisher
[423]: https://cloud.google.com/secret-manager/docs/access-control#secretmanager.secretAccessor
[424]: https://cloud.google.com/storage/docs/access-control/iam-roles/
[425]: https://console.cloud.google.com/logs/viewer
[426]: https://cloud.google.com/logging/docs/view/logging-query-language#sample
[427]: https://console.cloud.google.com/dataflow/createjob
[428]: https://docs.datadoghq.com/ko/getting_started/site/
[429]: https://cloud.google.com/kms/docs
[430]: https://cloud.google.com/dataflow/docs/guides/specifying-networks#shared
[431]: https://cloud.google.com/storage/docs/access-control/using-iam-permissions
[432]: https://cloud.google.com/dataflow/docs/concepts/security-and-permissions#user-managed
{{% /collapse-content %}}

{{% collapse-content title="Pub/Sub Push 구독(레거시)" level="h3" id="pub-sub-push-logging-setup" %}}
<a href="https://docs.datadoghq.com/logs/guide/collect-google-cloud-logs-with-push/" target="_blank">Pub/Sub Push 구독을 통한 Google Cloud 로그 수집</a>은 **지원 중단** 절차를 밟고 있습니다.

위의 **Push** 구독 관련 문서는 문제 해결 또는 레거시 설정 수정 목적으로만 유지 관리됩니다.

Datadog에서는 [빠른 시작](#quick-start-log-setup) 및 [Terraform](#terraform-log-setup) 설정 섹션에 설명된 대로 Datadog Dataflow 템플릿과 함께 **Pull** 구독을 사용할 것을 권장합니다.
{{% /collapse-content %}}

로그 전달과 관련된 단계 및 아키텍처에 대한 자세한 설명은 Google Cloud 아키텍처 센터의 [Google Cloud에서 Datadog으로 로그 스트리밍][1] 가이드를 참조하세요. Pub/Sub to Datadog 템플릿의 이점에 대해 자세히 알아보려면 Datadog 블로그에서 [Dataflow를 사용하여 Google Cloud 로그를 Datadog으로 스트리밍하기][2]를 읽어보세요.

## 검증 {#validation}

Cloud Pub/Sub 토픽에 전달된 새로운 로깅 이벤트는 [Datadog Log Explorer][8]에 표시됩니다.

**참고**: [Google Cloud Pricing Calculator][9]를 사용하여 예상 비용을 계산할 수 있습니다.

##  Cloud Pub/Sub 로그 전달 모니터링 {#monitor-the-cloud-pubsub-log-forwarding}

[Google Cloud Pub/Sub 통합][10]은 로그 전달 상태를 모니터링하는 데 유용한 메트릭을 제공합니다.

   - `gcp.pubsub.subscription.num_undelivered_messages`: 전송 대기 중인 메시지 수
   - `gcp.pubsub.subscription.oldest_unacked_message_age`: 구독 내 가장 오래된 미확인 메시지의 경과 시간

위의 메트릭을 [메트릭 모니터][11]와 함께 사용하여 입력 및 데드레터 구독의 메시지에 대한 알림을 받으세요.

##  Dataflow 파이프라인 모니터링 {#monitor-the-dataflow-pipeline}

Datadog의 [Google Cloud Dataflow 통합][12]을 사용하여 Dataflow 파이프라인의 모든 측면을 모니터링하세요. Dataflow 워크로드를 실행하는 GCE 인스턴스 정보 및 Pub/Sub 처리량과 같은 컨텍스트 데이터로 보강된 기본 대시보드에서 모든 주요 Dataflow 메트릭을 확인할 수 있습니다.

또한 사전 구성된 [Recommended Monitor][13]를 사용하여 파이프라인의 백로그 시간 증가에 대한 알림을 설정할 수 있습니다. 자세한 내용은 Datadog 블로그의 [Datadog으로 Dataflow 파이프라인 모니터링하기][14]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://cloud.google.com/architecture/partners/stream-cloud-logs-to-datadog
[2]: https://www.datadoghq.com/blog/stream-logs-datadog-dataflow-template/
[3]: https://cloud.google.com/dataflow/docs/guides/templates/provided/pubsub-to-datadog
[4]: https://cloud.google.com/dataflow
[5]: /ko/monitors/types/log/
[6]: /ko/security/cloud_siem/
[7]: /ko/watchdog/
[8]: https://app.datadoghq.com/logs
[9]: https://cloud.google.com/products/calculator
[10]: /ko/integrations/google-cloud-pubsub/
[11]: /ko/monitors/types/metric/
[12]: /ko/integrations/google-cloud-dataflow/
[13]: https://www.datadoghq.com/blog/datadog-recommended-monitors/
[14]: https://www.datadoghq.com/blog/monitor-dataflow-pipelines-with-datadog/