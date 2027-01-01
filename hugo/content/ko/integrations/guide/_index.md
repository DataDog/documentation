---
aliases:
- /ko/integrations/guide/servicenow-service-graph-connector-setup/
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: Integrations Guides
disable_toc: true
private: true
title: 통합 지침
---
{{< header-list header="일반 가이드" >}}
    {{< nextlink href="integrations/guide/requests" tag=" documentation" >}}Datadog 통합 요청{{< /nextlink >}}
    {{< nextlink href="/integrations/guide/reference-tables/" tag=" Documentation" >}}참조 테이블을 사용하여 커스텀 메타데이터 추가{{< /nextlink >}}
    {{< nextlink href="source_code" tag=" Documentation" >}}Datadog Source Code Integration{{< /nextlink >}}
    {{< nextlink href="integrations/guide/high_availability" tag=" Documentation" >}}Datadog Agent의 고가용성(HA) 지원{{< /nextlink >}}
    {{< nextlink href="integrations/guide/cloud-metric-delay" tag=" cloud" >}}클라우드 메트릭 지연{{< /nextlink >}}
    {{< nextlink href="integrations/guide/add-event-log-files-to-the-win32-ntlogevent-wmi-class" tag=" Windows" >}}`Win32_NTLogEvent` WMI 클래스에 이벤트 로그 파일 추가{{< /nextlink >}}
    {{< nextlink href="integrations/guide/retrieving-wmi-metrics" tag=" Windows" >}}WMI 메트릭 검색{{< /nextlink >}}
    {{< nextlink href="integrations/guide/mongo-custom-query-collection" tag=" MongoDB" >}}MongoDB 커스텀 메트릭 수집{{< /nextlink >}}
    {{< nextlink href="integrations/guide/prometheus-metrics" tag=" Prometheus" >}}Prometheus 메트릭을 Datadog 메트릭에 매핑{{< /nextlink >}}
    {{< nextlink href="integrations/guide/prometheus-host-collection" tag=" Prometheus" >}}호스트에서 Prometheus 및 OpenMetrics 메트릭 수집{{< /nextlink >}}
    {{< nextlink href="integrations/guide/freshservice-tickets-using-webhooks" tag=" Webhooks" >}}Webhooks를 사용하는 Freshservice 티켓{{< /nextlink >}}
    {{< nextlink href="integrations/guide/hadoop-distributed-file-system-hdfs-integration-error" tag=" Hadoop" >}}Hadoop 분산 파일 시스템(HDFS) 통합 오류{{< /nextlink >}}
    {{< nextlink href="integrations/guide/hcp-consul" tag=" Consul" >}}Datadog으로 HCP Consul 모니터링{{< /nextlink >}}
    {{< nextlink href="integrations/guide/agent-failed-to-retrieve-rmiserver-stub" tag=" kafka" >}}Agent 가 RMIServer 스텁 가져오기에 실패할 경우{{< /nextlink >}}
    {{< nextlink href="integrations/guide/send-tcp-udp-host-metrics-to-the-datadog-api/" tag=" network" >}}Datadog API에 TCP/UDP 호스트 메트릭 전송{{< /nextlink >}}
    {{< nextlink href="integrations/guide/snmp-commonly-used-compatible-oids/" tag=" snmp" >}}일반적으로 사용하는 SNMP 및 호환되는 OID{{< /nextlink >}}
    {{< nextlink href="integrations/guide/versions-for-openmetrics-based-integrations" tag=" openmetrics" >}}OpenMetrics 기반 통합을 위한 버전 관리{{< /nextlink >}}
    {{< nextlink href="integrations/guide/cloud-foundry-setup" tag=" pivotal cloud foundry" >}}Pivotal Cloud Foundry 수동 설정{{< /nextlink >}}
    {{< nextlink href="integrations/guide/application-monitoring-vmware-tanzu" tag=" VMWare Tanzu" >}}VMware Tanzu용 Datadog Application Monitoring{{< /nextlink >}}
    {{< nextlink href="integrations/guide/cluster-monitoring-vmware-tanzu" tag=" VMWare Tanzu" >}}VMware Tanzu용 Datadog Cluster Monitoring{{< /nextlink >}}
    {{< nextlink href="integrations/guide/fips-integrations" tag=" fips" >}}FIPS Verified Agent Integrations{{< /nextlink >}}
    {{< nextlink href="integrations/guide/microsoft_teams_troubleshooting" tag=" Microsoft Teams" >}}Microsoft Teams 문제 해결{{< /nextlink >}}
    {{< nextlink href="integrations/guide/microsoft_teams_migrate_legacy_connectors" tag=" Microsoft Teams" >}}Microsoft Teams의 Office 365 커넥터에서 마이그레이션{{< /nextlink >}}
    {{< nextlink href="integrations/guide/slack-actions" tag=" Slack" >}}인시던트, On-Call, 모니터, 대시보드, 워크플로 및 계정을 위한 Slack Actions{{< /nextlink >}}
    {{< nextlink href="integrations/guide/slack-message-storage" tag=" Slack" >}}Slack 메시지 저장소{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="AWS 가이드" >}}
    {{< nextlink href="getting_started/integrations/aws/" tag=" AWS" >}}CloudFormation을 사용한 AWS 통합 자동 설정{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-agent-installation" tag=" AWS" >}}AWS 통합을 통해 Datadog 계측 설치{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-agent-installation-technical-reference" tag=" AWS" >}}AWS 통합 계측 기술 참조{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-terraform-setup" tag=" AWS" >}}Terraform을 사용한 AWS 통합 자동 설정{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-organizations-setup" tag=" AWS" >}}AWS Organizations용 다계정 AWS 통합 설정{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-manual-setup" tag=" AWS" >}}AWS 통합 수동 설정{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-integration-troubleshooting" tag=" AWS" >}}AWS 통합 문제 해결하기{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-metric-name-filters" tag=" AWS" >}}API를 사용하여 AWS 메트릭 이름 필터 구성{{< /nextlink >}}
    {{< nextlink href="integrations/guide/monitor-your-aws-billing-details" tag=" AWS" >}}AWS 청구 상세 내용 모니터링{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-asg-spot-assessment" tag=" AWS" >}}Spot 마이그레이션을 위한 AWS Auto Scaling 그룹 평가{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-service-quotas" tag=" AWS" >}}AWS 서비스 할당량 모니터링{{< /nextlink >}}
    {{< nextlink href="integrations/guide/error-datadog-not-authorized-sts-assume-role" tag=" AWS" >}}오류: Datadog은 sts:AssumeRole을 수행할 권한이 없음{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose" tag=" AWS" >}}Amazon Data Firehose를 사용한 AWS CloudWatch Metric Streams{{< /nextlink >}}
    {{< nextlink href="integrations/guide/amazon_cloudformation" tag=" AWS" >}}Amazon CloudFormation 사용{{< /nextlink >}}
    {{< nextlink href="integrations/guide/events-from-sns-emails" tag=" AWS" >}}Amazon SNS 이메일에서 Datadog 이벤트 생성{{< /nextlink >}}
    {{< nextlink href="integrations/guide/aws-integration-and-cloudwatch-faq" tag=" AWS" >}}AWS 통합 및 CloudWatch FAQ{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="AWS Marketplace 가이드:" >}}
    {{< nextlink href="integrations/guide/aws-marketplace-datadog-trial" tag=" AWS Marketplace" >}}AWS Marketplace Datadog 체험판 설정{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="Azure 가이드:" >}}
    {{< nextlink href="integrations/guide/azure-integrations" tag=" Azure" >}}Azure Integrations{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-advanced-configuration" tag=" Azure" >}}Azure 고급 구성{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-native-integration" tag=" Azure" >}}Azure 네이티브 통합{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-cloud-adoption-framework" tag=" Azure" >}}Datadog을 사용한 Azure 클라우드 도입 프레임워크{{< /nextlink >}}
    {{< nextlink href="integrations/guide/azure-graph-api-permissions" tag=" Azure" >}}Azure 모니터링용 Microsoft Graph API 권한{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="Google Cloud 가이드" >}}
    {{< nextlink href="integrations/guide/gcp-metric-discrepancy" tag=" gcp" >}}Google Cloud 메트릭 불일치{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="Alibaba Cloud 가이드" >}}
    {{< nextlink href="integrations/guide/alibaba-cloud-integration-troubleshooting" tag="Alibaba Cloud" >}}Alibaba Cloud 통합 문제 해결하기{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="OCI 가이드" >}}
    {{< nextlink href="integrations/guide/oci-integration-troubleshooting" tag=" oci" >}}OCI 통합 문제 해결{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="JMX 가이드" >}}
    {{< nextlink href="integrations/guide/running-jmx-commands-in-windows" tag=" jmx" >}}Windows에서 JMX 명령 실행{{< /nextlink >}}
    {{< nextlink href="integrations/guide/collecting-composite-type-jmx-attributes" tag=" jmx" >}}복합 유형 JMX 속성 수집{{< /nextlink >}}
    {{< nextlink href="integrations/guide/use-bean-regexes-to-filter-your-jmx-metrics-and-supply-additional-tags" tag=" jmx" >}}Bean 정규식을 사용한 JMX 메트릭 필터링 및 추가 태그 제공{{< /nextlink >}}
    {{< nextlink href="integrations/guide/jmx_integrations/" tag=" jmx" >}}어떤 통합이 Jmxfetch를 사용하나요?{{< /nextlink >}}
    {{< nextlink href="integrations/guide/jmxfetch-fips/" tag=" jmx" >}}JMXFetch FIPS-140 모드{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="ServiceNow 가이드" >}}
   {{< nextlink href="integrations/guide/servicenow-itom-itsm-setup" >}}ServiceNow ITOM 및 ITSM 설정{{< /nextlink >}}
   {{< nextlink href="integrations/guide/servicenow-cmdb-enrichment-setup" >}}ServiceNow CMDB Enrichment 설정{{< /nextlink >}}
{{< /header-list >}}

{{< header-list header="데이터베이스 가이드" >}}
    {{< nextlink href="integrations/guide/collect-more-metrics-from-the-sql-server-integration" tag=" SQL Server" >}}SQL Server 통합에서 메트릭을 더 수집하는 방법{{< /nextlink >}}
    {{< nextlink href="integrations/guide/collect-sql-server-custom-metrics" tag=" SQL Server" >}}SQL Server 커스텀 메트릭 수집{{< /nextlink >}}
    {{< nextlink href="integrations/guide/use-wmi-to-collect-more-sql-server-performance-metrics" tag=" SQL Server" >}}WMI를 사용하여 더 많은 SQL Server 성능 메트릭 수집{{< /nextlink >}}
    {{< nextlink href="integrations/guide/connection-issues-with-the-sql-server-integration" tag=" SQL Server" >}}SQL Server 통합 연결 문제{{< /nextlink >}}
    {{< nextlink href="integrations/guide/mysql-custom-queries" tag=" MySQL" >}}MySQL 커스텀 쿼리{{< /nextlink >}}
    {{< nextlink href="integrations/guide/oracle-check-upgrade-7.50.1" tag=" Oracle" >}}Agent 7.50.1+에서 Oracle 통합 구성{{< /nextlink >}}
    {{< nextlink href="integrations/guide/deprecated-oracle-integration" tag=" Oracle" >}}Agent 7.50.1 이전 버전에서 Oracle 통합 구성{{< /nextlink >}}
{{< /header-list >}}