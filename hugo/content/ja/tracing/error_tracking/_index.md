---
algolia:
  tags:
  - error tracking
description: バックエンドサービスから収集されたエラーを検索および管理する方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/service-page/
  tag: ブログ
  text: サービステレメトリ、Error Tracking、SLO(サービスレベル目標) などを一元的に確認します
- link: /tracing/trace_explorer/trace_view/
  tag: ドキュメント
  text: Trace Explorer について学ぶ
- link: /tracing/error_tracking/explorer
  tag: ドキュメント
  text: Error Tracking Explorer について学ぶ
- link: /monitors/types/error_tracking/
  tag: ドキュメント
  text: Error Tracking モニターを作成する
- link: https://learn.datadoghq.com/courses/apm-error-tracking-bits-code
  tag: Learning Center
  text: Bits Code を使用した APM(アプリケーションパフォーマンスモニタリング) Error Tracking
title: バックエンドサービス向け Error Tracking
---
## 概要 {#overview}

{{< img src="error_tracking/error-tracking-overview-3.png" alt="Error Tracking Explorer の問題の詳細" style="width:100%;" >}}

{{% error-tracking-description %}}

## セットアップ {#setup}

Error Tracking は、APM でサポートされているすべての言語で利用できます。追加の SDK(ソフトウェア開発キット) や構成の変更は必要ありません。

必要に応じて、スタックトレースにコードスニペットを表示するには、[GitHub インテグレーション][4]をセットアップします。

{{< img src="tracing/error_tracking/inline_code_snippet_2.png" alt="スタックトレース内のインラインコードスニペット" style="width:70%;" >}}

リポジトリの構成を開始するには、[ソースコードインテグレーションのドキュメント][6]を参照します。

## スパン属性を使用してエラースパンを追跡する {#use-span-attributes-to-track-error-spans}

Datadog SDK は、インテグレーションとバックエンドサービスのソースコードへの手動インスツルメンテーションを通じてエラーを収集します。エラースパンには、`error.stack`、`error.message`、および`error.type`の[スパン属性][1]が含まれ、追跡されるためには完全なトレースに属している必要があります。サービス内でエラーが複数回報告された場合、最上位のエラーのみが保持されます。

<div class="alert alert-warning">
Go トレーサーは、v2.7.0 でスタックトレースの報告に使用する属性を変更しました。
古い Go トレーサーのバージョン (v2.7.0 より前) では、スタックトレースは次の <code>error.stack</code> スパン属性で報告されます。
v2.7.0 以降、Go トレーサーは処理時のスタックトレースを次の <code>error.handling_stack</code> スパン属性で報告します ( <code>error.stack</code> 利用可能な場合、スロー時のスタックトレースが格納されるようになりました)。
詳細については、<a href="/tracing/error_tracking/stack_traces/">Error Tracking のスタックトレース</a>を参照します。
</div>

{{< img src="tracing/error_tracking/flamegraph_with_errors.png" alt="エラーを含むフレームグラフ" style="width:100%;" >}}

Error Tracking は、処理する各エラースパンのフィンガープリントを計算します。フィンガープリントには、エラータイプ、エラーメッセージ、およびスタックトレースを形成するフレームが使用されます。同じフィンガープリントを持つエラーはグループ化され、同じ問題に属します。詳細については、[Trace Explorer のドキュメント][2]を参照します。

## 追跡するエラーを制御する{#control-which-errors-are-tracked}

エラー追跡はすべてのエラースパンを自動的に処理しますが、どのエラーを取り込み、どのように管理するかを制御できます。

- **包含ルールと除外ルールによるエラーのフィルタリング**: サービス、環境、エラータイプなどの属性に基づいて、エラーを含めるか除外するかを定めるルールを定義します。[データ収集の管理][7]を参照します。
- **レート制限の設定**: 1 日あたりに取り込むエラーの量を制御して、コストを管理します。[データ収集の管理][7]を参照します。
- **特定の問題の除外**: 繰り返し発生する対処不要な問題を `EXCLUDED` としてマークし、収集を停止します。[問題の状態][8]を参照します。
- **トレース全体のフィルタリング**: エラーをフィルタリングする代わりに、トレースが Datadog に送信されないようにします。[APM で不要なリソースを無視する方法][9]を参照します。

## 問題を調査してトラブルシューティングやデバッグを開始する {#examine-issues-to-start-troubleshooting-or-debugging}

Error Tracking は、バックエンドサービスから収集されたエラーを [Error Tracking Explorer][5] 内の問題に自動的に分類します。主要機能の概要については、[Error Tracking Explorer のドキュメント][3]を参照します。

APM から作成された問題には、影響を受けたスパンの分布、最新のスタックトレースのうち最も関連性の高いもの、スパン属性、ホストタグ、コンテナタグ、およびメトリクスが含まれます。

## 詳細資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/visualization/trace/?tab=spantags#more-information
[2]: /ja/tracing/trace_explorer/trace_view/?tab=spantags
[3]: /ja/tracing/error_tracking/explorer
[4]: /ja/tracing
[5]: https://app.datadoghq.com/apm/error-tracking
[6]: /ja/integrations/guide/source-code-integration
[7]: /ja/error_tracking/manage_data_collection/
[8]: /ja/error_tracking/issue_states/
[9]: /ja/tracing/guide/ignoring_apm_resources/