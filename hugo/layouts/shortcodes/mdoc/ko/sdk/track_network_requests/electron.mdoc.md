## 메인 프로세스 요청 {% #main-process-requests %}

Electron SDK는 `dd-trace-js`을 사용하고 구성하므로 추가 설정이 필요하지 않습니다. 메인 프로세스에서 이루어지는 네트워크 요청은 RUM 리소스로 수집되며 추적을 생성합니다. 메인 프로세스 리소스는 뷰에 연결되지 않습니다.

메인 프로세스 추적을 몇 개나 보관할지 제어하려면 [프런트엔드-백엔드 간 추적 기록][1]을 참조하세요.

## 렌더러 프로세스 요청 {% #renderer-process-requests %}

Browser SDK는 렌더러 프로세스에서 이루어지는 네트워크 요청을 수집합니다. [Browser SDK의 네트워크 요청 추적][2]을 참조하세요.

[1]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron
[2]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
