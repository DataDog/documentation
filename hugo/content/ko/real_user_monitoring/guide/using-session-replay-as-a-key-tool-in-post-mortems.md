---
description: 사후 분석을 위해 Session Replay를 활용하여 오류를 시각적으로 재현하고 인시던트 조사를 효과적으로 문서화하세요.
further_reading:
- link: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
  tag: 블로그
  text: Datadog 불만 신호로 사용자의 불편한 점 탐지
- link: https://docs.datadoghq.com/notebooks/
  tag: 설명서
  text: Notebooks
title: 사후 분석의 핵심 도구로 Session Replay 활용
---
## 개요 {#overview}

Session Replay는 사용자 분석과 오류의 시각적 재현 사이의 간극을 메웁니다. 이 가이드에서는 개발자가 사후 분석을 문서화할 때 Session Replay를 시각적 보조 도구로 활용하는 방법을 예시를 통해 설명합니다.

## RUM을 사용한 사용자 문제의 확산 범위 파악 {#use-rum-to-identify-how-widespread-a-user-issue-is}

이 예시에서는 많은 사용자가 {{< ui >}}Checkout{{< /ui >}} 버튼을 클릭할 때 문제가 발생한다고 불만을 제기하는 것을 확인했습니다. [RUM 불만 신호 대시보드][1]를 조사한 후, RUM Explorer에서 일주일 동안 이 오류 유형이 거의 3,000건 발생했음을 확인했습니다.

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/identify-widespread-user-issue-1.png" alt="RUM을 사용한 일주일간 오류 유형 발생 건수 파악" style="width:100%;">}}

## Session Replay에서 사용자 문제 확인 {#watch-the-user-issue-in-a-session-replay}
위 쿼리에서 세션을 클릭한 후, Session Replay를 재생하여 오류가 발생하는 모습을 확인하고 사용자가 오류 발생 전후에 무엇을 했는지 관찰할 수 있습니다.

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/watch-user-issue.png" alt="Session Replay에서 사용자가 겪은 문제 검토" style="width:100%;">}}

## 노트북에 공유 {#share-to-a-notebook}
이 문제를 조사하는 다른 팀원들이 이 컨텍스트를 확인할 수 있도록 공유 버튼을 통해 이 특정 Session Replay를 노트북에 공유할 수 있습니다.

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/share-to-notebook.png" alt="사후 분석 노트북 저장을 통한 Session Replay 영상 공유" style="width:60%;">}}

Session Replay를 노트북으로 전송하면 의견을 추가하고, 이 인시던트와 관련된 다른 텔레메트리 데이터를 분석하며, 사후 분석 내용을 문서화할 수 있습니다.

**참고**: 사후 분석 노트북 템플릿은 [여기][2]에서 확인할 수 있습니다.

## 사후 분석 문서화 {#documenting-the-post-mortem}
리플레이를 노트북에 공유한 후, 조사를 문서화하기 시작할 수 있습니다.

{{< img src="real_user_monitoring/guide/using-session-replay-in-post-mortems/document-the-post-mortem.png" alt="Notebooks에서 리플레이에 나타난 행동에 대한 맥락 추가, 적절한 그래프 포함 또는 댓글에서 이해관계자에게 태그를 지정하기" style="width:100%;">}}

리플레이에 나타난 행동에 대한 맥락을 추가하고, 영향을 받은 총 사용자 수와 같이 문제를 가장 잘 나타낼 수 있는 적절한 그래프를 가져올 수 있습니다.

또한, Notebooks에 댓글을 추가하여 확인이 필요한 이해관계자에게 태그를 지정할 수 있습니다. 이 경우, 수정 사항이 백로그에 추가되었는지 확인하기 위해 이 기능을 담당하는 제품 관리자에게 태그를 지정했습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/blog/analyze-user-experience-frustration-signals-with-rum/
[2]: https://app.datadoghq.com/notebook/template/7/postmortem-ir-xxxx-outage-name