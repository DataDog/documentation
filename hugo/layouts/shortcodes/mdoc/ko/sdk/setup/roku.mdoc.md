<!--
This partial contains setup instructions for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

이 페이지에서는 Datadog Roku SDK를 사용하여 Roku 채널을 계측하는 방법을 설명합니다.

Roku SDK는 Roku OS 10 이상에서 BrightScript 채널에 대한 [Real User Monitoring (RUM)][1], [Error Tracking][2] 및 [Product Analytics][6]를 지원합니다.

## 설정 {% #setup %}

{% stepper %}

{% step title="종속성 추가" %}
#### ROPM 사용(권장) {% #using-ropm-recommended %}

`ROPM`는 Roku 플랫폼용 패키지 관리자(NPM 기반)입니다. Roku 프로젝트에서 아직 `ROPM`을 사용하고 있지 않다면 [시작 가이드][3]를 읽어보세요. 프로젝트가 `ROPM`을 사용하도록 설정된 후 다음 명령을 사용하여 Datadog 종속성을 설치할 수 있습니다.

```shell
ropm install datadog-roku
```

#### 수동 설정 {% #setup-manually %}

프로젝트에서 `ROPM`을 사용하지 않는 경우, [Roku SDK][4] zip 아카이브를 다운로드하여
프로젝트의 루트 폴더에 압축을 풀어 라이브러리를 수동으로 설치하세요.

프로젝트의 `components` 및 `source` 폴더 모두에 `roku_modules/datadogroku` 하위 폴더가 있는지 확인하세요.
{% /step %}

{% step title="SDK 초기화" %}

초기화 스니펫에서 환경 이름을 설정합니다. 자세한 내용은 [태그 사용][5]을 참조하세요.

```vb.net
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>",
        site: "{% region-param key="roku_site" /%}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```

세션 샘플링 속도를 조정할 수 있지만, Datadog은 [보존 필터][7]를 사용하여 보존되는 데이터의 양을 제어할 것을 권장합니다.
{% /step %}

{% step title="추적 동의 구성(GDPR 규정 준수)" %}

Roku SDK는 `datadogroku_initialize` 호출 즉시 데이터 수집을 시작합니다. GDPR과 같은 데이터 보호 및 개인정보 보호 정책을 준수하려면 사용자가 데이터 수집에 동의한 후에만 SDK를 초기화하세요.

{% /step %}

{% step title="데이터 전송을 위한 RUM 활성화" %}

SDK를 초기화할 때 RUM이 활성화됩니다. 다음 단계는 [Datadog RUM 모듈 활성화][8]를 참조하세요.

{% /step %}

{% /stepper %}

## 장치가 오프라인일 때 데이터 전송 {% #sending-data-when-device-is-offline %}

RUM은 사용자의 장치가 오프라인 상태일 때도 데이터 가용성을 보장하도록 돕습니다. 네트워크가 불안정한 지역이나 장치 배터리 잔량이 너무 적은 경우, 모든 RUM 이벤트는 먼저 로컬 장치에 배치 단위로 저장됩니다. 

각 배치는 intake 사양을 따릅니다. 이벤트는 네트워크를 사용할 수 있고 배터리 잔량이 충분해지면 즉시 전송되어 Datadog SDK가 최종 사용자 경험에 영향을 미치지 않도록 돕습니다. 애플리케이션이 포그라운드에 있는 동안 네트워크가 사용 불가능하거나 데이터 업로드가 실패하면, 배치를 성공적으로 전송할 때까지 보관합니다.
 
즉, 사용자가 오프라인 상태에서 애플리케이션을 열어도 데이터가 손실되지 않습니다. SDK가 디스크 공간을 과도하게 사용하지 않도록, 디스크에 저장된 데이터는 너무 오래되면 자동으로 삭제됩니다.

[1]: /ko/real_user_monitoring/
[2]: /ko/error_tracking/frontend/mobile/roku/
[3]: https://github.com/rokucommunity/ropm
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: /ko/getting_started/tagging/using_tags/#rum--session-replay
[6]: /ko/product_analytics/
[7]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[8]: /ko/real_user_monitoring/setup/enable_rum/?platform=roku
