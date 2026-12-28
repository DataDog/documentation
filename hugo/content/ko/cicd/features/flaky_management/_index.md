---
aliases:
- /ko/tests/flaky_management/
description: 불안정한 테스트를 추적, 분류 및 관리하세요.
further_reading:
- link: /continuous_integration/tests/
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: /tests/flaky_tests/
  tag: 설명서
  text: 불안정한 테스트 작업에 대해 알아보기
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: 학습 센터
  text: Test Optimization 시작하기
- link: https://www.datadoghq.com/knowledge-center/flaky-tests/
  tag: 지식 센터
  text: 불안정한 테스트 개요
title: 불안정한 테스트 관리
---
## 개요 {#overview}

[Flaky Management][1] 페이지는 조직 전체의 불안정한 테스트를 추적, 분류 및 수정할 수 있는 중앙 집중식 보기를 제공합니다. 파이프라인 실패 횟수, 낭비된 CI 시간, 실패율과 같은 주요 영향 메트릭과 함께 모든 테스트의 상태를 볼 수 있습니다.

이 UI에서 불안정한 테스트에 대한 조치를 취하여 영향을 완화할 수 있습니다. 문제가 있는 테스트를 격리하거나 비활성화하여 알려진 불안정한 테스트가 빌드를 중단하지 않도록 하고, 수정 작업을 추적하기 위한 작업 항목과 Jira 이슈를 생성하세요.

각 불안정한 테스트에는 저장소 ID와 테스트의 정규화된 전체 이름의 해시에서 파생된 안정적인 고유 식별자가 있습니다. Test Optimization Explorer에서 이는 `@test.fingerprint_fqn` 패싯입니다. [Flaky Tests Management API][18]에서는 테스트의 `id`이며, `fingerprint_fqn` 키를 사용하여 Search flaky tests 엔드포인트를 필터링할 수 있습니다. 이 식별자를 사용하여 API를 통해 특정 테스트를 조회하거나 업데이트하세요.

{{< img src="tests/flaky_management-2.png" alt="Flaky Tests Management UI 개요" style="width:100%;" >}}

## 불안정한 테스트의 상태 변경 {#change-a-flaky-tests-state}

상태 드롭다운을 사용하여 CI 파이프라인에서 불안정한 테스트가 처리되는 방식을 변경하세요. 이는 추적 가능성과 제어 기능을 유지하면서 CI 노이즈를 줄이는 데 도움이 될 수 있습니다. 사용 가능한 상태는 다음과 같습니다.

| 상태     | 설명 |
| ----------- | ----------- |
| {{< ui >}}Active{{< /ui >}} | 테스트가 불안정한 것으로 알려져 있으며 CI에서 실행 중입니다. |
| {{< ui >}}Quarantined{{< /ui >}} | 테스트를 백그라운드에서 계속 실행하지만, 실패가 CI 상태에 영향을 주거나 파이프라인을 중단시키지 않습니다. 이는 병합을 차단하지 않고 불안정한 테스트를 격리하는 데 유용합니다. Datadog은 테스트가 격리되면 테스트 실행 이벤트에 `@test.test_management.is_quarantined:true` 태그를 지정합니다. |
| {{< ui >}}Disabled{{< /ui >}} | CI에서 테스트를 완전히 건너뜁니다. 테스트가 더 이상 관련이 없거나 파이프라인에서 일시적으로 제거해야 할 때 이를 사용하세요. Datadog은 테스트가 비활성화되면 테스트 실행 이벤트에 `@test.test_management.is_test_disabled:true` 태그를 지정합니다. 비활성화된 테스트는 {{< ui >}}Fixed{{< /ui >}}으로의 자동 이동에서 제외됩니다. |
| {{< ui >}}Fixed{{< /ui >}} | 테스트가 일관되게 통과했으며 더 이상 불안정하지 않습니다. 지원되는 경우, [수정 흐름](#confirm-fixes-for-flaky-tests)을 사용하여 수정 사항을 확인하고 기본 브랜치에 병합된 후 이 상태를 자동으로 적용하세요. |

<div class="alert alert-info">상태 작업에는 각 프로그래밍 언어의 계측 라이브러리에 대한 최소 버전 요구 사항이 있습니다. 자세한 내용은 <a href="#compatibility">호환성</a>을 참조하세요.</div>

## 코드 주석으로 자동화 제어 {#control-automation-with-code-annotations}

코드 주석을 사용하여 Datadog 격리 및 비활성화로부터 개별 테스트를 보호하거나 자동 재시도에서 제외하세요. 명시적 프레임워크 재시도는 계속 사용할 수 있습니다.

지원되는 언어, 예시 및 버전 요구 사항은 [코드 주석으로 테스트 자동화 제어][23]를 참조하세요.

## 불안정한 테스트 수명 주기를 자동화하도록 정책 구성 {#configure-policies-to-automate-the-flaky-test-lifecycle}

각 저장소에서 불안정한 테스트를 처리하는 방식을 관리하도록 자동화된 Flaky Test Policies를 구성하세요. 예를 들어, 기본 브랜치에서 불안정하게 작동하는 테스트는 자동으로 격리될 수 있으며, 30일이 지나도 수정되지 않으면 나중에 비활성화될 수 있습니다.

1. Flaky Management 페이지 오른쪽 상단에 있는 {{< ui >}}Policy Settings{{< /ui >}} 버튼을 클릭하세요. [{{< ui >}}CI/CD Optimization{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Repositories{{< /ui >}}][13]을 열고 {{< ui >}}Flaky Test Policies{{< /ui >}} 행을 클릭하여 조직의 기본 정책을 구성하거나 저장소별로 재정의할 수도 있습니다.
2. 구성하려는 저장소를 검색하여 선택하세요. 이것은 {{< ui >}}Flaky Test Policies{{< /ui >}} 측면 패널을 엽니다.
    {{< img src="tests/flaky-policies-4.png" alt="정책을 구성하기 위해 Edit Policies 플라이아웃이 열린 Flaky Test Policies 페이지입니다." style="width:100%;" >}}

3. 토글을 사용하여 특정 자동화 작업을 활성화하고, 자동화 규칙을 사용하여 테스트가 격리, 비활성화 또는 재시도되는 방식을 추가로 사용자 지정하세요.
   <table>
     <thead>
       <tr>
         <th>작업</th>
         <th>설명</th>
       </tr>
     </thead>
     <tbody>
       <tr>
         <td>{{< ui >}}Quarantine{{< /ui >}}</td>
         <td>
           <p>토글을 켜서 이 저장소의 불안정한 테스트를 격리할 수 있도록 허용합니다.</p>
           <p>다음 기준에 따라 자동화 규칙을 사용자 지정합니다.</p>
           <ul>
             <li>{{< ui >}}Time{{< /ui >}}: 테스트의 상태가 다음과 같으면 격리합니다. <code>Active</code> 지정된 일수 동안. 이 규칙은 매일 12:15 UTC에 트리거됩니다.</li>
             <li>{{< ui >}}Branch{{< /ui >}}: 다음 조건을 충족하는 <code>Active</code> 테스트가 하나 이상의 지정된 브랜치에서 불안정하게 작동하면 격리합니다.</li>
             <li>{{< ui >}}Failure rate{{< /ui >}}: 다음 조건을 충족하는 <code>Active</code> 테스트의 지난 7일간 실패율이 지정된 임계값 이상이면 격리합니다. 이 규칙은 15분마다 트리거됩니다.</li>
           </ul>
         </td>
       </tr>
       <tr>
         <td>{{< ui >}}Disable{{< /ui >}}</td>
         <td>
           <p>토글을 켜서 이 저장소의 불안정한 테스트를 비활성화할 수 있도록 허용합니다. 격리 후 또는 특정 브랜치를 불안정성으로부터 보호하기 위해 이 작업을 수행할 수 있습니다.</p>
           <p>다음 기준에 따라 자동화 규칙을 사용자 지정합니다.</p>
           <ul>
             <li>{{< ui >}}State and time{{< /ui >}}: 지정된 일수 동안 지정된 상태인 경우 테스트를 비활성화합니다. 이 규칙은 매일 12:30 UTC에 트리거됩니다.</li>
             <li>{{< ui >}}Branch{{< /ui >}}: 다음 조건을 충족하는 <code>Active</code> 또는 <code>Quarantined</code> 테스트가 하나 이상의 지정된 브랜치에서 불안정하게 작동하면 비활성화합니다.</li>
             <li>{{< ui >}}Failure rate{{< /ui >}}: 다음 조건을 충족하는 <code>Active</code> 또는 <code>Quarantined</code> 테스트의 지난 7일간 실패율이 지정된 임계값 이상이면 비활성화합니다. 이 규칙은 15분마다 트리거됩니다.</li>
           </ul>
         </td>
       </tr>
       <tr>
         <td>{{< ui >}}Attempt&nbsp;to&nbsp;Fix{{< /ui >}}</td>
         <td>불안정한 테스트를 수정하려고 할 때, 수정 사항이 포함된 커밋에서 지정된 횟수만큼 테스트를 자동으로 재시도합니다.</td>
       </tr>
       <tr>
         <td>{{< ui >}}Fixed{{< /ui >}}</td>
         <td>
           <p>불안정한 테스트가 30일 동안 더 이상 불안정하게 작동하지 않으면 자동으로 Fixed 상태로 이동합니다. 이 자동화는 기본 동작이며 사용자 지정할 수 없습니다.</p>
           <p>{{< ui >}}Disabled{{< /ui >}} 상태의 테스트는 이 자동화에서 제외되며 자동으로 {{< ui >}}Fixed{{< /ui >}} 상태로 이동하지 않습니다. 비활성화된 테스트는 CI에서 건너뛰기 때문에 Datadog은 해당 테스트가 여전히 불안정한지 여부에 대한 신호를 받지 못합니다. 비활성화된 테스트를 다시 자동화 대상에 포함하려면 상태를 {{< ui >}}Active{{< /ui >}} 또는 {{< ui >}}Quarantined{{< /ui >}} 상태로 변경하세요.</p>
           <p>Datadog은 불안정한 테스트를 자동으로 {{< ui >}}Fixed{{< /ui >}} 상태로 이동하기 전에 테스트가 수정된 것이 아니라 고장 났을 가능성이 있는지 확인합니다. 고장 난 테스트는 최근 실행이 모두 실패하여 지난 7일 동안 실패율이 100%인 불안정한 테스트입니다. Datadog은 이러한 테스트를 자동으로 수정된 것으로 표시하지 않으므로, 여전히 실패하는 격리된 테스트가 CI를 다시 중단시키는 것을 방지할 수 있습니다.</p>
           <p>{{< ui >}}Broken test{{< /ui >}} 패싯을 사용하여 Flaky Tests Management 탐색기에서 이러한 테스트를 식별하세요. 필터링 기준: <code>broken_test:true</code> 지난 7일 동안 실패율이 100%인 테스트를 표시합니다.</p>
         </td>
       </tr>
     </tbody>
   </table>

## 불안정한 테스트의 변화 추적 {#track-evolution-of-flaky-tests}

`test_optimization.test_management.flaky_tests` 기본 제공 메트릭을 사용하여 불안정한 테스트 수의 변화를 추적하세요. 이 메트릭에는 아래 태그가 포함되어 있어 테스트 수를 더 자세히 조사할 수 있습니다.

- `repository_id`
- `test_service`
- `branch`
- `flaky_status`
- `test_codeowners`
- `flaky_category`

`branch` 태그는 지난 30일 동안 저장소의 기본 브랜치에서 테스트가 불안정하게 작동한 경우에만 존재합니다. 기능 브랜치에서만 불안정성이 나타난 테스트는 관련이 없을 수 있으므로 이를 제외하는 데 도움이 됩니다. [Repository Settings][2]에서 리포지토리의 기본 브랜치를 구성할 수 있습니다.

## 불안정한 테스트 조사 {#investigate-a-flaky-test}

특정 불안정한 테스트에 대한 자세한 내용을 보려면 각 행 끝에 있는 작업 메뉴에서 다음 옵션을 사용하세요.

- {{< ui >}}View Last Failed Test Run{{< /ui >}}: 테스트의 가장 최근 실패한 실행에 대한 세부 정보가 포함된 측면 패널을 엽니다.
- {{< ui >}}View related test executions{{< /ui >}}: 테스트의 최근 실행이 모두 표시된 [Test Optimization Explorer][3]를 엽니다.

## 불안정한 테스트에 대한 작업 항목 생성 {#create-work-items-for-flaky-tests}

불안정한 테스트의 경우 작업 항목을 생성하고 [Work Management][4]를 사용하여 수정 작업을 추적할 수 있습니다. {{< ui >}}Create Work Item{{< /ui >}} 버튼을 클릭하거나 행 끝에 있는 작업 메뉴를 사용하세요.

## 불안정한 테스트에 대한 수정 사항 확인 {#confirm-fixes-for-flaky-tests}

불안정한 테스트를 수정하면 Test Optimization의 수정 흐름을 통해 테스트를 여러 번 재시도하여 수정 사항을 확인할 수 있습니다. 수정 흐름을 활성화하려면 다음을 수행합니다.

1. 수정 중인 테스트의 경우 Flaky Tests Management UI에서 {{< ui >}}Link commit to Flaky Test fix{{< /ui >}}을 클릭합니다.
1. 표시된 고유한 불안정한 테스트 키를 복사합니다(예: `DD_ABC123`).
1. 수정 사항에 대한 Git 커밋 제목이나 메시지에 테스트 키를 포함하세요(예: `git commit -m "DD_ABC123"`).
1. Datadog이 테스트 키를 감지하면 해당 테스트에 대한 수정 흐름이 자동으로 트리거됩니다. 키가 가장 최근 커밋에 있을 필요는 없습니다. Datadog은 최근 이전 커밋도 확인하므로 여러 커밋을 함께 푸시하거나 CI 공급자가 가장 최근 커밋만 보고할 때도 흐름이 트리거됩니다. 수정 흐름:
    - 수정하려는 테스트를 20회(또는 [Flaky Test Policies 구성](#configure-policies-to-automate-the-flaky-test-lifecycle)에서 지정한 재시도 횟수만큼) 재시도합니다.
      - 테스트 실행 이벤트에서 모든 재시도에 `@test.test_management.is_attempt_to_fix:true` 태그를 지정합니다.
      - 첫 번째 실행 이후의 재시도는 테스트 스팬으로 청구되지 않습니다. 자세한 내용은 [CI/CD 최적화 청구][22]를 참조하세요.
    - `Disabled`으로 표시된 경우에도 테스트를 실행합니다.
    - 모든 재시도가 성공하면 Flaky Tests Management UI에서 해당 수정을 {{< ui >}}in progress{{< /ui >}}로 표시하고, 수정에 사용된 브랜치와 연결한 뒤 해당 브랜치가 병합될 때까지 기다립니다.
      - 테스트 실행 이벤트에서 마지막 테스트 재시도에 `@test.test_management.attempt_to_fix_passed:true` 태그를 지정합니다.
      - 수정 사항이 리포지토리 전체에 전파될 시간을 제공하기 위해 14일간의 [유예 기간](#grace-period-mechanism)을 시작합니다.
    - 재시도 중 하나라도 실패하면 테스트의 현재 상태(`Active`, `Quarantined` 또는 `Disabled`)를 유지합니다.
      - 테스트 실행 이벤트에서 마지막 테스트 재시도에 `@test.test_management.attempt_to_fix_passed:false` 태그를 지정합니다.

<div class="alert alert-danger">Cypress의 경우, 이 수정 흐름을 사용하려면 <a href="https://docs.cypress.io/app/core-concepts/test-isolation">테스트 격리</a>가 활성화되어 있어야 합니다. 사용하면 <code>testIsolation: false</code>, 수정 시도 재시도는 실행되지 않습니다. <a href="/tests/setup/javascript/?tab=cypress#retries-require-cypress-test-isolation">재시도에는 Cypress 테스트 격리가 필요</a>도 참조하세요.</div>

### 진행 중인 수정 추적 {#track-fixes-that-are-in-progress}

성공적인 수정 실행 후, Flaky Tests Management는 수정 사항이 포함된 브랜치를 추적하고 수정 사항이 리포지토리의 기본 브랜치에 도달할 때까지 {{< ui >}}Fix in progress{{< /ui >}} 표시기를 표시합니다. 연결된 풀 요청이 병합되면 테스트는 자동으로 `Fixed`로 이동하고 표시기가 제거됩니다. 수정 사항이 기본 브랜치에 직접 푸시되면 테스트는 즉시 `Fixed`로 표시됩니다.

요구 사항 및 제한 사항:
- Datadog이 풀 요청 병합 웹훅을 수신할 수 있도록 지원되는 SCM 공급자(GitHub, GitLab 또는 Azure DevOps)에 대해 Source Code Integration이 구성되어 있어야 합니다. [Source Code Integration 설정][17]을 참조하세요.
- 수정 실행 후 기능 브랜치의 이름을 변경하거나 삭제하면 Datadog이 병합을 감지할 수 없습니다.
- 수정 사항이 3개월 이상 된 브랜치는 모니터링이 중단되므로 추적을 새로 고치려면 수정 흐름을 다시 실행하세요.
- SCM 공급자가 지원되지 않거나 Source Code Integration이 설정되지 않은 경우, Datadog은 병합을 자동으로 감지할 수 없습니다. 수정 사항이 배포된 후 테스트를 수동으로 `Fixed`로 전환하세요.

### 유예 기간 메커니즘 {#grace-period-mechanism}

불안정한 테스트를 수정한 후 해당 수정 사항이 모든 브랜치에 반영되기까지 시간이 걸릴 수 있으며, 이로 인해 오래된 브랜치에서 테스트가 계속 불안정한 상태로 나타날 수 있습니다. 유예 기간 메커니즘은 수정 사항이 적용된 후 오래된 브랜치에서 불안정한 테스트가 나타나는 것을 방지합니다.

[수정 흐름](#confirm-fixes-for-flaky-tests)을 사용한 후 성공적으로 수정된 모든 불안정한 테스트에는 14일의 유예 기간이 적용됩니다. 이 기간 동안 Datadog은 유예 기간이 시작되기 전의 상태를 기준으로 테스트를 처리합니다.
- 테스트가 {{< ui >}}Active{{< /ui >}} 또는 {{< ui >}}Quarantined{{< /ui >}}인 경우, Datadog은 해당 테스트를 {{< ui >}}Quarantined{{< /ui >}}로 처리합니다.
- 테스트가 {{< ui >}}Disabled{{< /ui >}}인 경우, Datadog은 해당 테스트를 {{< ui >}}Disabled{{< /ui >}}로 처리합니다.

이 방법은 불필요한 CI 실패를 방지하고 개발자의 시간을 절약해 줍니다.

## Bits AI 기반 불안정한 테스트 수정 {#bits-ai-powered-flaky-test-fixes}

Test Optimization이 불안정한 테스트를 감지하면 [Bits Code][16]가 자동으로 진단하고 수정할 수 있습니다. Bits Code는 테스트의 실패 패턴을 분석하여 프로덕션 환경에 바로 적용 가능한 코드 변경 사항을 생성합니다. 그런 다음 Bits Code의 제안에서 직접 GitHub 풀 요청을 생성할 수 있습니다.

Bits Code가 수정 사항을 생성하려면 불안정한 테스트가 다음 기준을 충족해야 합니다.
- **실패율**: 최소 5%
- **낭비된 시간**: 최소 2시간
- **실패한 파이프라인**: 최소 2개 파이프라인
- **브랜치**: 기본 브랜치에서 불안정한 상태가 발생했어야 함
- **실패한 실행**: `@error.message` 및 `@test.source.file` 태그를 모두 포함하는 실패한 실행이 최소 1회 이상 있어야 함

{{< img src="tests/bits_ai_flaky_test_fixes-2.png" alt="불안정한 테스트에 대해 제안된 수정 사항을 표시하는 Bits Code" style="width:100%;" >}}

### 설정 {#setup}

Bits Code가 불안정한 테스트 수정을 제안하도록 하려면 [Bits Code 문서][16]의 설정 지침에 따라 Test Optimization용 Bits Code를 활성화하세요. Bits Code는 Test Optimization에서 감지된 불안정한 테스트에 대한 수정 사항을 자동으로 생성합니다.

Bits Code를 활성화한 후 불안정한 테스트를 볼 때 {{< ui >}}Generate fix{{< /ui >}}을 클릭합니다.

## AI 기반 불안정한 테스트 분류 {#ai-powered-flaky-test-categorization}

Flaky Tests Management는 AI를 사용하여 실행 패턴 및 오류 신호를 기반으로 각 불안정한 테스트에 근본 원인 카테고리를 자동으로 할당합니다. 이를 통해 불안정한 테스트를 더 효과적으로 필터링, 분류 및 우선순위 지정할 수 있습니다.

<div class="alert alert-info">테스트가 분류 대상이 되려면 실패한 실행이 하나 이상 있어야 하며, 해당 실행에는 두 <code>@error.message</code> 및 <code>@error.stack</code> 태그가 모두 포함되어 있어야 합니다. 테스트가 최근에 감지된 경우 분류가 완료되기까지 몇 분 정도 걸릴 수 있습니다.</div>

### 카테고리 {#categories}

| 카테고리                | 설명 |
|-------------------------|-------------|
| {{< ui >}}Concurrency{{< /ui >}}         | 안전하지 않거나 예상치 못한 방식으로 상호 작용하는 여러 스레드를 호출하는 테스트입니다. 예를 들어 실행 순서에 대한 암묵적인 가정에서 비롯된 경쟁 상태가 특정 테스트 실행에서 교착 상태를 일으키면 테스트가 불안정해질 수 있습니다. |
| {{< ui >}}Randomness{{< /ui >}}          | 무작위 데이터 생성기의 결과를 사용하는 테스트입니다. 테스트가 가능한 모든 경우를 고려하지 않으면, 예를 들어 난수 생성기의 결과가 0일 때만 테스트가 간헐적으로 실패할 수 있습니다. |
| {{< ui >}}Floating Point{{< /ui >}}      | 부동 소수점 연산의 결과를 사용하는 테스트입니다. 부동 소수점 연산은 정밀도 오버플로 및 언더플로, 비결합적 덧셈 등으로 인해 문제가 발생할 수 있으며, 이를 적절히 고려하지 않으면 일관되지 않은 결과가 나타날 수 있습니다(예: 어설션에서 부동 소수점 결과를 정확한 실수 값과 비교). |
| {{< ui >}}Unordered Collection{{< /ui >}}| 순서가 지정되지 않은 컬렉션 객체에 대해 특정 반복 순서를 가정하는 테스트입니다. 순서가 지정되지 않았으므로 고정된 순서를 가정하는 테스트는 다양한 이유(예: 컬렉션 클래스 구현)로 인해 불안정해질 가능성이 높습니다. |
| {{< ui >}}Too Restrictive Range{{< /ui >}}| 유효한 출력 범위의 일부만 허용하는 어설션을 가진 테스트입니다. 처리되지 않은 예외적인 경우에 간헐적으로 실패합니다. |
| {{< ui >}}Timeout{{< /ui >}}             | 테스트가 개별 테스트 수준 또는 테스트 스위트의 일부로서 시간 제한으로 인해 실패합니다. 여기에는 실행 시간의 변동으로 인해 실행 시간 제한(예: 단일 테스트 또는 전체 테스트 스위트의 제한)을 초과하여 간헐적으로 실패하는 테스트가 포함됩니다. |
| {{< ui >}}Order Dependency{{< /ui >}}    | 테스트가 다른 테스트에 의해 수정되는 공유 값이나 리소스에 의존합니다. 테스트 실행 순서를 변경하면 이러한 의존성이 깨져 일관되지 않은 결과가 발생할 수 있습니다. |
| {{< ui >}}Resource Leak{{< /ui >}}       | 테스트가 외부 리소스를 부적절하게 처리합니다(예: 메모리 해제 실패). 해당 리소스를 재사용하는 후속 테스트가 불안정해질 수 있습니다. |
| {{< ui >}}Asynchronous Wait{{< /ui >}}   | 테스트가 비동기 호출을 수행하거나 요소가 로드/렌더링되기를 기다리지만 완료를 명시적으로 기다리지 않습니다(종종 고정 지연 시간을 사용함). 호출이나 렌더링이 지연 시간보다 오래 걸리면 테스트가 실패합니다. |
| {{< ui >}}IO{{< /ui >}}                  | 테스트가 입출력 처리로 인해 불안정하며, 예를 들어 쓰기 작업 중 디스크 공간이 부족해지면 실패합니다. |
| {{< ui >}}Network{{< /ui >}}             | 테스트가 네트워크 가용성(예: 서버에 쿼리하기)에 의존합니다. 네트워크를 사용할 수 없거나 혼잡하면 테스트가 실패할 수 있습니다. |
| {{< ui >}}Time{{< /ui >}}                | 테스트가 시스템 시간에 의존하며 정밀도나 시간대 차이(예: UTC 자정이 지날 때 실패)로 인해 불안정할 수 있습니다. |
| {{< ui >}}Environment Dependency{{< /ui >}} | 테스트가 특정 OS, 라이브러리 버전 또는 하드웨어에 의존합니다. 한 환경에서는 통과할 수 있지만 다른 환경에서는 실패할 수 있으며, 특히 머신이 비결정적으로 변하는 클라우드 CI 환경에서 그렇습니다. |
| {{< ui >}}Unknown{{< /ui >}}             | 알 수 없는 이유로 테스트가 불안정합니다. |

## 코드 소유자가 할당되는 방식 {#how-code-owners-are-assigned}

Flaky Tests Management는 테스트 실행 보고서의 `CODEOWNERS` 파일을 기반으로 각 불안정한 테스트에 코드 소유자를 할당합니다. 불안정한 테스트가 기본 브랜치에서 실행될 때마다 Flaky Tests Management는 해당 실행에 맞춰 테스트의 코드 소유자를 업데이트합니다. `CODEOWNERS` 파일을 변경한 후, 다음번에 기본 브랜치에서 테스트가 실행될 때 새로운 코드 소유자가 나타납니다.

불안정한 테스트가 기본 브랜치에서 실행된 적이 없는 경우, 해당 테스트가 불안정했던 실행에서 보고된 코드 소유자를 유지합니다.

## Notifications 수신 {#receive-notifications}

불안정한 테스트에 대한 변경 사항을 추적하도록 Notifications를 설정하세요. Notifications는 다음과 같은 경우 전송됩니다.
- 리포지토리의 기본 브랜치에서 새로운 불안정한 테스트가 감지됩니다.
- 사용자 또는 정책이 불안정한 테스트의 상태를 변경합니다.
- 불안정한 테스트에 대한 수정 흐름이 성공하거나 실패합니다.

이메일 주소나 Slack 채널([Datadog Slack 통합][5] 참조)로 Notifications를 보내고 테스트 코드 소유자를 기반으로 메시지를 라우팅할 수 있습니다. 여러 코드 소유자가 지정된 경우, Notifications 규칙이 일치하려면 불안정한 테스트가 지정된 모든 코드 소유자의 소유여야 합니다. 코드 소유자가 지정되지 않은 경우, 선택된 모든 수신자에게 리포지토리의 모든 불안정한 테스트 변경 사항에 관한 Notifications가 전송됩니다. CI/CD 최적화 설정의 [{{< ui >}}Flaky Test Policies{{< /ui >}}][13] 측면 패널에서 각 리포지토리에 대한 Notifications를 구성하세요. Flaky Tests Management가 불안정한 테스트에 코드 소유자를 할당하는 방법을 알아보려면 [코드 소유자가 할당되는 방식](#how-code-owners-are-assigned) 섹션을 참조하세요.

Notifications는 노이즈를 줄이기 위해 짧은 기간 동안 묶어서 전송됩니다. 주간 요약 보고서는 코드 소유자가 구성된 Notifications 규칙에만 전송됩니다.

### Notifications 유형 {#notification-types}

| Notifications 유형 | 설명 |
|---|---|
| {{< ui >}}New flaky test detected{{< /ui >}} | 리포지토리의 기본 브랜치에서 새로운 불안정한 테스트가 감지됩니다. |
| {{< ui >}}Test quarantined{{< /ui >}} | 자동화된 정책 규칙(시간 기반, 브랜치 기반 또는 실패율)에 의해 테스트가 격리됩니다. |
| {{< ui >}}Test disabled{{< /ui >}} | 자동화된 정책 규칙(시간 기반, 브랜치 기반 또는 실패율)에 의해 테스트가 비활성화됩니다. |
| {{< ui >}}Fix successful{{< /ui >}} | 테스트가 수정 흐름에서 모든 재시도를 통과하고 '수정 진행 중'으로 표시됩니다. |
| {{< ui >}}Fix failed{{< /ui >}} | 수정 흐름 중에 테스트가 실패합니다. |
| {{< ui >}}Manual state change{{< /ui >}} | 사용자가 불안정한 테스트의 상태를 수동으로 변경합니다. |
| {{< ui >}}Weekly digest summary{{< /ui >}} | **베타**: 매주 월요일에 발송되는 주간 요약으로, 불안정한 테스트의 현재 상태와 지난주 이후의 변경 사항을 리포지토리 및 코드 소유자별로 묶어 보고합니다. 코드 소유자가 구성된 알림 규칙으로만 전송되며, 규칙의 알림 설정에서 규칙별로 끌 수 있습니다. |

{{< img src="tests/flaky_management_notifications_settings-3.png" alt="Notifications 설정 UI" style="width:100%;" >}}

## 호환성 {#compatibility}

Flaky Tests Management 기능을 사용하려면 테스트 프레임워크에 Datadog의 네이티브 계측을 사용해야 합니다. 아래 표는 불안정한 테스트를 격리하거나 비활성화하고 수정을 시도하는 데 필요한 각 Datadog SDK의 최소 버전을 보여줍니다. 설정 정보를 보려면 언어 이름을 클릭하세요.

| 언어        | 격리 및 비활성화          | 수정 시도               |
| --------------- | ----------------------------- | ---------------------------- |
| [.NET][6]       | 3.13.0+                       | 3.23.0+                      |
| [Go][7]         | ddtest 1.14.0+                | ddtest 1.14.0+               |
| [Java][8]       | 1.47.0+                       | 1.52.0+                      |
| [JavaScript][9] | 5.44.0+                       | 5.59.0+                      |
| [Python][10]    | 3.3.0+                        | 3.8.0+                       |
| [Ruby][11]      | 1.13.0+                       | 1.17.0+                      |
| [Swift][12]     | 2.6.1+                        | 2.6.1+                       |

## 문제 해결 {#troubleshooting}

### 불안정한 테스트의 오래된 코드 소유자 정보 {#code-owners-on-a-flaky-test-are-out-of-date}

불안정한 테스트의 코드 소유자는 테스트가 기본 브랜치에서 실행될 때 업데이트됩니다. `CODEOWNERS` 파일을 변경한 후에도 불안정한 테스트에 이전 코드 소유자가 표시되면 다음 사항을 확인하세요.

- **변경 이후 테스트가 기본 브랜치에서 실행되지 않았습니다.** 기본 브랜치에서 테스트 모음을 실행하세요.
- **테스트 실행에서 코드 소유자를 보고하지 않습니다.** [Test Optimization Explorer][19]에서 테스트 실행의 {{< ui >}}Test Code Owners{{< /ui >}} 패싯을 확인하세요. 비어 있는 경우 Datadog SDK 또는 `datadog-ci`가 찾을 수 있도록 `CODEOWNERS` 파일이 [지원되는 위치][20] 중 하나에 있는지 확인하세요. JUnit XML 보고서에 대해서는 [코드 소유자 추가][21]를 참조하세요.

### 비활성화된 불안정한 테스트의 Fixed 상태로의 자동 전환 불가{#disabled-flaky-tests-are-not-automatically-moved-to-fixed}

Datadog은 {{< ui >}}Disabled{{< /ui >}} 테스트가 30일 동안 더 이상 불안정하지 않더라도 자동으로 {{< ui >}}Fixed{{< /ui >}} 상태로 이동시키지 않습니다. 비활성화된 테스트는 CI에서 건너뛰므로 Datadog은 해당 테스트에 대한 실행 데이터를 수신하지 못하며 여전히 불안정한지 확인할 수 없습니다.

비활성화된 테스트를 수정하려면 다음 중 하나를 수행하세요.

- [수정 시도 복구 흐름](#confirm-fixes-for-flaky-tests)을 트리거하세요. 비활성화된 상태에서도 테스트를 재시도하며, 수정 사항이 확인되고 병합되면 {{< ui >}}Fixed{{< /ui >}} 상태로 이동합니다.
- [상태 드롭다운](#change-a-flaky-tests-state)을 사용하여 테스트 상태를 {{< ui >}}Active{{< /ui >}} 또는 {{< ui >}}Quarantined{{< /ui >}}로 수동 변경하세요. 그러면 자동화가 다음번에 실행될 때 테스트가 다시 불안정해지지 않는 한 Datadog이 자동으로 테스트를 {{< ui >}}Fixed{{< /ui >}} 상태로 이동합니다.

### Slack 알림 미전송{#slack-notifications-are-not-delivered}

Slack 알림이 전송되지 않는 경우, 알림 규칙이 `@slack-ACCOUNT-CHANNEL` 형식을 사용하는지 확인하세요.

(계정 이름 없이) `@slack-CHANNEL`를 사용하는 경우, 알림은 첫 번째로 구성된 Slack 계정으로 라우팅됩니다. 여러 Slack 워크스페이스가 있는 조직의 경우, 의도한 워크스페이스가 아닐 수 있습니다.

계정 이름을 찾으려면 [Slack 통합 타일][5]로 이동하여
사용하려는 워크스페이스의 {{< ui >}}Account Name{{< /ui >}} 필드를 확인하세요.

### 수정 사항 연결 후 수정 시도 복구 미실행{#attempt-to-fix-remediation-does-not-trigger-after-linking-a-fix}

커밋에 테스트 키(예: `DD_ABC123`)를 포함하면, Datadog은 테스트 실행을 트리거한 커밋과 그 이전의 최근 커밋 최대 10개를 스캔합니다. 복구 흐름이 시작되지 않으면 다음을 확인하세요.

- **키가 더 오래된 커밋에 있습니다.** Datadog은 트리거 커밋과 해당 기록의 최근 커밋 10개만 스캔합니다. 한 번에 10개 이상의 커밋을 푸시하는 경우, 트리거 커밋이나 최근 커밋 10개 중 하나에 키를 포함하세요.
- **수정 사항이 스쿼시 병합되었습니다.** 스쿼시 병합은 원래 커밋들을 단일 커밋으로 결합하므로 Datadog은 스쿼시 커밋의 메시지만 읽으며, 스쿼시 이전의 개별 커밋들은 더 이상 스캔되지 않습니다. 대부분의 공급자는 스쿼시 커밋에 원래 커밋 메시지를 포함하므로 그중 어떤 것에 있는 키라도 보존됩니다. 공급자가 이를 생략하는 경우, 스쿼시 커밋 메시지에 키를 추가하세요.
- **키가 예상 형식과 일치하지 않습니다.** Flaky Tests Management UI에 표시된 정확한 키(예: `DD_ABC123`)를 커밋 제목이나 메시지에 사용하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test/flaky
[2]: https://app.datadoghq.com/source-code/repositories
[3]: /ko/tests/explorer
[4]: /ko/incident_response/work_management
[5]: /ko/integrations/slack/?tab=datadogforslack
[6]: /ko/tests/setup/dotnet/
[7]: /ko/tests/setup/go/
[8]: /ko/tests/setup/java/
[9]: /ko/tests/setup/javascript/
[10]: /ko/tests/setup/python/
[11]: /ko/tests/setup/ruby/
[12]: /ko/tests/setup/swift/
[13]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[16]: /ko/bits_ai/bits_code/
[17]: /ko/integrations/guide/source-code-integration/
[18]: /ko/api/latest/test-optimization/
[19]: /ko/tests/explorer/
[20]: https://docs.github.com/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners#codeowners-file-location
[21]: /ko/tests/setup/junit_xml/#adding-code-owners
[22]: /ko/account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[23]: /ko/tests/flaky_management/code_annotations/