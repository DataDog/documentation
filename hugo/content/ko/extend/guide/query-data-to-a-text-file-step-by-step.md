---
aliases:
- /ko/developers/faq/query-data-to-a-text-file-step-by-step
- /ko/developers/guide/query-data-to-a-text-file-step-by-step/
title: 텍스트 파일로 데이터 쿼리하는 단계별 방법
---
이 문서에서는 Datadog API를 최대한 활용하기 위한 환경 설정 방법을 설명하며, [Datadog 공개 API][1]를 사용해 이벤트, 메트릭, 모니터를 로컬 파일로 가져오거나 로컬 파일에서 푸시하는 방법을 다룹니다.

전제 조건: 로컬 호스트에 Python 및 `pip`가 설치되어 있어야 합니다. Windows 사용자는 [Windows에 Python 2 설치][2]를 참조하세요.

1. 터미널을 엽니다.
2. 디렉터리 확인: macOS에서는 `pwd`, Windows에서는 `dir`.
3. 새 폴더 생성: `mkdir <NAME_OF_THE_FOLDER>`.
4. 폴더로 이동: `cd <NAME_OF_THE_FOLDER>`.
5. [api_query_data.py][3] 스크립트를 3단계에서 생성한 폴더로 다운로드하고 편집합니다.
   1. [Datadog API 및 앱 키][4]를 사용하여 `<YOUR_DD_API_KEY>` 및 `<YOUR_DD_APP_KEY>`의 값을 바꿉니다.
   1. `system.cpu.idle`를 가져오려는 메트릭으로 바꿉니다. 메트릭 목록은 [Datadog Metrics Catalog][5]에 표시됩니다.
   1. 선택적으로 데이터를 필터링할 호스트로 `*`의 값을 바꿉니다. 호스트 목록은 [Datadog Infrastructure List][6]에 표시됩니다.
   1. 선택적으로 데이터를 수집할 시간 범위를 변경합니다. 현재 설정은 3600초(1시간)입니다. **참고**: 너무 자주 실행하면 [Datadog API 제한][7]에 도달할 수 있습니다.
   1. 파일을 저장하고 위치를 확인합니다.

위 작업이 완료되면 다음 단계를 진행합니다.

1. Python 패키지를 설치할 가상 환경을 만드는 것이 모범 사례입니다. 가상 환경 관리자 중 하나는 [virtualenv][8]입니다.
2. 이전에 생성한 디렉터리에서 `virtualenv venv`를 실행하여 새 가상 환경을 만듭니다.
3. `source venv/bin/activate` (Mac/Linux) 또는 `> \path\to\env\Scripts\activate` (Windows)를 실행하여 환경을 활성화합니다.
4. `pip install datadog`를 실행하여 [Datadog API 패키지][9]를 설치합니다. 이를 통해 Python 파일이 Datadog API와 상호 작용할 수 있습니다.
5. 터미널에서 스크립트 실행: `python api_query_data.py`.

성공하면 데이터가 터미널에 표시되고 폴더에 `out.txt`라는 이름의 파일이 생성됩니다.

[Datadog API 문서][1]에서 추가 예제를 확인하세요.

[1]: /ko/api/
[2]: http://docs.python-guide.org/en/latest/starting/install/win
[3]: /ko/resources/python/api_query_data.py
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://app.datadoghq.com/metric/catalog
[6]: https://app.datadoghq.com/infrastructure
[7]: /ko/api/latest/rate-limits/
[8]: https://virtualenv.pypa.io/en/stable
[9]: https://pypi.org/project/datadog