---
aliases:
- /ja/real_user_monitoring/correlate_with_other_telemetry/
description: RUM(リアルユーザーモニタリング) イベントを他の Datadog 製品で収集されたテレメトリーと関連付ける方法を学びます。
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: ドキュメント
  text: 製品間の相関関係によるトラブルシューティングの簡素化
- link: https://www.datadoghq.com/blog/unify-apm-rum-datadog/
  tag: ブログ
  text: RUM イベントと APM(アプリケーションパフォーマンスモニタリング) テレメトリーを関連付けてフルスタックの可視性を実現
title: RUM と他のテレメトリーの関連付け
---
さまざまな Datadog 製品のデータを関連付けることで、ビジネスへの影響を推定し、数回のクリックで問題の根本原因を見つけるためのコンテキストが得られます。受信データ間の接続を設定して、エクスプローラーやダッシュボードでのピボットを容易にします。

## RUM と Agent Observability の関連付け {#correlate-rum-and-agent-observability}

RUM セッションと Agent Observability トレースを関連付けることで、フロントエンドのユーザー操作からバックエンドの AI 処理まで、Web アプリケーションが AI エージェントとどのようにやり取りしているかを確認できます。設定方法については、[Agent Observability と RUM の関連付け][4]を参照します。

## RUM とフロントエンドログの関連付け {#correlate-rum-and-frontend-logs}

ユーザーセッションやビューイベントから収集されたデータとログを関連付けることで、アプリケーションの動作に関するより深い洞察を得て、トラブルシューティングを簡素化できます。設定方法については、[RUM とフロントエンドログの関連付け][1]を参照します。

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="RUM アクション内のブラウザログ" style="width:100%;" >}}

## RUM と Synthetic テストの関連付け {#correlate-rum-and-synthetic-tests}

関連する RUM イベントを調査することで、Synthetic テストのデータを根本原因まで直接たどります。[RUM と Synthetic テストの関連付け][3]を使用して、Synthetic テストの可視性を向上させます。

{{< img src="synthetics/guide/rum_in_synthetics/sessions_details_panel.png" alt="セッション詳細サイドパネル" style="width:100%;" >}}

## RUM とトレースの関連付け {#correlate-rum-and-traces}

フロントエンドの RUM イベントとバックエンドのトレースを関連付けるには、[フロントエンドからバックエンドへのトレースの追跡][2]を参照します。

## さらに詳しく {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/logs/
[2]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[3]: /ja/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/synthetics/
[4]: /ja/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/llm_observability/