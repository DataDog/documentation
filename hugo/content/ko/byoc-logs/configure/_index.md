---
aliases:
- /ko/cloudprem/configure/
description: 최적의 성능과 보안을 위해 BYOC for Logs 배포를 구성하고 사용자 지정하는 방법을 알아보세요.
further_reading:
- link: /byoc-logs/install/
  tag: 설명서
  text: BYOC for Logs 설치
- link: /byoc-logs/operate/sizing/
  tag: 설명서
  text: 클러스터 크기 조정
title: BYOC for Logs 구성
---
## 개요 {#overview}

BYOC(Bring Your Own Cloud) for Logs를 설치한 후, 환경, 보안 및 성능 요구 사항을 충족하도록 배포를 구성할 수 있습니다. 주요 구성 영역에는 계정 통합, 클라우드 리소스 설정, 클러스터 크기 조정, Ingress 및 처리 옵션이 포함됩니다. 이러한 설정을 통해 특정 요구 사항에 맞게 BYOC를 조정할 수 있습니다.

Logs 메뉴에 BYOC 항목이 표시되지 않으면 계정에서 BYOC가 활성화되지 않은 것입니다. 계정에서 BYOC를 활성화하려면 Datadog 계정 팀에 문의하세요.

{{< whatsnext desc="BYOC 배포 사용자 지정:">}}
   {{< nextlink href="/byoc-logs/configure/indexes/" >}}인덱스 구성{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/ingress/" >}}Ingress 구성{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/lambda/" >}}Lambda 검색 오프로딩{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/metastore_read_replicas/" >}}Metastore 읽기 복제본{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}