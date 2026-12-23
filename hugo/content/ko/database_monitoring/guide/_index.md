---
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: Database Monitoring Guides
disable_toc: true
private: true
title: Database Monitoring 가이드
---
{{< whatsnext desc="일반 가이드:" >}}
    {{< nextlink href="database_monitoring/guide/tag_database_statements" >}}데이터베이스 문 태그 지정{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/managed_authentication" >}}관리형 인증을 통한 연결{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/aurora_autodiscovery" >}}Amazon Aurora DB 클러스터에 대하여 Database Monitoring 구성{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/rds_autodiscovery" >}}Amazon RDS DB 인스턴스에 대하여 Database Monitoring 구성{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/rds_autodiscovery_terraform" >}}Terraform을 사용한 RDS Autodiscovery 기반 Database Monitoring 설정{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/database_identifier" >}}데이터베이스 식별자 지정{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/build_apps_with_dbm_api" >}}Database Monitoring API를 사용한 애플리케이션 빌드{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="SQL Server 가이드:" >}}
    {{< nextlink href="database_monitoring/guide/sql_alwayson" >}}SQL Server AlwaysOn 가용성 그룹 탐색{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/sql_deadlock" >}}SQL Server에서 교착 상태 모니터링 구성{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/sql_extended_events" >}}SQL Server에서 쿼리 완료 및 쿼리 오류 수집 구성{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/parameterized_queries" >}}Database Monitoring을 사용한 SQL 쿼리 매개변수 값 캡처{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/sql_real_execution_plans" >}}SQL Server에서 실제 실행 계획 수집{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="PostgreSQL 가이드:" >}}
    {{< nextlink href="database_monitoring/guide/pg15_upgrade" >}}PostgreSQL 15 이상으로 업그레이드{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="ClickHouse 가이드:" >}}
    {{< nextlink href="database_monitoring/setup_clickhouse" >}}ClickHouse용 Database Monitoring 설정{{< /nextlink >}}
    {{< nextlink href="database_monitoring/guide/clickhouse_agent_upgrade" >}}7.84 이전 Agent 버전에서 ClickHouse 통합 업그레이드{{< /nextlink >}}
{{< /whatsnext >}}