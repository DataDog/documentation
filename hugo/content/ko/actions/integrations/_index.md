---
description: 타사 서비스와 연동되는 작업에 대한 통합별 설정, 액세스 제어 및 동작입니다.
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: 설명서
  text: 연결
- link: /actions/actions_catalog/
  tag: 설명서
  text: Action Catalog
- link: /actions/private_actions/
  tag: 설명서
  text: Private Actions
title: 통합 작업
---
## 개요 {#overview}

Workflow Automation 및 App Builder의 많은 작업은 Slack에 메시지를 게시하는 것과 같이 타사 서비스를 대상으로 실행됩니다. 각 통합은 인증 및 액세스를 다르게 처리합니다.

## 인증 및 권한 부여 {#authentication-and-authorization}

모든 통합 작업은 다음 두 가지에 따라 달라집니다.

인증
: 작업이 서비스에 로그인하는 데 사용하는 자격 증명입니다. 자격 증명은 통합 타일, [연결][1] 또는 통합 타일의 자격 증명과 연결의 액세스 제어를 쌍으로 연결하는 [통합 연결][2]에서 제공됩니다.

승인
: 어떤 Datadog 사용자가 어떤 대상을 상대로 어떤 작업을 실행할 수 있는지입니다. 작업이 통합 타일 자격 증명을 사용하는 경우, Workflows 또는 App Builder에서 해당 통합의 작업을 사용할 수 있는 사람은 누구나 해당 작업을 실행할 수 있습니다. 일부 통합은 특정 비공개 Slack 채널로 작업을 제한하는 등 더 세밀한 제어를 위해 [Execution Policies][3]도 지원합니다.

## 사용 가능한 통합 {#available-integrations}

| 통합 | 인증 | 액세스 제어 |
|---|---|---|
| [Slack][4] | Slack 통합 타일 | 비공개 채널에 대한 Slack 실행 정책 |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/actions/connections/
[2]: /ko/actions/connections/integration/
[3]: /ko/actions/execution_policies/
[4]: /ko/actions/integrations/slack/