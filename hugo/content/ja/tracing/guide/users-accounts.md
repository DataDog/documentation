---
disable_toc: false
further_reading:
- link: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
  tag: ドキュメント
  text: RUM と APM の連携
- link: /standard-attributes/
  tag: ドキュメント
  text: 標準属性
- link: /product_analytics/profiles/
  tag: ドキュメント
  text: ユーザーおよびアカウントプロファイル
title: トレースにおけるユーザーおよびアカウント情報の設定と照会
---
## 概要 {#overview}

APM でユーザーとアカウントを可視化することで、パフォーマンスの問題やエラーの影響を受けているユーザーを把握できます。ユーザーおよびアカウント情報は、[Error Tracking issues][9] に表示されます。

トレースにユーザーおよびアカウントの識別子をタグ付けすることで、以下のことが可能になります。
- バックエンドのエラーやレイテンシーの問題によって、どのユーザーが影響を受けているかを追跡します。
- ユーザーまたはアカウントのセグメント別にパフォーマンスを分析します。
- 分散システム全体でユーザー固有の動作を監視します。

## スパンへのユーザーおよびアカウント情報のタグ付け {#tag-user-and-account-information-in-spans}

### RUM から {#from-rum}

すでに Real User Monitoring データを収集している場合は、ブラウザまたはモバイルアプリケーションからバックエンドトレースにユーザーおよびアカウント情報を伝播させることができます。

1. ブラウザアプリケーションで [`datadogRum.setUser()`][1] と [`datadogRum.setAccount()`][2] の API を使用して、ユーザーおよびアカウント情報を設定します。

2. RUM SDK の初期化で `allowedTracingUrls` を構成して、トレースの伝播を有効にします。詳細な設定手順については、[Connect RUM and Traces][3] を参照します。さらに、`propagateTraceBaggage` を `true` に設定すると、トレースコンテキストとともに [baggage][10] 内のユーザーおよびアカウントコンテキストがバックエンドトレースに自動的に伝播されます。

ユーザーおよびアカウント情報は、バックエンドで [`usr.id` と `account.id` の標準属性][4] に自動的に再マッピングされるため、すべてのトレースで一貫性が保たれます。標準属性を使用すると、すべてのサービス間で一貫してトレースデータをフィルタリングおよび検索できます。

### Datadog SDK から {#from-datadog-sdks}

RUM を使用していないバックエンドサービスやアプリケーションの場合は、Datadog SDK を使用して直接スパンにタグを付けることができます。

1. [スパンタグ付け API][5] (`set_tag`、`SetTag`、または `setTag`。使用する言語によって異なります) を使用して、`usr.id` および `account.id` 属性をスパンに追加します。

2. サービス境界を越えてユーザーおよびアカウント情報を伝播させるには、[バゲージを使用したトレースコンテキストの伝播][6] を使用します。

**例 (Python):**

```python
from ddtrace import tracer

# Tag the span with user and account information
span = tracer.current_root_span()
span.set_tag("usr.id", "user_123")
span.set_tag("account.id", "account_456")

# Set baggage to propagate across service boundaries
span.context.set_baggage_item("user.id", "user_123")
span.context.set_baggage_item("account.id", "account_456")
```

**注**: バゲージを通じてユーザーおよびアカウント情報を伝播させる場合、この情報は [サービスエントリスパン][11] にのみタグ付けされます。つまり、`usr.id` および `account.id` 属性は、分散トレース内の各サービスの最初のスパンに表示されます。

## ユーザーおよびアカウント情報によるトレースデータのクエリ {#query-trace-data-with-user-and-account-information}

スパンにユーザー ID やアカウント ID をタグ付けすることで詳細な分析が可能になり、バックエンドのエラーやレイテンシーがエンドユーザーにどのような影響を与えているかを可視化できます。

<div class="alert alert-info">
<a href="/product_analytics/profiles/">プロダクト分析のユーザーおよびアカウントプロファイル</a>の属性を使用してスパンデータをクエリし、トレース分析を強化します。この今後の機能に関心がある場合は、<a href="/help/">サポートまでお問い合わせください</a>。
</div>

#### APM Trace Explorer でのユーザーまたはアカウント別のトレースのフィルタリング {#filter-traces-by-user-or-account-in-the-apm-trace-explorer}

`usr.id` または `account.id` 属性を使用してトレースをクエリします: 

- 特定のユーザーまたはアカウントからのすべてのトレースを検索します: `@usr.id:user_123` または `@account.id:account_456`。
- 他のフィルターと組み合わせます: `@usr.id:user_123 service:checkout status:error`。

これにより、特定のユーザーやアカウントに影響を与える問題を調査し、分散システム全体でのエンドツーエンドのエクスペリエンスを把握できます。

#### エラーやレイテンシーの影響を最も受けているユーザーまたはアカウントの特定 {#identify-which-users-or-accounts-are-most-affected-by-errors-or-latency}

ユーザー全体のエラーパターンとレイテンシーの問題を分析し、ビジネスへの影響に基づいて修正の優先順位を付けます: 

- [Tag Analysis][17] を使用して、バックエンドサービスでのエラーや高いレイテンシーの影響を特に大きく受けているユーザーまたはアカウントを特定します。
- [Group queries][18] で `usr.id` または `account.id` を基準にクエリをグループ化し、ユーザーやアカウントごとのエラー率やレイテンシーのパーセンタイルを分析します。
- [Error Tracking issues][9] でユーザーやアカウントへの影響を直接確認し、本番環境での問題の範囲を把握します。

これにより、影響を受けたユーザー数やアカウントの重要度に基づいて、インシデント対応の優先順位を決定できます。

#### ユーザーやアカウントのセグメントに基づくモニターとアラートの作成 {#create-monitors-and-alerts-based-on-user-or-account-segments}

特定のユーザーセグメントでパフォーマンスが低下した際に通知する [APM モニター][19] を設定します: 

- プレミアムアカウント階層でフィルタリングされたエラー率モニターを作成します: `@account.id:premium_* status:error`。
- 重要なユーザーのレイテンシーが急増した場合にアラートを出します: `@usr.id:vip_user_* @duration:>5s`。
- 特定のアカウント ID に対してモニターを設定し、エンタープライズアカウントの SLA 遵守状況を監視します。

これにより、プロアクティブな監視が可能になり、価値の高いユーザーやアカウントで問題が発生した際に迅速に対応できるようになります。


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-user-information
[2]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=browser#set-account-information
[3]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[4]: /ja/standard-attributes/?search=usr.id
[5]: /ja/tracing/trace_collection/custom_instrumentation/
[6]: /ja/tracing/trace_collection/trace_context_propagation/#baggage
[7]: /ja/product_analytics/profiles/
[9]: /ja/error_tracking/explorer/
[10]: /ja/tracing/glossary/#baggage
[11]: /ja/glossary/#service-entry-span
[12]: /ja/help/
[13]: /ja/tracing/services/service_page/
[14]: /ja/tracing/services/resource_page/
[15]: /ja/tracing/trace_explorer/trace_view/
[16]: /ja/tracing/trace_explorer/
[17]: /ja/tracing/trace_explorer/tag_analysis/
[18]: /ja/tracing/trace_explorer/query_syntax/#trace-groups
[19]: /ja/monitors/types/apm/