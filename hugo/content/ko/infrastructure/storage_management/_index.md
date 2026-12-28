---
aliases:
- /ko/integrations/guide/storage-monitoring-setup
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: 블로그
  text: 대규모 환경에서 Storage Monitoring으로 클라우드 스토리지 최적화 및 문제 해결하기
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: 블로그
  text: Datadog Storage Monitoring으로 클라우드 스토리지 비용을 절감하고 운영 효율성을 향상시키기
private: true
title: 스토리지 관리
---
## 개요 {#overview}

Amazon S3, Google Cloud Storage 및 Azure Blob Storage를 위한 스토리지 관리는 상세한 접두사 수준의 분석을 제공하여 스토리지 사용 방식을 정확하게 파악할 수 있도록 지원합니다. 스토리지 관리를 통해 다음을 수행할 수 있습니다.
- **버킷 내 지출 발생 지점 파악**: 스토리지 비용을 접두사별로 분류하여 어떤 워크로드, 팀 또는 환경이 성장을 주도하는지 파악하세요.
- **콜드 데이터 식별**: 거의 액세스하지 않는 접두사가 있는 버킷을 찾아내고 콜드 데이터를 더 저렴한 계층으로 이동하세요.
- **데이터를 기반으로 보존 및 수명 주기 규칙 조정**: 읽기/쓰기 및 경과 시간 메트릭을 통해 객체가 마지막으로 사용된 시점을 확인하여 사용하지 않는 접두사를 Glacier, Intelligent-Tiering 및 기타 저비용 클래스로 전환할 수 있습니다.
- **데이터 최신성 모니터링**: 경과 시간 메트릭을 통해 각 접두사가 마지막으로 업데이트된 시점을 확인하여 백업 및 기타 시간에 민감한 데이터가 적절한 시기에 접두사에 저장되고 있는지 확인할 수 있습니다.

Datadog에서 **Infrastructure** > [**Storage Management**][1]로 이동하여 스토리지 관리에 액세스할 수 있습니다.

아래 가이드를 사용하여 클라우드 스토리지 서비스에 대한 Datadog 스토리지 관리를 설정하세요.

{{< card-grid card_width="225px" >}}
  {{< image-card href="/infrastructure/storage_management/amazon_s3" src="integrations_logos/amazon_s3.png" alt="Amazon S3" >}}
  {{< image-card href="/infrastructure/storage_management/google_cloud_storage" src="integrations_logos/google_cloud_storage.png" alt="Google Cloud Storage" >}}
  {{< image-card href="/infrastructure/storage_management/azure_blob_storage" src="integrations_logos/azure_blob_storage.png" alt="Azure Blob Storage" >}}
{{< /card-grid >}}

[1]: https://app.datadoghq.com/storage-management