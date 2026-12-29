---
code_lang: roku
code_lang_weight: 70
description: Roku 채널에 대한 Error Tracking을 설정하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 시작하기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: 설명서
  text: 탐색기에서 Error Tracking 데이터 시각화
site_support_id: roku_error_tracking
title: Roku Crash Reporting 및 Error Tracking
type: multi-code-lang
---
## 개요 {#overview}

Error Tracking은 Roku SDK에서 수집된 오류를 처리합니다.

Roku Crash Reporting과 Error Tracking을 활성화하여 Real User Monitoring을 통한 종합적인 충돌 보고서와 오류 추세를 확인하세요. 이 기능을 사용하면 다음 항목에 액세스할 수 있습니다.

- 집계된 Roku 충돌 대시보드 및 속성
- Roku Error Tracking을 사용한 추세 분석

충돌 보고서는 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 표시됩니다.

## 설정 {#setup}

Roku SDK를 아직 설정하지 않은 경우 [인앱 설정 지침][2]을 따르거나 [Roku 설정 설명서][3]를 참조하세요.

1. 최신 버전의 [Roku SDK][4]를 ROPM 종속성에 추가하세요(또는 zip 아카이브를 다운로드하세요).
2. [SDK 초기화][5] 시 애플리케이션의 `env`을 구성하세요.

각 오류에 대해 관련 스택 트레이스의 각 프레임에 대한 파일 경로, 라인 번호 및 코드 스니펫을 확인할 수 있습니다.

## 제한 사항 {#limitations}

SDK는 Roku OS 13+에서 충돌 보고 시 스택 트레이스를 지원하지만, Roku OS <13에서는 스택 트레이스가 비어 있습니다.

## 구현 테스트 {#test-your-implementation}

Roku Crash Reporting 및 Error Tracking 구성을 검증하려면, 애플리케이션에서 충돌을 유발하고 Datadog에서 오류가 나타나는지 확인해야 합니다.

구현을 테스트하는 방법:

1. Roku 장치에서 애플리케이션을 실행하세요.
2. 충돌을 일으키는 코드를 실행하세요. 예를 들면 다음과 같습니다.

   ```brightscript
   sub explodingMethod()
       x = 1
       print x.foo
   ```

3. 충돌이 발생한 후 애플리케이션을 다시 시작하고 Roku SDK가 [{{< ui >}}Error Tracking{{< /ui >}}][1]에 충돌 보고서를 업로드할 때까지 기다리세요.

### Datadog으로 오류 전달 {#forward-errors-to-datadog}

예외를 발생시킬 수 있는 작업을 수행할 때마다 다음 코드 조각을 추가하여 Datadog으로 오류를 전달할 수 있습니다.

```brightscript
    try
        doSomethingThatMightThrowAnException()
    catch error
        m.global.datadogRumAgent.callfunc("addError", error)
    end try
```

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/ko/real_user_monitoring/setup/install/?platform=roku
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: https://docs.datadoghq.com/ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}