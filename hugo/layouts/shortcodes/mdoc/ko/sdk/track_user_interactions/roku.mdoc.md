## 사용자 인터랙션 자동 추적 {% #automatically-track-user-interactions %}

Roku SDK는 사용자 인터랙션을 자동으로 추적하지 않습니다. 다음 섹션에 설명된 대로 액션을 수동으로 추적하세요.

## 액션 수동 추적 및 커스텀 이벤트 전송 {% #manually-track-actions-and-send-custom-events %}

RUM 액션은 사용자가 채널과 상호 작용하는 방식을 나타냅니다. 다음과 같이 액션을 Datadog에 전달합니다.

```vb.net
    targetName = "playButton" ' the name of the SG Node the user interacted with
    actionType = "click" ' the type of interaction, should be one of "click", "back", or "custom"
    m.global.datadogRumAgent.callfunc("addAction", { target: targetName, type: actionType})
```

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=roku#action-timing-attributes
