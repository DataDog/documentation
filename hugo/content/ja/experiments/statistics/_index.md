---
description: 実験結果を分析するための統計手法と指標。
title: 統計学
---
## 概要 {#overview}

Datadog Experiments は、リフトの推定、分析手法の選択、および実験結果が全ユーザー母集団にどのように反映されるかを理解するための統計ツールを提供します。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/experiments/statistics/analysis_methods" >}}分析手法: Datadog がリフト推定値と信頼区間を計算する方法を選択{{< /nextlink >}}
    {{< nextlink href="/experiments/statistics/cuped" >}}CUPED(Controlled-experiment Using Pre-Experiment Data): 実験前のデータを使用してメトリクスの分散を低減{{< /nextlink >}}
    {{< nextlink href="/experiments/statistics/minimum_detectable_effect" >}}最小検出可能効果: 統計的に有意な結果を得るために検出可能な最小の差を特定{{< /nextlink >}}
    {{< nextlink href="/experiments/statistics/multiple_testing_correction" >}}多重検定補正: 複数のメトリクスとバリアントにわたってファミリーワイズ誤り率を制御{{< /nextlink >}}
    {{< nextlink href="/experiments/statistics/global_lift" >}}グローバルリフト: 実験がユーザー母集団全体のメトリクスの合計に与える影響を推定{{< /nextlink >}}
    {{< nextlink href="/experiments/statistics/lift_and_interval_calculations" >}}リフトと区間の計算: 各分析手法のリフト推定値と区間を再現{{< /nextlink >}}
    {{< nextlink href="/experiments/statistics/expected_regret_and_evsi" >}}期待後悔と EVSI(標本情報の期待価値): ベイズ実験を停止するか、さらにデータを収集するかを判断{{< /nextlink >}}
{{< /whatsnext >}}