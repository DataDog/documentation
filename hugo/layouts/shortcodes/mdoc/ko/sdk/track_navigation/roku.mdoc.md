## 조회 자동 추적 {% #automatically-track-views %}

Roku SDK는 조회를 자동으로 추적하지 않습니다. 다음 섹션에 설명된 대로 조회를 수동으로 추적합니다.

## 조회 수동 추적 {% #manually-track-views %}

[사용자 세션][1]을 논리적 단계로 나누려면 다음 코드를 사용하여 조회를 시작합니다. 채널 내의 새 화면으로 이동할 때마다 새 조회에 해당해야 합니다.

```vb.net
    viewName = "VideoDetails"
    viewUrl = "components/screens/VideoDetails.xml"
    m.global.datadogRumAgent.callfunc("startView", viewName, viewUrl)
```

수집된 속성에 대해서는 [수집된 데이터][2]를 참조하세요.

[1]: /ko/real_user_monitoring/rum_terms_and_concepts/
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=roku#view-attributes
