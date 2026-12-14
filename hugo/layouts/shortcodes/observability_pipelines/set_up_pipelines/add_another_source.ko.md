파이프라인에 다른 소스 추가:

1. Sources 상자 하단에서 **Add another source**를 클릭합니다.
1. 드롭다운 메뉴에서 소스를 선택하고 설정합니다.

**참고**:

- 파이프라인당 총 10개의 소스를 추가할 수 있습니다.
- 파이프라인에 동일한 유형의 소스를 여러 개 추가하는 경우 [Secrets Management][101]를 사용해야 합니다. 예를 들어, 서로 다른 두 HTTP 클라이언트를 위해 HTTP Client 소스 두 개를 추가하는 경우 HTTP 클라이언트 엔드포인트 URL에 시크릿 식별자를 사용해야 합니다. 두 개의 서로 다른 HTTP 클라이언트 URI를 저장할 때는 기본 `SOURCE_HTTP_CLIENT_ENDPOINT_URL`를 사용할 수 없습니다.

[101]: /ko/observability_pipelines/configuration/secrets_management/
