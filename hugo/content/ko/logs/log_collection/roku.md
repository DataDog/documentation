---
description: Roku 채널에서 로그를 수집하세요.
further_reading:
- link: https://github.com/DataDog/dd-sdk-roku
  tag: 소스 코드
  text: dd-sdk-roku의 소스 코드
- link: logs/explorer
  tag: 설명서
  text: 로그 탐색 방법 알아보기
site_support_id: roku_log_collection
title: Roku Log Collection
---
{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<div class="alert alert-info">Roku Log Collection은 미리 보기 상태입니다.</div>
{{< /site-region >}}

[Datadog의 `dd-sdk-roku` 로깅 라이브러리][1]를 사용하여 Roku 채널에서 Datadog으로 로그를 전송하고 다음 기능을 활용하세요.

* 별도 변환 없이 JSON 형식으로 로그를 Datadog에 기록합니다.
* 전송한 각 로그에 `context` 및 추가 사용자 지정 속성을 추가합니다.
* 실제 클라이언트 IP 주소 및 사용자 에이전트를 기록합니다.
* 자동 일괄 포스트를 사용해 네트워크 사용량 최적화

## 설정 {#setup}

1. `ROPM`를 사용하여 프로젝트에 종속성을 추가하거나, [최신 zip 아카이브][7]를 다운로드하여 프로젝트에 압축을 풉니다.

    ```shell
    ropm install datadog-roku
    ```

2. [Datadog 클라이언트 토큰][2] 및 Datadog UI에서 새 RUM 애플리케이션을 생성할 때 생성된 애플리케이션 ID로 라이브러리를 초기화합니다(자세한 내용은 [Roku RUM 수집 시작하기][6] 참조). 보안을 위해 클라이언트 토큰을 사용해야 하며, [Datadog API 키][3]는 Roku 채널 패키지의 클라이언트 측에 노출되므로 `dd-sdk-roku` 라이브러리를 구성하는 데 사용할 수 없습니다. 

   클라이언트 토큰 설정에 대한 자세한 내용은 [클라이언트 토큰 설명서][2]를 참조하세요.

```brightscript
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>"
        site: "{{< region-param key=roku_site >}}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```


3. (선택 사항) 애플리케이션을 작성할 때 글로벌 노드에서 `datadogVerbosity` 속성을 설정하여 개발 로그를 활성화할 수 있습니다. 제공된 수준과 같거나 높은 우선순위를 가진 라이브러리의 모든 내부 메시지는 Roku 장치의 telnet 출력에 기록됩니다.

   ```brightscript
   ' 0 = none; 1 = error; 2 = warning; 3 = info; 4 = verbose;
   m.globalNode.addFields({ datadogVerbosity: 2 }) 
   ```

4. 다음 함수 중 하나를 사용하여 사용자 지정 로그 항목을 Datadog으로 직접 전송합니다.

    ```brightscript
    msg = "A log message"
    m.global.datadogLogsAgent.callfunc("logOk", msg, {})
    m.global.datadogLogsAgent.callfunc("logDebug", msg, {})
    m.global.datadogLogsAgent.callfunc("logInfo", msg, {})
    m.global.datadogLogsAgent.callfunc("logNotice", msg, {})
    m.global.datadogLogsAgent.callfunc("logWarn", msg, {})
    m.global.datadogLogsAgent.callfunc("logError", msg, {})
    m.global.datadogLogsAgent.callfunc("logCritical", msg, {})
    m.global.datadogLogsAgent.callfunc("logAlert", msg, {})
    m.global.datadogLogsAgent.callfunc("logEmergency", msg, {})
    ```
   

5. (선택 사항) 로그 메시지와 함께 Associative Array를 제공하여 전송된 로그에 속성을 추가합니다. AssocArray의 각 항목은 속성으로 추가됩니다.

   ```brightscript
    m.global.datadogLogsAgent.callfunc(
        "logInfo", 
        "Video started", 
        { video_id: 42, video_type: "advert"}
    )
   ```

## 일괄 처리 수집 {#batch-collection}

모든 로그는 먼저 로컬 장치에 일괄 저장됩니다. 각 배치는 intake 사양을 따릅니다. 네트워크를 사용할 수 있게 되면 즉시 전송됩니다. 채널이 열려 있는 동안 네트워크를 사용할 수 없거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.

SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

**참고**: 데이터가 Datadog에 업로드되기 전에는 채널의 [캐시 디렉터리][8]에 암호화되지 않은 평문으로 저장되므로, 다른 애플리케이션에서는 이 데이터를 읽을 수 없습니다. OS는 언제든지 캐시에서 데이터를 제거할 수 있으며, 드문 경우지만 이로 인해 데이터가 손실될 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-roku
[2]: /ko/account_management/api-app-keys/#client-tokens
[3]: /ko/account_management/api-app-keys/#api-keys
[4]: /ko/logs/processing/attributes_naming_convention/
[5]: /ko/tagging/
[6]: /ko/real_user_monitoring/setup/install/?platform=roku
[7]: https://github.com/DataDog/dd-sdk-roku/releases
[8]: https://developer.roku.com/fr-fr/docs/developer-program/getting-started/architecture/file-system.md#cachefs