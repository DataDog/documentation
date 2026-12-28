---
aliases:
- /ko/real_user_monitoring/guide/sampling-browser-and-browser-premium/
description: Browser RUM 및 Browser RUM & Session Replay 샘플링 구성을 사용자 지정하는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: 설명서
  text: RUM 브라우저 모니터링에 대해 알아보기
title: Browser RUM 및 Browser RUM & Session Replay 샘플링을 위한 설정 구성
---
## 개요 {#overview}

[Browser RUM 애플리케이션][1]을 계측할 때 수집하려는 전체 사용자 세션의 샘플링 비율과, 수집된 세션 중 [Browser RUM & Session Replay][2] 기능을 포함하는 세션의 비율을 설정합니다.

이 가이드는 Datadog의 전체 사용자 세션 중에서 수집할 Browser RUM & Session Replay 세션 수를 사용자 지정하는 방법을 예시로 보여줍니다.

## 설정 {#setup}

`sessionReplaySampleRate` 파라미터는 `sessionSampleRate`의 백분율입니다.

이 기능에는 Datadog Browser SDK v3.0.0+가 필요합니다.

<div class="alert alert-info">
Datadog Browser SDK v4.20.0에서는 <code>sessionReplaySampleRate</code> 초기화 파라미터가 도입되며, 기존 <code>premiumSampleRate</code> 및 <code>replaySampleRate</code> 초기화 파라미터는 더 이상 사용되지 않습니다.
</div>
<div class="alert alert-info">
Datadog Browser SDK v5.0.0에서는 두 가지 주요 동작 변경 사항이 도입되었습니다.

<ul>
<li>리플레이가 기록된 세션만 Browser RUM & Session Replay로 간주됩니다.</li>
<li>이 <code>sessionReplaySampleRate</code> 초기화 파라미터 기본값은 <code>0</code>입니다. 이전 버전의 SDK는 다음을 사용합니다. <code>100</code>은 사용하지 않는 것이 좋습니다.</li>
</ul>
</div>
세션이 생성되면 RUM은 이를 다음 중 하나로 추적합니다.

- [**Browser RUM**][2]: 세션, 뷰, 액션, 리소스, 긴 작업 및 오류가 수집됩니다.
- [**Browser RUM & Session Replay**][2]: 리플레이 기록을 포함하여 Browser RUM의 모든 항목이 수집됩니다.

세션 추적 방식을 제어하기 위해 두 가지 초기화 파라미터를 사용할 수 있습니다.

- `sessionSampleRate`은 추적되는 전체 세션의 비율을 제어합니다. 기본값은 `100%`이므로 모든 세션이 기본적으로 추적됩니다.
- `sessionReplaySampleRate` 전체 샘플링 비율 **이후**에 적용되며, Browser RUM & Session Replay로 추적되는 세션의 비율을 제어합니다. Datadog Browser SDK v5.0.0부터는 기본값이 `0`이므로, 기본적으로 Browser RUM & Session Replay로 추적되는 세션은 없습니다.

세션의 100%를 Browser RUM으로 추적하려면 다음과 같이 설정합니다.

{{% collapse-content title="최신 버전" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.30.0 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.20.0 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.10.2 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 0
});
```

{{% /collapse-content %}}

세션의 100%를 Browser RUM & Session Replay로 추적하려면 다음과 같이 설정합니다.

{{% collapse-content title="최신 버전" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.30.0 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.20.0 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.10.2 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 100
});
```

{{% /collapse-content %}}

슬라이더를 사용하여 애플리케이션에서 수집하는 전체 사용자 세션 중 Browser RUM & Session Replay 세션으로 수집할 비율을 설정합니다.

{{< img src="real_user_monitoring/browser/example-initialization-snippet.mp4" alt="사용자 지정 비율을 사용하는 브라우저 애플리케이션의 초기화 코드 예시" video="true" width="100%" >}}

`sessionSampleRate`을 60으로, `sessionReplaySampleRate`를 50으로 설정하면 세션의 40%는 수집에서 제외되고, 30%는 Browser RUM으로 수집되며, 30%는 Browser RUM & Session Replay로 수집됩니다.

{{% collapse-content title="최신 버전" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.30.0 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.20.0 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    premiumSampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.10.2 이전" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    replaySampleRate: 50
});
```

{{% /collapse-content %}}

v5.0.0부터 사용자 지정 상태에 도달하는 세션의 100%를 Browser RUM & Session Replay로 추적하려면 다음과 같이 설정합니다.

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100,
    startSessionReplayRecordingManually: true,
});

// when the custom state is reached
datadogRum.startSessionReplayRecording()
```

`startSessionReplayRecordingManually: true`을 사용하면 `startSessionReplayRecording()`를 호출하지 않는 세션은 Browser RUM으로 간주됩니다.

태깅 및 속성 탐색에 대한 자세한 내용은 [Browser Monitoring][3]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/application_monitoring/browser#setup
[2]: https://www.datadoghq.com/pricing/?product=real-user-monitoring--session-replay#real-user-monitoring--session-replay
[3]: /ko/real_user_monitoring/application_monitoring/browser#tagging