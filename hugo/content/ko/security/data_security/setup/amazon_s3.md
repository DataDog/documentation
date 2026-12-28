---
description: AWS 계정에 배포된 Agentless 스캐너를 사용하여 Data Security로 Amazon S3 버킷의 민감한 데이터를
  스캔하세요.
disable_toc: false
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning/enable/
  tag: 설명서
  text: Agentless Scanning 활성화
- link: /remote_configuration/
  tag: 설명서
  text: Remote Configuration
- link: /security/data_security/findings/
  tag: 설명서
  text: Data Security 결과 조사
title: Amazon S3용 Data Security 설정
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
Data Security는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

Data Security는 사용자의 AWS 계정에 배포하는 EC2 인스턴스인 Agentless 스캐너를 사용하여 Amazon S3 버킷을 스캔합니다. 스캐너는 버킷당 최대 1,000개의 파일을 읽고 탐지된 항목의 메타데이터만 Datadog으로 전송합니다. 스캔된 데이터는 사용자의 AWS 계정을 벗어나지 않습니다. Data Security는 각 버킷을 7일에 최대 한 번 스캔합니다.

Data Security는 CSV, JSON, Parquet, 일반 텍스트, Microsoft Office(DOCX, XLSX, PPTX 등), OpenDocument(ODT 등) 및 ZIP 파일을 스캔합니다. 이미지, 바이너리 파일 및 기타 형식은 건너뜁니다.

## 전제 조건 {#prerequisites}

- 사용자의 Datadog 역할에 Data Scanner Write 권한이 있습니다.
- 스캐너는 스캔할 버킷에 대해 `s3:GetObject`, `s3:ListBucket`, `kms:Decrypt` 및 `kms:GenerateDataKey` 권한을 가집니다. Datadog에서 제공하는 CloudFormation 템플릿과 Terraform 모듈에 해당 권한이 포함되어 있습니다.
- 조직에서 [Remote Configuration][1]이 활성화되어 있으며, 스캐너가 사용하는 API 키에서도 Remote Configuration이 활성화되어 있습니다.

## 비용 {#costs}

스캐너가 사용자의 AWS 계정에서 실행되므로 해당 컴퓨팅 및 네트워킹 비용은 AWS 청구서에 표시됩니다. 비용을 추정하려면 [Datadog 고객 성공 관리자][5]에게 문의하세요.

## AWS 계정 추가 {#add-an-aws-account}

AWS 계정에서 이미 Cloud Security용 Agentless Scanning을 실행 중인 경우, 해당 계정을 추가할 필요가 없습니다. [Data Security 구성 페이지][2]의 {{< ui >}}AWS{{< /ui >}} 탭에서 계정을 편집합니다. {{< ui >}}Enable Sensitive Data Scanner{{< /ui >}} 아래에서 {{< ui >}}Enabled{{< /ui >}} 토글을 켭니다.

AWS 계정 추가:

1. [Data Security 구성 페이지][2]로 이동하여 {{< ui >}}AWS{{< /ui >}} 탭을 클릭합니다.
1. AWS 계정을 추가합니다. 다음 방법 중 하나를 선택합니다.
   - {{< ui >}}CloudFormation{{< /ui >}}, 단일 계정의 경우.
   - {{< ui >}}Manual setup{{< /ui >}}, [Agentless 스캐너용 Terraform 모듈][3] 사용.
   - {{< ui >}}Multiple accounts{{< /ui >}}, CloudFormation StackSet 사용.
1. 대화 상자의 단계를 따릅니다. 각 방법에 대한 자세한 내용은 [Agentless Scanning 활성화][4]를 참조하세요.

## 스캔할 버킷 선택 {#choose-the-buckets-to-scan}

{{< ui >}}AWS{{< /ui >}} 탭에서 스캔 그룹은 Data Security가 스캔할 버킷을 정의합니다. 스캔 그룹에서 {{< ui >}}Define resources to scan{{< /ui >}} 필터(AWS 태그 포함)를 사용하여 버킷을 선택합니다. 미리 보기에는 필터와 일치하는 버킷이 나열됩니다.

## 스캔 비활성화 {#disable-scanning}

1. [Data Security 구성 페이지][2]로 이동하여 {{< ui >}}AWS{{< /ui >}} 탭을 클릭합니다.
1. AWS 계정을 편집합니다. {{< ui >}}Enable Sensitive Data Scanner{{< /ui >}} 아래에서 {{< ui >}}Enabled{{< /ui >}} 토글을 끕니다.

AWS 계정에서 스캐너를 제거하려면 스캐너를 생성한 CloudFormation 스택 또는 Terraform 리소스를 삭제합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/remote_configuration/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/aws
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner
[4]: /ko/security/cloud_security_management/setup/agentless_scanning/enable/
[5]: mailto:success@datadoghq.com