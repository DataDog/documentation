---
cascade:
  algolia:
    category: Guide
    rank: 20
    subcategory: Monitor Guides
description: Datadog 모니터링을 위한 모니터 모범 사례, 구성, 문제 해결 및 고급 사용 사례를 다루는 가이드입니다.
disable_toc: true
private: true
title: 모니터 가이드
---
{{< whatsnext desc="시작하기:" >}}
    {{< nextlink href="monitors/guide/monitor_best_practices" >}}모니터링 모범 사례{{< /nextlink >}}
    {{< nextlink href="monitors/guide/how-to-set-up-rbac-for-monitors" >}}모니터의 RBAC 설정 방법{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor_aggregators" >}}모니터 집계기{{< /nextlink >}}
    {{< nextlink href="monitors/guide/history_and_evaluation_graphs" >}}모니터 기록 및 평가 그래프{{< /nextlink >}}
    {{< nextlink href="monitors/guide/why-did-my-monitor-settings-change-not-take-effect" >}}모니터 설정 변경 사항이 적용되지 않음{{< /nextlink >}}
    {{< nextlink href="monitors/guide/recovery-thresholds" >}}복구 임계값{{< /nextlink >}}
    {{< nextlink href="monitors/guide/alert_aggregation" >}}경보 집계{{< /nextlink >}}
    {{< nextlink href="monitors/guide/notification-message-best-practices" >}}알림 메시지 모범 사례{{< /nextlink >}}
    {{< nextlink href="monitors/guide/baseline-monitors-and-bits-detection" >}}기준 모니터와 Bits Detection 비교{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="튜토리얼:" >}}
    {{< nextlink href="monitors/guide/create-cluster-alert" >}}메트릭 모니터에 대한 클러스터 경보 생성{{< /nextlink >}}
    {{< nextlink href="monitors/types/synthetic_monitoring" >}}Synthetic 테스트에서 모니터를 생성하는 방법{{< /nextlink >}}
    {{< nextlink href="monitors/guide/reduce-alert-flapping" >}}경보 플래핑 감소{{< /nextlink >}}
    {{< nextlink href="monitors/guide/clean_up_monitor_clutter" >}}모니터링 혼잡 정리{{< /nextlink >}}
    {{< nextlink href="monitors/guide/troubleshooting-monitor-alerts" >}}모니터 경보 문제 해결{{< /nextlink >}}
    {{< nextlink href="monitors/guide/troubleshooting-no-data" >}}모니터의 데이터 없음 문제 해결{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="모니터 구성:" >}}
    {{< nextlink href="monitors/guide/best-practices-for-live-process-monitoring" >}}라이브 프로세스 모니터링을 위한 모범 사례{{< /nextlink >}}
    {{< nextlink href="monitors/guide/non_static_thresholds" >}}비정적 임계값을 모니터링하는 방법{{< /nextlink >}}
    {{< nextlink href="monitors/guide/relative-thresholds" >}}상대 임계값{{< /nextlink >}}
    {{< nextlink href="monitors/guide/anomaly-monitor" >}}이상 탐지 모니터{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitoring-sparse-metrics" >}}희소 메트릭 모니터링{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor-arithmetic-and-sparse-metrics" >}}모니터 연산과 희소 메트릭{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitoring-available-disk-space" >}}사용 가능한 디스크 공간 모니터링{{< /nextlink >}}
    {{< nextlink href="monitors/guide/adjusting-no-data-alerts-for-metric-monitors" >}}메트릭 모니터에 대한 '데이터 없음' 경보 조정{{< /nextlink >}}
    {{< nextlink href="monitors/guide/how-to-update-anomaly-monitor-timezone" >}}현지 시간대를 고려하도록 이상 탐지 모니터를 업데이트하는 방법{{< /nextlink >}}
    {{< nextlink href="/monitors/guide/custom_schedules" >}}사용자 지정 일정을 추가하여 모니터 평가 빈도 사용자 지정{{< /nextlink >}}
    {{< nextlink href="monitors/guide/as-count-in-monitor-evaluations" >}}as_count() monitor evaluations{{< /nextlink >}}
    {{< nextlink href="monitors/guide/template-variable-evaluation" >}}템플릿 변수 평가{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="가동 중지:" >}}
    {{< nextlink href="/monitors/guide/scoping_downtimes" >}}가동 중지 범위 지정{{< /nextlink >}}
    {{< nextlink href="monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime" >}}가동 중지 중이었던 모니터의 경보 방지{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="API:" >}}
    {{< nextlink href="monitors/guide/monitor_api_options" >}}모니터 API 옵션{{< /nextlink >}}
    {{< nextlink href="monitors/guide/on_missing_data" >}}On Missing Data 구성으로 마이그레이션하기{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="사용 사례별:" >}}
    {{< nextlink href="monitors/guide/alert-on-no-change-in-value" >}}값이 변경되지 않을 때 경보{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor-for-value-within-a-range" >}}범위 모니터링{{< /nextlink >}}
    {{< nextlink href="monitors/guide/set-up-an-alert-for-when-a-specific-tag-stops-reporting" >}}특정 태그가 보고를 중단할 때 경보 설정{{< /nextlink >}}
    {{< nextlink href="monitors/guide/monitor-ephemeral-servers-for-reboots" >}}임시 서버의 재부팅 모니터링{{< /nextlink >}}
    {{< nextlink href="monitors/guide/integrate-monitors-with-statuspage" >}}모니터와 Statuspage 통합{{< /nextlink >}}
    {{< nextlink href="monitors/guide/github_gating" >}}Datadog 모니터를 GitHub Actions 배포의 승인 조건으로 사용{{< /nextlink >}}
    {{< nextlink href="monitors/guide/add-a-minimum-request-threshold-for-error-rate-alerts" >}}오류율 경보에 최소 요청 임계값 추가{{< /nextlink >}}
    {{< nextlink href="monitors/guide/composite_use_cases" >}}복합 조건 모니터 사용 사례{{< /nextlink >}}
{{< /whatsnext >}}