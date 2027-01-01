---
description: 대상, 노출, 웨어하우스 쿼리 및 누적 실험 영향을 구성하기 위한 핵심 개념
title: 개념
---
## 개요 {#overview}

이 페이지에서는 Experiments의 기본 개념인 대상 무작위화, 외부 무작위화를 통한 분석, 웨어하우스 네이티브 쿼리 최적화에 대해 다룹니다. 또한 실험 전반에 걸친 누적 영향과 배포된 변경 사항의 결합 효과를 홀드아웃으로 측정하는 방법을 설명합니다.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/experiments/concepts/subject_types" >}}대상 유형: Datadog이 실험을 무작위화하고 노출을 메트릭에 결합하는 데 사용하는 단위를 구성합니다.{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/exposure_sql" >}}노출 SQL 모델: 자체 무작위화를 위해 웨어하우스에서 노출 데이터를 제공합니다.{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/identity_resolution" >}}식별자 확인: 서로 다른 식별자로 기록된 실험 노출과 메트릭을 연결합니다.{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/sql_template_variables" >}}SQL 템플릿 변수: 웨어하우스 네이티브 실험 파이프라인에서 스캔되는 데이터를 줄입니다.{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/cumulative_impact" >}}누적 영향: 시간이 지남에 따라 메트릭에 대해 실행된 실험의 노이즈 조정 효과를 집계합니다.{{< /nextlink >}}
    {{< nextlink href="/experiments/holdouts" >}}실험 홀드아웃: 릴리스된 변경 사항의 결합 효과를 측정합니다.{{< /nextlink >}}
{{< /whatsnext >}}