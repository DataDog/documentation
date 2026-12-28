---
description: 검색된 API 엔드포인트가 공개적으로 접근 가능한지, 인증이 필요한지 확인하세요.
title: 엔드포인트 스캐닝
---
Endpoint Scanning은 관찰된 트래픽에서 동작을 추론하는 대신, 사용자 환경 외부에서 API 엔드포인트에 요청을 보내고 HTTP 응답을 기록합니다. 결과는 검증된 인증 및 가시성 데이터로 [API Inventory][2]를 보강합니다.

Endpoint Scanning은 `GET` 요청만 보냅니다. `POST`, `PUT`, `PATCH` 또는 `DELETE` 엔드포인트를 호출하지 않으며, 엔드포인트의 데이터를 절대 수정하지 않습니다.

<div class="alert alert-info">Endpoint Scanning은 AAP가 APM 트레이스에서 발견한 엔드포인트만 스캔합니다.</div>

## Endpoint Scanning 확인 항목 {#what-endpoint-scanning-verifies}

스캔된 각 엔드포인트에 대해 Datadog은 다음을 기록합니다:

- **인증 상태**: 엔드포인트에 인증이 필요한지 여부입니다.
- **공개 가시성**: 자격 증명 없이 엔드포인트에 도달할 수 있는지 여부입니다.
- **HTTP 응답 상태**: 엔드포인트가 반환한 상태 코드입니다.
- **마지막 평가 타임스탬프**: 엔드포인트가 마지막으로 스캔된 시점입니다.

이 정보를 사용하여 노출된 엔드포인트의 우선순위를 지정하고, 중요한 API가 인증을 요구하는지 확인하며, 엔드포인트 동작에 관한 더 확실한 증거를 바탕으로 API에서 발견된 문제를 조사하세요.

## Endpoint Scanning 활성화 {#enable-endpoint-scanning}

Endpoint Scanning은 기본적으로 꺼져 있습니다. 이를 활성화하려면 다음 단계를 따르세요.

1. App and API Protection 설정에서 [API Security Testing][3]으로 이동합니다.
2. {{< ui >}}Enable Endpoint Scanning{{< /ui >}} 토글을 활성화합니다.

활성화하면 Datadog이 백그라운드에서 적격 엔드포인트를 일괄적으로 스캔합니다. 엔드포인트는 약 7일마다 재테스트됩니다.

[1]: /ko/security/application_security/
[2]: /ko/security/application_security/api_posture/api_inventory/
[3]: https://app.datadoghq.com/security/configuration/asm/api-security-testing