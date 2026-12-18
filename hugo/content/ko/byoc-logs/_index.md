---
aliases:
- /ko/cloudprem/
description: 비용 효율적인 로그 수집, 처리, 인덱싱 및 검색 기능을 위한 자체 호스팅 로그 관리 솔루션인 Datadog BYOC Logs를
  배포하고 관리하는 방법을 알아보세요.
further_reading:
- link: /byoc-apm/
  tag: 설명서
  text: BYOC APM(미리 보기)
- link: https://www.datadoghq.com/blog/introducing-datadog-byoc-logs/
  tag: 블로그
  text: Datadog BYOC Logs를 사용하여 자체 인프라에서 페타바이트 규모로 로그를 저장하고 검색하기
- link: https://www.datadoghq.com/blog/datadog-byoc-minio-aistor/
  tag: 블로그
  text: MinIO AIStor를 사용하여 온프레미스 데이터에 Datadog BYOC를 도입하기
- link: https://www.datadoghq.com/blog/log-search-engine-benchmark/
  tag: 블로그
  text: 로그에 Parquet가 충분히 적합할까요? S3에서의 콜드 검색 벤치마킹하기
title: BYOC Logs
---
BYOC(Bring Your Own Cloud) Logs는 자체 클라우드 계정에 데이터를 보관하고 기존 클라우드 공급자 할인을 사용하여 비용을 관리하려는 조직을 위한 Datadog의 로그 관리 솔루션입니다. 엄격한 보안, 데이터 상주, 규제 및 대용량 요구 사항을 충족하도록 구축되었습니다.


## 시작하기 {#get-started}

{{< whatsnext desc="가이드를 따라 BYOC Logs를 설정하고 실행하세요.">}}
  {{< nextlink href="/byoc-logs/introduction/" >}}BYOC Logs 개요{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/quickstart/" >}}빠른 시작: 5분 안에 로컬 환경에서 BYOC Logs 실행{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/" >}}설치: AWS, GCP 또는 Azure에 BYOC Logs를 배포{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Datadog Operator: 새로운 BYOC 클러스터 및 Observability Pipelines Workers 배포{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/ingest/agent/" >}}로그 수집: Datadog Agent를 구성하여 BYOC Logs로 로그를 전송{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/operate/search_logs" >}}로그 검색: Datadog Log Explorer에서 로그 탐색{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/guides/" >}}가이드: BYOC Logs 기능 및 통합을 위한 단계별 가이드{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}