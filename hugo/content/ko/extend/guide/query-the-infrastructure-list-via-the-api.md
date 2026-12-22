---
aliases:
- /ko/developers/faq/query-the-infrastructure-list-via-the-api
- /ko/developers/guide/query-the-infrastructure-list-via-the-api/
title: API를 사용하여 Infrastructure 목록 쿼리하기
---
고급 Datadog 사용자라면 [API][1]를 사용하여 인프라에 관한 일반 데이터, 즉 [인프라 목록][2]이나 [호스트 맵][3]에서 찾을 수 있는 데이터를 쿼리하고 싶을 수 있습니다. [api/v1/hosts][4] 엔드포인트에 API GET 요청을 보내면 됩니다.

## 예시 {#examples}

예를 들어, `env:prod` 및 `role:elasticsearch` 태그를 포함하는 모든 호스트에서 일반 데이터를 쿼리하려면 `tag:` 접두사를 사용하여 정확히 일치하도록 설정합니다. Python의 `requests` 라이브러리를 사용하여 다음 API 호출을 수행할 수 있습니다.

```python
import requests
s = requests.session()
s.params = {
  'api_key': '<DATADOG_API_KEY>',
  'application_key': '<YOUR_APPLICATION_KEY>',
  'filter': 'tag:env:prod,tag:role:elasticsearch'
}
infra_link = 'https://app.datadoghq.com/api/v1/hosts'
infra_content = s.request(
  method='GET', url=infra_link, params=s.params
).json()
```

인프라의 모든 호스트를 반복하려면 다음을 사용합니다.

```python
import requests
def iterate_all_hosts():
  s = requests.session()
  s.params = {
    'api_key': '<DATADOG_API_KEY>',
    'application_key': '<YOUR_APPLICATION_KEY>',
    'include_muted_hosts_data': False,
    'include_hosts_metadata': False,
    'start': 0
  }
  infra_link = 'https://app.datadoghq.com/api/v1/hosts?count=1000'
  while True:
    response = s.request(method='GET', url=infra_link, params=s.params).json()
    for host in response['host_list']:
        yield host
    if response['total_returned'] == 0:
        return
    s.params['start'] += response['total_returned']

for host in iterate_all_hosts():
    print(host['host_name'])
```

## 필터 구문 {#filter-syntax}

`filter` 매개변수는 공백이나 쉼표로 구분된 하나 이상의 용어를 사용합니다. 호스트는 모든 용어와 일치해야 합니다.

| 용어 | 일치 항목 | 예시 |
|---|---|---|
| `<text>` | 호스트 이름, 별칭, 태그, 앱 및 Agent 메타데이터와 부분적으로 일치하며 대소문자를 구분하지 않습니다. 3자 미만의 텍스트는 해당 텍스트와 정확히 일치하는 필드에만 일치합니다. | `web-prod` |
| `tag:<key>:<value>` | 해당 태그를 정확히 가진 호스트 | `tag:env:prod` |
| `field:apps:<app>` | 해당 앱을 실행 중인 호스트 | `field:apps:nginx` |
| `field:metadata_platform:<value>` | 해당 플랫폼을 사용하는 호스트. 동일한 구문이 `metadata_agent_version`, `metadata_machine`, `metadata_processor`에도 작동하며, 예를 들어 `field:metadata_machine:<value>`와 같습니다. | `field:metadata_platform:linux` |
| `exists:tag:<key>` | 해당 키를 가진 태그가 있는 호스트 | `exists:tag:team` |
| `exists:field:<field>` | 해당 필드에 비어 있지 않은 값이 있는 호스트 | `exists:field:metadata_platform` |
| `!<term>` | 해당 용어와 일치하는 호스트 제외 | `!tag:env:staging` |

필터는 `AND`, `OR`, `NOT` 키워드나 `*` 와일드카드를 지원하지 않습니다. 단일 호스트를 조회하려면 전체 호스트 이름으로 필터링하고 응답에서 `name`, `host_name`, `aliases`을 확인합니다. 일치하는 항목이 없는 검색은 `404`가 아닌 빈 `host_list`를 반환합니다.

[1]: /ko/api/
[2]: https://app.datadoghq.com/infrastructure
[3]: https://app.datadoghq.com/infrastructure/map
[4]: https://docs.datadoghq.com/ko/api/v1/hosts/