---
aliases:
- /ja/real_user_monitoring/ai_investigations/
- /ja/real_user_monitoring/bits_ai/
description: RUM の Bits Investigation と Bits Chat を使用して、アプリケーションのパフォーマンスを最適化し、リグレッションの根本原因を特定し、フロントエンドに関する質問をします。
further_reading:
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigation
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
- link: /real_user_monitoring/track_critical_operations/
  tag: ドキュメント
  text: オペレーション監視
title: AIによるトラブルシューティング
---
## 概要 {#overview}

Real User Monitoring (RUM) は [Bits AI][1] と統合されています。RUM から [Bits Investigations][2] を開始し、任意の RUM ページで [Bits Chat][3] を使用できます。RUM は、Core Web Vitals、ビューの読み込みタイムライン、オペレーションの健全性、セッションレベルのシグナルなど、フロントエンド固有のコンテキストを Bits に提供します。Bits はそのコンテキストを、APM トレース、ログ、プロファイル、ソースコードなどの他のテレメトリと関連付け、根本原因を特定します。

これらの調査は Bits Investigation 上で実行されるため、RUM から開始した調査はすべて [Bits Investigations list][4] に保存され、チームと共有でき、過去のフィードバックが考慮され、修正を生成するために [Bits Code][5] に送信することもできます。

RUM で Bits を使用する方法は 3 つあります。

| ユースケース | 説明 | Bits の機能 |
|---|---|---|
| [パフォーマンスの最適化][6] | アプリケーションのパフォーマンスに影響を与える潜在的な問題に関する推奨事項を取得し、それらの問題について調査を開始します。| Bits Investigation |
| [リグレッションとアラートの調査][7] | パフォーマンスメトリクスの異常を調査するか、アラートを発しているモニターで自動調査を有効にします。| Bits Investigation |
| [質問をしてタスクを完了する][8] | `Why is this view slow?` や `Which pages have the worst INP?` など、任意の RUM ページで質問し、Bits に代わりに対応してもらえます。| Bits Chat |

## 前提条件 {#prerequisites}

- 組織で Bits AI を有効にする必要があります。
- Bits Investigation を開始するには、**Bits Investigations Write** 権限が必要です。詳細については、[Configure Bits Investigation][9] を参照します。
- コードレベルの調査結果を取得するには、GitHub との [Source Code Integration][10] をセットアップします。
- Bits がフロントエンドの問題をバックエンドサービスに関連付けられるように、[RUM と APM トレースを関連付け][11]ます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/
[2]: /ja/bits_ai/bits_investigation/
[3]: /ja/bits_ai/bits_chat/
[4]: https://app.datadoghq.com/bits-ai/investigations
[5]: /ja/bits_ai/bits_code/
[6]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/
[7]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/investigate_regressions/
[8]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[9]: /ja/bits_ai/bits_investigation/configure/
[10]: /ja/source_code/
[11]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/