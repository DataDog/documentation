데이터베이스에는 종종 방대한 양의 과거 기록, 감사 기록 또는 운영 기록이 포함되어 있습니다. 많은 레거시, 전사적 자원 관리(ERP) 및 IoT 기반 시스템의 경우, 이러한 데이터베이스는 중요한 정보를 위한 저장 계층 역할을 합니다. Teams는 모니터링과 알림, 선호하는 로깅 또는 보안 도구에서 대시보드를 생성하는 데 이러한 레코드에 의존하는 경우가 많습니다.

Observability Pipelines {{ .Get "source" }} 소스{{ if eq (.Get "source") "MySQL" }} (Amazon RDS 및 Amazon Aurora 포함){{ end }}를 사용하면 데이터베이스에 연결하여 Observability Pipelines에서 레코드 데이터를 쿼리하고 처리하며, 데이터베이스 레코드로 저장된 로그 이벤트를 라우팅할 수 있습니다.

**참고**: Observability Pipelines Worker는 지원되는 데이터베이스에 대해 읽기 전용 SQL 쿼리만 실행할 수 있습니다.
