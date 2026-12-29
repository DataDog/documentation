---
aliases:
- /ko/service_management/case_management/troubleshooting/
- /ko/incident_response/case_management/troubleshooting/
title: 문제 해결
---
## 개요 {#overview}

이 가이드는 Work Management에서 타사 통합과 관련된 문제를 해결하는 데 도움을 주기 위한 것입니다. 문제가 계속되면 [Datadog 지원팀][1]에 문의하여 추가 지원을 받으세요.

## Jira {#jira}

사용자 지정 필드가 있는 Jira 이슈 유형, 비공개 Jira 프로젝트 및 온프레미스 Jira 인스턴스는 지원되지 않습니다. 동기화를 통한 자동 Jira 티켓 생성에 문제가 있는 경우 다음 섹션을 참조하세요.

### 구성 {#configuration}

1. Jira 프로젝트가 Jira 통합 구성 화면의 드롭다운에 표시되지 않으면 `manage_integrations` 권한이 있는지 확인하세요. 

1. Jira에서 이벤트를 수신하도록 웹훅을 구성했는지 확인하세요.

### 동기화 및 업데이트 {#syncing-and-updates}

1. Jira 이슈와 동기화 중인 작업 항목을 다른 Work Management 프로젝트로 이동하면 동기화가 중단됩니다. 이동 후 새 프로젝트의 작업 항목에는 Jira 이슈가 연결되어 있지 않습니다.
1. Work Management의 작업 항목 상태를 Jira 워크플로에서 허용하지 않는 방식으로 업데이트하면 작업 항목이 상태 매핑과 동기화되지 않습니다.
1. Work Management나 Jira에서 댓글을 삭제하는 것을 포함하여 댓글을 업데이트해도 반대편에는 반영되지 않습니다.
1. 양방향 통합이 활성화된 후에 생성된 작업 항목만 동기화됩니다. Datadog은 통합이 활성화되기 전에 존재했던 작업 항목을 소급하여 동기화하지 않습니다.

### Jira 이슈 보고자 {#jira-issue-reporter}

1. Jira 이슈 보고자가 Jira 통합을 설정한 Datadog 사용자로 반영되는 몇 가지 시나리오가 있습니다. 이러한 시나리오 중 일부는 다음과 같습니다.
    - 작업 항목을 생성하는 Datadog 사용자에게 Jira 계정이 없는 경우
    - Jira 사용자의 이메일 공개 설정이 숨김으로 되어 있는 경우
1. 미러링된 Jira 이슈의 보고자가 변경되어도 created by 필드는 편집할 수 없으므로 Work Management에는 반영되지 않습니다.



[1]: https://docs.datadoghq.com/ko/help/