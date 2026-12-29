Browser SDK의 기능 플래그 데이터 수집을 활성화하는 방법은 다음과 같습니다.

1. [RUM 브라우저 모니터링][1]을 설정합니다. Browser RUM SDK 버전 >= 4.25.0이 필요합니다.

기본적으로 기능 플래그 데이터는 보기 및 오류 이벤트에서 수집됩니다. 추가 이벤트 유형에서 기능 플래그 데이터를 수집하려면 `trackFeatureFlagsForEvents` 초기화 파라미터를 `vital`, `action`, `long_task` 또는 `resource`가 포함된 목록으로 설정하세요.

[1]: /ko/real_user_monitoring/setup/install/?platform=browser
