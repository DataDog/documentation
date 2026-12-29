<!--
This partial contains advanced configuration instructions for the Unity SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

아직 RUM용 Datadog Unity SDK를 설정하지 않았다면, [인앱 설정 지침][1]을 따르거나 [RUM Unity 설정 문서][2]를 참조하세요.

## 고급 초기화 옵션 {% #advanced-initialization-options %}

`Custom Endpoint`
: 선택 사항  
**유형**: 문자열  
**기본값**: `undefined`  
기본 Datadog 엔드포인트 대신 사용자 지정 엔드포인트로 데이터를 전송합니다. 이는 사용자 지정 서버를 통해 데이터를 프록시하는 데 유용합니다.

`SDK Verbosity`
: 선택 사항  
**유형**: Enum  
**기본값**: `Warn`  
Datadog SDK가 출력해야 하는 디버깅 정보 수준입니다. 수준이 높을수록 더 많은 정보가 출력됩니다. 이 옵션은 무언가가 예상대로 작동하지 않을 때 SDK로부터 디버깅 정보를 얻거나, 콘솔 로그에서 SDK 관련 디버깅 항목을 제거하는 데 유용합니다.

`Telemetry Sample Rate`
: 선택 사항  
**유형**: Double  
**기본값**: `20`  
Datadog이 내부 텔레메트리 데이터를 전송하는 비율(퍼센트)입니다. 값이 100이면 모든 텔레메트리 데이터가 샘플링되어 Datadog으로 전송됩니다.

## RUM 데이터 보강 {% #enrich-rum-data %}

RUM 이벤트에 사용자 지정 컨텍스트, 사용자 정보 등을 추가하려면 [RUM 데이터 보강][3]을 참조하세요.

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ko/real_user_monitoring/setup/install/?platform=unity
[3]: /ko/real_user_monitoring/enrich_rum_data/
