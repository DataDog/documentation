---
description: 환경에 대한 기능 플래그 할당을 다운로드할 수 있는 주체를 제어합니다.
further_reading:
- link: /feature_flags/client/
  tag: 설명서
  text: 클라이언트 측 SDK
- link: /feature_flags/concepts/evaluation_context/
  tag: 설명서
  text: 평가 컨텍스트
- link: /feature_flags/concepts/environments/
  tag: 설명서
  text: 환경
title: 주체 권한 부여
---
## 개요 {#overview}

주체 권한 부여는 환경에 대한 기능 플래그 할당을 다운로드할 수 있는 사용자 또는 계정을 제어합니다. 이를 사용하여 애플리케이션에서 인증된 주체로 할당 요청을 제한하세요.

이 설정은 플래그 할당에 대한 액세스를 제어합니다. 백엔드는 애플리케이션 API 및 데이터에 대한 액세스를 확인해야 할 책임이 있습니다.

<div class="alert alert-info">주체 권한 부여는 요청 시 사용할 수 있습니다. 액세스 권한을 요청하려면 Datadog 담당자에게 문의하세요.</div>

## 작동 방식 {#how-it-works}

백엔드는 인증된 주체 및 환경에 대해 서명된 JSON 웹 토큰(JWT)을 발급합니다. SDK는 이 토큰을 할당 요청에 포함합니다. Datadog은 토큰의 유효성을 검사하고 SDK에 새 플래그 할당을 반환하기 전에 주체와 환경이 요청과 일치하는지 확인합니다.

SDK는 기존 Datadog 클라이언트 토큰과 함께 JWT를 전송합니다. 클라이언트 토큰은 Datadog 조직을 식별하며, JWT는 요청된 주체 및 환경에 대한 할당 다운로드를 승인합니다.

## 요구 사항 {#requirements}

- WIF(Workload Identity Federation)에서 주체 권한 부여 및 사용자 지정 OIDC 공급자에 대한 액세스.
- WIF에 사용자 지정 OIDC 공급자를 등록하기 위한 **Workload Identity Federation Write** 권한과 환경을 구성하기 위한 **Feature Flag Environment Write** 권한. [권한 및 Access Control][7]을 참조하세요.
- 서명된 JWT를 발급하고 JWKS 엔드포인트에 공개 서명 키를 게시하는 백엔드.

### 지원되는 클라이언트 {#supported-clients}

| SDK | 최소 버전 |
|-----|-----------------|
| [Android][12] (`dd-sdk-android-flags`) | `3.17.0` |
| [브라우저][4] (`@datadog/openfeature-browser`) | `2.4.0` |
| [iOS][11] (`DatadogFlags`) | `3.23.0` |

설치 지침은 [클라이언트 SDK][1]를 참조하세요.

## 주체 권한 부여 설정 {#set-up-subject-authorization}

다음 순서로 주체 권한 부여를 설정하세요:

1. [서명 키를 준비하고 JWKS를 게시합니다](#prepare-signing-keys-and-publish-a-jwks). 호환되는 서명 키를 생성하거나 선택하고 HTTPS 엔드포인트에 공개 키를 게시하세요.
2. [OIDC 공급자를 등록합니다](#register-an-oidc-provider). Datadog에 발급자와 JWKS URL을 등록하고 키가 전파될 때까지 기다리세요.
3. [주체 토큰을 발급합니다](#issue-subject-tokens). 인증된 주체와 대상 환경에 대해 JWT를 발급하도록 백엔드를 업데이트합니다.
4. [클라이언트를 구성합니다](#configure-the-client). 애플리케이션을 업데이트하여 JWT를 획득하고 SDK의 평가 컨텍스트를 통해 제공합니다.
5. [API를 통해 권한 부여를 활성화합니다](#enable-authorization-through-the-api). 공급자를 환경과 연결하고 동일한 업데이트에서 권한 부여를 활성화합니다.
6. [권한 부여를 확인합니다](#verify-authorization). 유효한 요청은 성공하고 토큰이 누락되었거나 유효하지 않은 요청은 거부되는지 확인합니다.

### 서명 키 준비 및 JWKS 게시 {#prepare-signing-keys-and-publish-a-jwks}

서명 키 쌍을 생성하거나 다음 요구 사항을 충족하는 기존 쌍을 선택합니다. 개인 키는 백엔드에 보관합니다.

공개 서명 키를 JSON Web Key Set(JWKS) 엔드포인트에 게시하고, 호환되는 서명 키는 최대 3개까지만 사용합니다. 각 서명 키는 지수 65537을 사용하는 RSA-2048 알고리즘을 사용해야 하며, `kid` 값은 고유하고 길이가 1~128바이트여야 합니다. `use` 값이 존재하면 `sig`이어야 하며, `key_ops` 값이 존재하면 `["verify"]`이어야 합니다.

모든 서명 키의 `alg` 값을 `PS256` 또는 `RS256` 중 하나로 설정합니다. 공급자의 JWKS에 있는 모든 호환 가능한 서명 키는 동일한 알고리즘을 선언해야 합니다. `PS256` 및 `RS256` 서명 키를 모두 포함하는 JWKS는 거부됩니다. RSA가 아닌 키와 `alg` 값이 누락되었거나 지원되지 않는 키는 사용되지 않습니다.

JWKS URL은 URL 자격 증명, 쿼리 문자열 또는 프래그먼트 없이 포트 443에서 공용 DNS 호스트 이름과 HTTPS를 사용해야 합니다. 엔드포인트는 리디렉션 없이 키를 직접 반환해야 합니다.

### OIDC 공급자 등록 {#register-an-oidc-provider}

Feature Flags 환경과 동일한 Datadog 조직 및 사이트에 전용 사용자 지정 OIDC 공급자를 등록합니다. 공급자 이름과 발급자 URL은 조직 내에서 고유해야 합니다.

UI에서 공급자를 등록하려면:

1. [**Organization Settings > Workload Identity Federation**][2]으로 이동하여 **OIDC Providers** 탭을 클릭합니다.
2. {{< ui >}}Add Provider{{< /ui >}}을(를) 클릭하고 다음 설정을 입력합니다:

   - **Name:** 공급자를 설명하는 이름입니다(예: `Feature Flags Subject Authorization - Staging`).
   - **Issuer URL:** 백엔드가 JWT의 `iss` 클레임에 포함하는 정확한 발급자 식별자입니다(예: `https://auth.example.com`).
   - **Key discovery:** **Direct JWKS URL** (`direct_jwks`)을 선택합니다.
   - **JWKS URL:** 공개 서명 키를 제공하는 HTTPS 엔드포인트입니다(예: `https://auth.example.com/.well-known/jwks.json`).
   - **Org routing:** **Org UUID in the token audience**를 선택합니다.
   - **Audiences:** 단일 값인 `datadog/<ORG_UUID>`입니다. **Organization Settings > Workload Identity Federation**에서 조직 UUID를 찾습니다.
   - **Identity claim:** 기본 `sub` 클레임을 사용합니다. 사용자 지정 ID 클레임 매핑은 지원되지 않습니다.
   - **Required claims:** 클레임 일치자를 정확히 하나 추가합니다.
     - **Claim name:** `feature_flags`
     - **Match:** **Exact**
     - **Value:** `true`

3. {{< ui >}}Create Provider{{< /ui >}}를 클릭합니다.

API를 통해 공급자를 등록하려면 동일한 설정으로 [사용자 지정 OIDC 공급자 생성 API][9]를 사용합니다.

발급자 URL은 공용 DNS 호스트 이름과 포트 443의 HTTPS를 사용해야 하며, URL 자격 증명, 쿼리 문자열 또는 프래그먼트를 포함해서는 안 됩니다.

조직 전용 발급자를 사용합니다. 조직을 식별하기 위해 추가 클레임이 필요한 공유 발급자는 지원되지 않습니다.

공급자를 만든 후 해당 UUID를 검색하여 저장합니다:

- **UI에서 생성됨:** [공급자 목록 API][10]를 사용하고, 발급자 URL과 일치하는 공급자를 찾은 다음 `id`를 복사합니다. 이 요청에는 **Workload Identity Federation Read** 권한이 필요합니다.
- **API를 통해 생성됨:** [공급자 생성 응답][9]에서 `data.id`를 복사합니다.

이 흐름은 공급자 등록을 직접 사용하며, WIF ID 매핑, 수집 매핑 또는 토큰 교환이 필요하지 않습니다.

공급자를 등록한 후, 주체 권한 부여를 활성화하기 전에 서명 키가 전파될 때까지 최소 15분을 기다립니다.

공급자 설정은 편집할 수 없습니다. 권한 부여가 활성화된 환경에서 사용하는 공급자를 삭제하면 할당 요청이 `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`를 반환할 수 있습니다. 공급자를 교체하려면:

1. 영향을 받는 환경에서 권한 부여를 비활성화합니다.
2. 공급자를 삭제합니다.
3. 대체 공급자를 등록하고 키가 전파될 때까지 최소 15분을 기다립니다.
4. 백엔드의 토큰 발급을 업데이트하고 실행 중인 애플리케이션에서 주체 토큰을 새로 고칩니다.
5. 새 공급자 UUID로 권한 부여를 활성화합니다.

### 주체 토큰 발급 {#issue-subject-tokens}

[List environments API][3]를 사용하여 Feature Flags 환경의 UUID를 검색합니다. 이 UUID를 토큰의 `environment_id` 클레임에 사용합니다.

주체를 인증한 후 `PS256` 또는 `RS256` 서명을 사용하여 백엔드에서 JWT를 발급합니다. JWT 헤더는 다음 필드만 허용합니다:

- `alg`: `PS256` 또는 `RS256`로 설정하며, 공급자의 서명 키에 선언된 `alg` 값과 일치해야 합니다.
- `kid`: 서명 키의 식별자이며, 1~128바이트 사이여야 합니다.
- `typ`: 선택 사항. 포함하는 경우 `JWT`로 설정합니다.

추가 헤더 필드는 거부됩니다.

완전히 인코딩된 토큰은 8,192바이트 이하여야 합니다.

예를 들어, 디코딩된 JWT 페이로드에는 다음이 포함됩니다:

```json
{
  "iss": "https://auth.example.com",
  "aud": "datadog/<ORG_UUID>",
  "sub": "user-123",
  "environment_id": "<ENVIRONMENT_ID>",
  "feature_flags": true,
  "iat": 1800000000,
  "exp": 1800003600
}
```

예시 값을 다음과 같이 바꿉니다.

- `iss`은 등록된 발급자 URL과 정확히 일치해야 합니다.
- `aud` 공급자의 대상과 일치해야 합니다.
- `sub` SDK의 `targetingKey`와 정확히 일치해야 하며 비어 있어서는 안 됩니다.
- `environment_id` List environments API에서 반환하는 소문자 하이픈 형식의 환경 UUID여야 하며, 이름이나 SDK의 환경 설정이 아니어야 합니다.
- `feature_flags` Boolean `true`이어야 합니다.
- `iat` 및 `exp`는 초 단위의 필수 정수 UNIX 타임스탬프입니다. `iat`을 발행 시간으로, `exp`을 이후의 만료 시간으로 설정합니다. 존재하는 경우 `nbf`은 `exp`보다 이전의 정수여야 합니다. 토큰은 만료되지 않아야 하며 `iat`와 `nbf`는 미래의 시간이어서는 안 됩니다. Datadog은 이러한 확인에 30초의 클록 허용 오차를 적용합니다.

기존 세션이나 부트스트랩 흐름을 통해 인증된 애플리케이션에 서명된 토큰을 반환합니다. 서명 개인 키는 백엔드에 보관합니다. JWT는 암호화되지 않고 서명됩니다. 비밀 정보와 불필요한 개인 정보는 생략합니다.

### 클라이언트 구성 {#configure-the-client}

애플리케이션을 업데이트하여 백엔드에서 주체 토큰을 획득하고 이를 예약된 `dd_assignment_token` 평가 컨텍스트 속성에 포함합니다. 만료되기 전에 전체 컨텍스트 업데이트를 통해 교체합니다. SDK 설정, 토큰 갱신 및 주체 변경에 대해서는 [지원되는 클라이언트](#supported-clients)에 링크된 가이드를 참조하세요.

### API를 통한 권한 부여 활성화 {#enable-authorization-through-the-api}

환경에서 권한 부여를 활성화하기 전에 토큰 인식 애플리케이션을 배포합니다. 권한 부여가 활성화되면 유효한 토큰이 없는 요청은 거부되며, 여기에는 토큰을 제공하지 않는 이전 애플리케이션의 요청도 포함됩니다.

[Update environment API][5]를 사용하여 등록된 OIDC 공급자 하나를 환경과 연결하고 동일한 업데이트에서 주체 권한 부여를 활성화합니다. 다음 속성을 설정합니다.

- `subject_authorization_state`: `enabled` 또는 `disabled`. 환경의 기본값은 `disabled`입니다.
- `subject_authorization_oidc_provider_id`: 등록된 사용자 지정 OIDC 공급자의 UUID. [공급자 생성 응답][9] 또는 [공급자 목록 API][10]에서 가져옵니다. 권한 부여가 활성화된 경우 필수입니다.

1. 환경 UUID를 사용하여 [환경 가져오기 API][6]로 현재 환경 설정을 가져옵니다.

2. [환경 업데이트 API][5]로 동일한 환경을 업데이트합니다. 현재 `name`, `queries`, `is_production` 및 `require_feature_flag_approval` 값을 요청 본문에 복사하고 `<OIDC_PROVIDER_ID>` 값을 공급자 UUID로 바꿉니다. 다음은 이름이 `Production`인 프로덕션 환경에서 권한 부여를 활성화하는 예입니다.

   ```json
   {
     "data": {
       "type": "environments",
       "attributes": {
         "name": "Production",
         "queries": ["production"],
         "is_production": true,
         "require_feature_flag_approval": false,
         "subject_authorization_state": "enabled",
         "subject_authorization_oidc_provider_id": "<OIDC_PROVIDER_ID>"
       }
     }
   }
   ```

   업데이트에는 `name` 및 `queries` 값이 필요합니다. 현재 `is_production` 및 `require_feature_flag_approval` 값을 유지하려면 요청에 포함해야 하며, 둘 중 하나라도 생략하면 해당 값이 `false`로 재설정됩니다.

각 Datadog 사이트에 대해 공급자 및 환경 정책을 별도로 구성합니다. 해당 사이트의 조직 및 환경 UUID를 토큰의 `aud` 및 `environment_id` 클레임에 사용합니다.

권한 부여를 비활성화하려면 `subject_authorization_state` 값을 `disabled`로 설정하여 읽기 및 업데이트 프로세스를 반복합니다. 비활성화해도 공급자 연결은 유지됩니다. 연결도 지우려면 해당 업데이트에서 `subject_authorization_oidc_provider_id` 값을 `null`로 설정합니다.

### 권한 부여 확인 {#verify-authorization}

권한 부여를 활성화한 후 구성된 SDK로 새 할당 요청을 보내고 각 경우에 대한 응답을 확인합니다.

| 제공된 토큰 | 예상 할당 응답 |
|----------------|------------------------------|
| 요청된 주체 및 환경에 대한 유효한 토큰 | 할당 요청이 성공합니다. |
| 토큰 없음 | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |
| 다른 주체에 대해 발급된 토큰 | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |

거부 여부를 확인하면 권한 부여가 적용되고 있음을 확인할 수 있습니다. 이전에 다운로드한 할당에서 가져올 수 있는 평가된 플래그 값 대신 할당 요청의 네트워크 응답을 확인합니다. 환경 정책을 저장한다고 해서 서명 키가 전파되었는지 확인되지는 않습니다.

할당 요청에서 `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` 값이 반환되면(주체 토큰이 없는 요청 포함), Datadog은 공급자에 사용할 수 있는 서명 키에 액세스할 수 없습니다. 공급자 설정과 JWKS를 확인하고 키가 전파될 시간을 둡니다.

권한 부여 오류에 대해서는 [할당 다운로드 문제 해결](#troubleshoot-assignment-downloads)을 참조하세요.

## 서명 키 교체 {#rotate-signing-keys}

JWKS에는 이전, 현재, 다음 서명 키와 같이 호환되는 서명 키가 최대 3개까지 포함될 수 있습니다. Datadog은 게시된 모든 키를 사용하여 토큰을 검증합니다.

1. 기존 키를 유지하면서 새 공개 키를 JWKS에 추가합니다. 새 `kid` 값을 사용하고 기존 키와 동일한 `alg` 값을 사용합니다.
2. 키 변경 사항이 전파될 때까지 최소 15분간 기다립니다.
3. 새 키로 서명된 토큰으로 할당 다운로드를 확인한 다음, 해당 키로 교체 토큰 발급을 시작합니다.
4. 해당 키로 서명된 토큰이 만료될 때까지 이전 공개 키를 계속 게시해 둡니다. 더 이상 필요하지 않은 키는 제거합니다.

교체 중에 JWKS 업데이트가 잘못되면 이전에 게시된 키가 계속 사용될 수 있습니다. 게시되지 않은 새 키로 서명된 토큰에 대해서는 `401 ASSIGNMENT_AUTHORIZATION_FAILED` 값이 반환됩니다. JWKS를 수정하고 전파될 시간을 준 다음, 새 키로 할당 다운로드를 확인합니다.

키를 제거한다고 해서 해당 키로 서명된 토큰이 모든 곳에서 즉시 무효화되는 것은 아닙니다. Datadog이 JWKS를 새로 고칠 수 없는 경우, 이전에 게시된 키를 계속 사용할 수 있습니다. 유출된 키를 해지하는 데 도움이 필요하면 Datadog 담당자에게 문의하세요.

서명 알고리즘을 변경하려면 모든 서명 키를 교체해야 하며 할당 다운로드가 중단될 수 있습니다.

## 할당 다운로드 문제 해결 {#troubleshoot-assignment-downloads}

- **`401 ASSIGNMENT_AUTHORIZATION_FAILED`:** 토큰이 없거나 유효하지 않습니다. 서명, `alg`, `kid`, 발급자, 대상, 주체, 환경 UUID, `feature_flags` 부울 및 타임스탬프를 확인합니다. 토큰의 `alg` 값은 공급자의 서명 키와 일치해야 합니다.
- **`503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`:** 검증 구성을 사용할 수 없습니다. 선택한 공급자와 지원되는 설정을 확인합니다. 각 서명 키는 `alg` 값을 `PS256` 또는 `RS256`로 선언해야 하며, 모든 호환 가능한 키는 동일한 알고리즘을 사용해야 합니다. 키가 전파될 시간을 두고, 오류가 지속되면 Datadog 담당자에게 문의합니다.
- **환경 API 오류:** 환경 API는 공급자 등록을 확인하며, 주체 권한 부여와의 호환성은 확인하지 않습니다. 알 수 없거나 형식이 잘못된 공급자 ID에 대해서는 `400` 값이 반환됩니다. 공급자 레지스트리를 사용할 수 없으면 `503` 값이 반환됩니다. 지원되지 않는 공급자 설정으로 인해 할당 요청에서 `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`이 반환될 수 있습니다. `409`의 경우 응답 세부 정보를 확인합니다. 권한 부여 정책 충돌이 발생하면 다시 로드하고 재시도하거나, 중복된 환경 이름 또는 쿼리 문제를 해결합니다.

### 권한 부여 실패 및 복구 {#authorization-failures-and-recovery}

권한 부여는 새 다운로드를 제어하며, 토큰 만료만으로는 이전에 다운로드한 할당이 삭제되지 않습니다. `401 ASSIGNMENT_AUTHORIZATION_FAILED` 응답 또는 토큰이 포함된 요청의 다른 다운로드 실패 후, 지원되는 SDK는 캐시된 할당을 다음과 같이 처리합니다.

| 사용 가능한 할당 | SDK 동작 |
|-----------------------|--------------|
| 동일한 타겟팅 키에 대해 캐시된 적격 할당 | 해당 할당을 계속 제공하고 갱신되지 않은 상태로 전환됩니다. |
| 다른 타겟팅 키에 대한 할당 또는 캐시된 적격 할당 없음 | 애플리케이션에서 제공한 기본값을 반환하고 오류 상태로 진입합니다. |

복구하려면 요청된 주체 및 환경에 대한 유효한 토큰을 획득하고 전체 평가 컨텍스트 업데이트를 통해 제공해야 합니다. 성공적인 다운로드는 SDK 클라이언트나 공급자를 다시 생성하지 않고 정상적인 평가를 복원합니다.

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/client/
[2]: https://app.datadoghq.com/organization-settings/workload-identity-federation
[3]: /ko/api/latest/feature-flags/#list-environments
[4]: /ko/feature_flags/client/javascript/#authorize-assignment-downloads
[5]: /ko/api/latest/feature-flags/update-an-environment/
[6]: /ko/api/latest/feature-flags/get-an-environment/
[7]: /ko/feature_flags/concepts/permissions/
[9]: /ko/api/latest/cloud-authentication/create-a-custom-oidc-provider/
[10]: /ko/api/latest/cloud-authentication/list-all-custom-oidc-providers/
[11]: /ko/feature_flags/client/ios/#authorize-assignment-downloads
[12]: /ko/feature_flags/client/android/#authorize-assignment-downloads