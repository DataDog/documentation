---
description: RUM 이벤트에 사용자 지정 컨텍스트와 속성을 추가하여 코드 수준 정보를 바탕으로 관찰된 사용자 행동을 필터링하고 그룹화하세요.
further_reading:
- link: /real_user_monitoring/setup/data_collected/
  tag: 설명서
  text: RUM SDK가 수집한 데이터
title: RUM 데이터 보강
---
## 개요 {#overview}

RUM SDK는 뷰, 액션, 오류, 네트워크 요청과 같은 이벤트를 자동으로 수집합니다. 사용자 지정 컨텍스트를 추가하여 플랜 유형, 사용자, 백엔드 서비스 등 애플리케이션 고유의 정보를 기준으로 이러한 이벤트를 필터링하고 그룹화하세요.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/add_custom_context/" >}}
    <h3>Add Custom Context</h3>
    Add custom attributes to your RUM events.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_user_ids/" >}}
    <h3>Track Users and Accounts</h3>
    Add user and account information to your RUM sessions.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/" >}}
    <h3>Modify or Drop RUM Events Client-Side</h3>
    Modify attributes on RUM events or drop them entirely before they're sent to Datadog.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/" >}}
    <h3>Track Navigation Across Web Views</h3>
    Track users across web and native components in hybrid mobile applications.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/" >}}
    <h3>Track Frontend-to-Backend Traces</h3>
    Connect frontend RUM data with backend APM traces for end-to-end visibility.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/" >}}
    <h3>Collect Frontend Profiles</h3>
    Use profiling with RUM to understand application performance issues affecting user experience.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_feature_flags/" >}}
    <h3>Track Feature Flags</h3>
    Track feature flag usage and performance impact in RUM to maintain release safety.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/define_view_owners/" >}}
    <h3>Define View Owners</h3>
    Use view-based ownership to filter event data for views your team owns.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/enrich_rum_data/enable_geoip_enrichment/" >}}
    <h3>Enable GeoIP Enrichment</h3>
    Control whether Datadog collects client IP and geolocation data for RUM events.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}