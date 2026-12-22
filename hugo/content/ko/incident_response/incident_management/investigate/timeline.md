---
aliases:
- /ko/service_management/incident_management/investigate/timeline/
further_reading:
- link: /incident_response/incident_management/investigate/
  tag: 설명서
  text: 인시던트 조사
title: 타임라인
---
## 개요 {#overview}

{{< img src="/incident_response/incident_management/investigate/timeline/timeline_tab.png" alt="타임라인 탭을 보여주는 인시던트 예시" style="width:100%;" >}}

인시던트 타임라인은 인시던트 중에 수행된 작업에 대한 주요 정보 소스입니다. 작업이 수행되면 변경 사항, 변경한 사람, 변경된 시간이 기록되도록 타임라인에 시간순으로 새 셀이 추가됩니다.

기본적으로 타임라인 셀은 `oldest first` 순으로 정렬되지만, 타임라인 상단의 버튼을 사용하여 `newest first` 순으로 변경할 수 있습니다.

## 콘텐츠 유형 {#content-types}

각 셀에는 셀에 포함된 정보의 종류를 나타내는 고유한 콘텐츠 유형이 있습니다.

|  콘텐츠 유형      | 설명                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| 대응자 메모     | 인시던트 대응자가 직접 작성한 메모입니다. 대응자 메모에는 다음과 같은 하위 유형이 있습니다.<br>- *그래프*: 대응자 메모에 하나 이상의 Datadog 그래프가 포함됩니다.<br>- *링크*: 대응자 메모에 하이퍼링크가 포함됩니다.<br>- *코드*: 대응자 메모에 코드 블록용 마크다운 구문으로 감싼 텍스트가 포함됩니다.
| 인시던트 업데이트    | 인시던트의 속성(상태 및 심각도 포함)이나 영향에 대한 모든 변경 사항입니다.
| 통합 업데이트 | Incident Management 제품의 [통합][1]을 통해 이루어진 모든 변경 사항입니다.
| 작업               | 인시던트 세부 정보 페이지의 인시던트 후 섹션에서 인시던트 작업에 이루어진 모든 변경 사항입니다.
| 알림 전송  | 인시던트 대응자가 수동 알림을 보냈을 때 기록되는 업데이트입니다.
| 회의 채팅       | 화상 회의의 채팅에서 전송된 모든 메시지입니다.
| 회의 요약    | 회의 중과 회의 후에 게시되는 AI 생성 인시던트 회의 요약입니다. [회의 요약][2]을 참조하세요.
| 회의 녹취록 | 회의의 실시간 녹취록 노트북으로 연결되는 링크이며, 녹음 상태가 **LIVE** 또는 **ENDED**로 표시됩니다. [실시간 회의 녹취록][3]을 참조하세요.

### 대응자 메모 {#responder-notes}

인시던트 세부 정보 페이지의 섹션 탭 아래에 있는 텍스트 상자를 사용하여 타임라인에 대응자 메모를 직접 추가하세요. [Slack에서 타임라인으로][4] 대응자 메모를 추가할 수도 있습니다. 대응자 메모 생성 시 타임스탬프를 사용자 지정하여 타임라인의 연대순으로 이전 시점에 관련이 있었던 중요한 정보를 기록할 수 있습니다. 

작성한 대응자 메모의 경우 내용을 수정하거나 타임스탬프를 변경할 수 있으며, 메모를 완전히 삭제할 수도 있습니다. 특정 셀에 대한 링크를 복사하여 팀원들과 공유할 수도 있습니다. 

### 그래프 셀 {#graph-cells}

그래프 정의는 [조직 설정][5]에서 활성화된 경우 그래프 공유 URL을 사용하여 저장됩니다. 그래프 셀이 타임라인에 추가된 후 24시간 동안은 Dashboards, Notebooks 및 기타 페이지에서 볼 수 있는 것과 동일한 완전한 대화형 호버 상태가 유지됩니다. 타임라인에 추가된 지 24시간이 지나면 그래프는 해당 그래프가 표시하던 내용을 캡처한 정적 이미지로 대체됩니다. 이는 데이터 보존 기간이 짧은 그래프의 경우 실시간 데이터가 만료된 후에도 확인할 수 있는 백업을 보장하기 위함입니다.

### 이미지 {#images}

Datadog에서 호스팅할 이미지를 업로드하려면 타임라인 위의 텍스트 상자 필드에 이미지 파일을 놓습니다. 그러면 이미지가 타임라인의 개별 셀로 추가됩니다.

기존 셀에 이미지를 추가할 수도 있습니다.  
{{< img src="/incident_response/incident_management/investigate/timeline/timeline_cell_add_image.png" alt="이미지 설명" style="width:100%;" >}}
1. 연필 아이콘을 클릭하여 셀을 편집합니다.  
2. 이미지 아이콘을 클릭하고 파일 디렉터리에서 이미지를 선택합니다.  
3. 다음 옵션 중 하나를 사용하여 Datadog에서 호스팅할 이미지를 업로드합니다.  
    * 업로드 영역에 이미지 파일을 놓습니다.
    * **Choose File**을 클릭하고 파일 디렉터리에서 이미지를 찾습니다.
    * 공개적으로 접근 가능한 이미지 URL을 붙여넣습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/incident_response/incident_management/#integrations
[2]: /ko/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#meeting-summaries
[3]: /ko/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#live-meeting-transcripts
[4]: /ko/integrations/slack/?tab=slackapplicationus#using-datadog-incidents
[5]: https://app.datadoghq.com/organization-settings/public-sharing/settings