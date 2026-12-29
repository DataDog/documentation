---
description: 保持する RUM セッションを制御し、保持量に上限を設定し、当初保持されなかったセッションを復元する方法を学びます。
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/
  tag: ドキュメント
  text: メトリクスによる健全性の測定
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: ガイド
  text: 保持フィルターのベストプラクティス
title: 価値あるセッションの保持と復元
---
## 概要 {#overview}

RUM without Limits を使用すると、取り込まれたセッションの 100% に対するメトリクスの計算を維持しながら、保持フィルターとクォータを使用して、全トラフィックから保持するセッションを制御できます。Managed Archive はこれをさらに拡張し、取り込まれたすべてのセッションを保存することで、後で調査するために任意のセッションを復元できるようにします。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/" >}}
    <h3>Configure Retention Filters</h3>
    Choose which sessions Datadog retains.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/" >}}
    <h3>Control Volumes with Quotas</h3>
    Cap the number of sessions retained per day.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/recover_sessions_from_managed_archives/" >}}
    <h3>Recover Sessions from Managed Archive</h3>
    Store all ingested sessions and recover specific sessions when needed.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}