---
further_reading:
- link: /getting_started/synthetics/
  tag: Documentation
  text: Synthetic Monitoring 시작하기
- link: /account_management/audit_trail/
  tag: documentation
  text: Audit Trail 개요
title: Synthetic Monitoring 버전 기록
---
## Overview {#overview}

버전 기록은 Synthetic Monitoring 테스트에 대한 변경 사항을 자동으로 추적하고 이전 버전을 저장하므로, 무엇이 변경되었고 누가 업데이트했는지 정확히 확인할 수 있습니다. 테스트의 이전 버전을 실행하고, 테스트를 저장된 버전으로 복원하거나, 버전을 복제하여 새 Synthetic Monitoring 테스트를 생성할 수 있습니다.

버전 기록을 통해 다음을 수행할 수 있습니다.

- **실패한 테스트 문제 해결**: 최근 변경 사항으로 인해 실패가 발생했는지 확인합니다.
- **팀원과 협업**: 누가 변경했는지, 무엇이 업데이트되었는지 확인합니다.
- **테스트 롤백**: 배포 롤백 또는 잘못된 업데이트 후 이전 버전으로 복원합니다.
- **테스트 복제**: 현재 테스트를 변경하지 않고 이전 버전을 기반으로 테스트를 생성합니다.
- **다중 환경 테스트 지원**: 각 환경에서 실행 중인 코드에 맞춰 서로 다른 테스트 버전을 배포하여 테스트가 환경별 배포와 호환되도록 유지합니다.

## Prerequisites {#prerequisites}

모든 Synthetic Monitoring 테스트는 기본적으로 30일 분량의 버전 기록을 보관합니다. 이전 버전을 확인하려면 지난 30일 이내에 편집이 이루어져야 합니다.

[Audit Trail][1]을 활성화하면 버전 기록이 30일에서 90일로 연장됩니다. Audit Trail을 활성화하면 모든 기존 Synthetic 테스트에서 30일에서 90일 전 사이에 이루어진 편집 내용을 확인할 수 있습니다.

## 버전 보기 {#view-versions}

개별 Synthetic Monitoring 테스트에서 페이지 오른쪽 상단의 설정 메뉴를 클릭하고 {{< ui >}}Version History{{< /ui >}}을 선택합니다. 보존 기간 내에 편집 내용이 없으면 버전 기록이 비활성화됩니다.

{{< img src="/synthetics/guide/version_history/synthetics_version_history_2.png" alt="Synthetic Monitoring 버전 기록 메뉴" style="width:60%;" >}}

버전 기록 사이드 패널에는 변경 사항이 시간순으로 표시됩니다. 각 항목에는 수정된 필드, 변경 전후의 값, 변경한 사용자 및 타임스탬프가 표시됩니다. 컨텍스트 메뉴를 사용하여 버전을 복원, 복제 또는 실행합니다.

## 버전 복원 {#restore-a-version}

버전 기록 사이드 패널에서 복원할 버전을 선택한 후, 사용자 프로필 오른쪽에 있는 케밥 메뉴를 클릭하고 {{< ui >}}Restore this test version{{< /ui >}}을 선택합니다.

버전을 복원하면 테스트가 업데이트되고 복원 작업을 문서화하는 새 버전 기록 항목이 생성되며, 테스트에 추가되거나 제거된 단계가 표시됩니다. 기존 변경 기록은 그대로 유지되므로 보존 기간 내의 모든 버전을 복원할 수 있습니다.

{{< img src="/synthetics/guide/version_history/synthetics_restore_version_2.png" alt="Synthetic Monitoring 버전 기록 메뉴, 버전 복원 강조 표시" style="width:60%;" >}}

## 버전 복제 {#clone-a-version}

현재 테스트를 수정하지 않고 이전 버전을 기반으로 새 테스트를 만들려면 기록에서 원하는 버전을 복제할 수 있습니다. 버전 기록 사이드 패널에서 원하는 버전을 선택하고 사용자 프로필 옆의 케밥 메뉴를 클릭한 다음 {{< ui >}}Clone to a new test{{< /ui >}}을 선택합니다.

## 원하는 버전 실행 {#run-any-version}

버전 기록 사이드 패널에서 복원할 버전을 선택한 후, 사용자 프로필 오른쪽에 있는 케밥 메뉴를 클릭하고 {{< ui >}}Run this test version{{< /ui >}}을 선택합니다.

{{< img src="/synthetics/guide/version_history/synthetics_run_version.png" alt="Synthetic Monitoring 버전 기록 메뉴, 이 테스트 버전 실행 강조 표시" style="width:60%;" >}}

필요한 경우 {{< ui >}}Copy version ID{{< /ui >}}을 클릭하여 [Datadog CLI][2] 또는 [Datadog API][3]로 테스트 버전을 실행합니다.

{{< tabs >}}
{{% tab "Datadog CLI" %}}

`<test_public_id>@<version_number>` 패턴을 사용합니다. 예:

```text
datadog-ci synthetics run-tests -p m8f-pfb-gkz@36
```

{{% /tab %}}

{{% tab "Datadog API" %}}

선택적 필드 `version`을 사용하여 실행할 버전을 선택합니다.

```json
POST https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "tests": [
    {
        "public_id": "m8f-pfb-gkz",
        "version": 2
    },
    {
        "public_id": "xj3-i4r-zzr",
        "version": 16
    },
  ]
}
```

{{% /tab %}}
{{< /tabs >}}

   **Notes**:
   - CLI 또는 API를 통해 테스트를 실행할 때 버전 매개변수를 다른 매개변수와 결합할 수 있습니다. 추가 매개변수는 버전 설정을 재정의합니다(버전이 고정되지 않은 테스트와 일관됨).

   - CI 실행에 사용된 버전은 활발하게 사용되는 파이프라인 버전이 삭제되는 것을 방지하기 위해 마지막 실행 후 16개월 동안 자동으로 보존됩니다. 이러한 확장된 버전은 UI에서 숨겨져 있지만 여전히 표준 30일 및 90일 가시성 규칙을 따릅니다.

## 버전 기록 보존 {#version-history-retention}
|                          | 보존 기간    |
| -----------------------  | ------- |
| Audit Trail **사용 안 함** | 30일 |
| Audit Trail **사용함**  | 90일 |

## Further Reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/audit_trail/
[2]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics#run-tests-command
[3]: /ko/api/latest/synthetics/#trigger-tests-from-cicd-pipelines