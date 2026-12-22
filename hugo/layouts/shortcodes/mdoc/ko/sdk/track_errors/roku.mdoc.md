## 자동 오류 보고 {% #automated-error-reporting %}

RUM을 활성화하면 Roku SDK가 자동으로 충돌을 캡처하고 채널이 다음에 실행될 때 이를 보고합니다.

## 수동 오류 보고 {% #manual-error-reporting %}

작업 중 예외가 발생할 수 있는 경우 오류를 보고하려면 Datadog으로 전달하세요.

```text
try
    doSomethingThatMightThrowAnException()
catch error
    m.global.datadogRumAgent.callfunc("addError", error)
end try
```

Roku OS 13 이상에서는 각 스택 트레이스 프레임에 대한 파일 경로, 줄 번호, 코드 스니펫에 액세스할 수 있습니다. 이전 OS 버전의 제한 사항은 [Roku 충돌 보고 및 Error Tracking][1]을 참조하세요.

수집된 속성은 [수집 데이터][2]를 참조하세요.

## 디버그 기호를 업로드하여 난독화 해제된 스택 트레이스 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Roku SDK는 기호 업로드가 필요하지 않습니다. Roku OS 13 이상에서는 충돌 보고서와 오류에 각 스택 트레이스 프레임에 대한 파일 경로, 줄 번호, 코드 스니펫이 포함됩니다. 이전 Roku OS 버전에서는 스택 트레이스가 비어 있습니다. 자세한 내용은 [Roku 충돌 보고 및 Error Tracking][1]을 참조하세요.

[1]: /ko/error_tracking/frontend/mobile/roku/
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=roku#error-attributes
