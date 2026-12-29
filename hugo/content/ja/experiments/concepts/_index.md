---
description: サブジェクト、エクスポージャー、ウェアハウスクエリ、実験の累積的な影響を設定するための主要概念
title: 概念
---
## 概要 {#overview}

これらのページでは、Experiments の基本概念であるサブジェクトのランダム化、外部でランダム化したデータの分析、ウェアハウスネイティブなクエリの最適化について説明します。また、実験全体にわたる累積的なインパクトを測定する方法や、ホールドアウトを用いてリリースされた変更の複合的な効果を測定する方法についても説明します。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/experiments/concepts/subject_types" >}}サブジェクトタイプ: Datadog が実験のランダム化とエクスポージャーとメトリクスの結合に使用する単位の設定{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/exposure_sql" >}}エクスポージャー SQL モデル: 独自のランダム化を利用するためのウェアハウスからのエクスポージャーデータの提供{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/identity_resolution" >}}識別子の解決: 異なる識別子で記録された実験のエクスポージャーとメトリクスの関連付け{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/sql_template_variables" >}}SQL テンプレート変数: ウェアハウスネイティブな実験パイプラインでスキャンするデータ量の削減{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/cumulative_impact" >}}累積インパクト: あるメトリクスを対象に実施した実験のノイズ調整済み効果の経時的な集計{{< /nextlink >}}
    {{< nextlink href="/experiments/holdouts" >}}実験のホールドアウト: リリースされた変更による複合的な効果の測定{{< /nextlink >}}
{{< /whatsnext >}}