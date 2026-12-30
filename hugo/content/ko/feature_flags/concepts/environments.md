---
description: Datadog Feature Flags 환경이 배포 단계 전반에 걸쳐 플래그 구성을 격리하는 방법을 알아보세요.
further_reading:
- link: /getting_started/feature_flags/
  tag: 설명서
  text: Feature Flags 시작
- link: /feature_flags/concepts/variants_and_flag_types
  tag: 설명서
  text: 변형 및 플래그 유형
- link: /feature_flags/concepts/targeting_rules
  tag: 설명서
  text: 타겟팅 규칙 및 필터
- link: /feature_flags/concepts/permissions/#environment-permissions
  tag: 설명서
  text: 환경 권한
title: 환경
---
## 개요 {#overview}

환경은 Development, Staging, Production과 같이 소프트웨어 제공 수명 주기 내의 다양한 배포 단계나 모드를 나타냅니다. 플래그 구성은 환경별로 격리됩니다. 플래그는 다른 환경에 영향을 주지 않고 한 환경에서 활성화하거나 비활성화하고, 설정을 재정의하거나 타겟팅 규칙을 지정할 수 있습니다.

## 환경 관리 {#manage-environments}

**Feature Flags > Settings > Environments**에서 환경을 관리합니다.

{{< img src="feature_flags/concepts/environments-list-2.png" alt="Feature Flags 설정의 환경 목록" style="width:100%;" >}}

### 환경 추가 {#add-an-environment}

1. [**Feature Flags > Settings > Environments**][1]로 이동합니다.
2. **Create Environment**를 클릭합니다.
3. 환경 이름, 쿼리 및 운영 환경 여부를 구성합니다.

### 환경 편집 {#edit-an-environment}

1. [**Feature Flags > Settings > Environments**][1]로 이동합니다.
2. 편집하려는 환경을 클릭합니다.
3. 환경 설정을 업데이트하고 저장합니다.

### 환경 삭제 {#delete-an-environment}

1. [**Feature Flags > Settings > Environments**][1]로 이동합니다.
2. 삭제하려는 환경 위로 마우스를 가져간 다음 휴지통 아이콘을 클릭합니다.

환경을 삭제하면 해당 [환경 권한][2]도 삭제됩니다.

## 환경 권한 {#environment-permissions}

[환경 권한][2]을 사용해 환경 내에서 플래그를 변경하거나 환경 자체를 편집 또는 삭제할 수 있는 사람을 제어하세요. 환경에 환경 권한이 설정되어 있다면 해당 환경을 편집하거나 삭제하려면 환경에 대한 Editor 권한이 필요합니다.

## 기본 환경 {#default-environments}

기본적으로 Datadog은 조직을 위해 세 가지 환경을 생성합니다.

- **Development**
- **Staging**
- **Production**

팀의 코드 배포 방식에 맞게 이러한 환경을 수정하거나 새 환경을 추가할 수 있습니다.

## 운영 환경 {#production-environments}

환경을 **운영**으로 표시하여 해당 환경의 변경 사항이 고객에게 영향을 줄 수 있음을 나타냅니다. 운영 환경은 필수 변경 승인과 같은 추가적인 거버넌스 제어를 지원합니다.

## 환경 쿼리 {#environment-queries}

각 환경은 **이름**과 **쿼리** 세트로 구성됩니다. 쿼리는 애플리케이션이 런타임에 전송하는 `env` 또는 `DD_ENV` 문자열입니다.

환경당 여러 쿼리를 사용하면 RUM, APM 또는 StatsD에 전달하는 환경과 `env` 값을 일관되게 유지할 수 있습니다. 예를 들어, 텔레메트리에서 `staging-eu` 및 `staging-us`을 별도의 `env` 값으로 가질 수 있지만, Feature Flags에서는 둘 다 단일 **Staging** 환경에 매핑할 수 있습니다. 이렇게 하면 모든 Staging 환경에서 플래그를 활성화하려 할 때 여러 Staging 환경에 걸쳐 플래그 구성을 복제할 필요가 없습니다.

## SDK에서 환경 연결 {#connect-environments-in-the-sdk}

사용하는 `env` 값은 `staging-us` 또는 `production`와 같이 원하는 Feature Flags 환경에 대해 구성된 쿼리와 일치해야 합니다. RUM, APM 또는 트레이싱에 대해 이미 `env` 또는 `DD_ENV`을 설정했다면, Feature Flags에도 *동일한 값*을 사용하세요.

### 클라이언트 측 애플리케이션 {#client-side-applications}

Datadog OpenFeature 공급자를 초기화할 때 `env`을 설정하세요(RUM과 동일한 값).

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: 'datadoghq.com',
  env: 'staging-us', // Must match an environment query in Feature Flags
  service: '<SERVICE_NAME>',
  version: '1.0.0',
});

await OpenFeature.setProviderAndWait(provider);
```

### 서버 측 애플리케이션 {#server-side-applications}

애플리케이션 코드가 아닌 배포 환경(셸, 컨테이너 또는 오케스트레이터)에 `DD_ENV`을 설정하세요.

{{< code-block lang="bash" >}}
export DD_ENV=staging-us  # Must match an environment query in Feature Flags
export DD_API_KEY='<DATADOG_API_KEY>'
# Required only for PHP
# export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
{{< /code-block >}}

이 설정은 모든 서버 SDK에 적용됩니다. PHP는 명시적인 소스 선택도 필요합니다. 조직에서 `datadoghq.com` 이외의 사이트를 사용하는 경우 `DD_SITE`를 설정하세요. 언어별 설정은 [Server-Side Feature Flags](/feature_flags/server/)를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/settings/environments
[2]: /ko/feature_flags/concepts/permissions/#environment-permissions