<!--
This partial contains troubleshooting content for the Roku SDK.
It can be included in the Roku SDK troubleshooting page or in the unified client_sdks view.
-->

##  개요 {% #overview %}

Datadog Roku SDK에서 예기치 않은 동작이 발생하면 이 가이드를 사용하여 문제를 해결하세요. 문제가 계속되면 추가 지원을 위해 [Datadog 지원팀][1]에 문의하세요.

##  SDK의 Datadog 데이터 미전송 {% #sdk-not-sending-data-to-datadog %}

채널이 실행 중인데 Datadog에 데이터가 나타나지 않으면 초기화의 `site` 매개변수가 Datadog 조직의 데이터 센터와 일치하는지 확인하세요.

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "datadoghq.com", ' Update this value to match your organization's datacenter
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

기본값(`datadoghq.com`)은 데이터를 US1 데이터 센터로 라우팅합니다. 조직이 EU1, AP1 또는 다른 지역에 있는 경우 이 값을 그에 맞게 업데이트하세요. 해당 지역에 맞는 올바른 `site` 값은 [Roku 채널 모니터링 설정][2]을 참조하세요.

[1]: /ko/help
[2]: /ko/real_user_monitoring/setup/install/?platform=roku
