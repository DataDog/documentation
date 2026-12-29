---
code_lang: roku
code_lang_weight: 70
description: Roku チャンネルの Error Tracking をセットアップします。
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking の開始
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: ドキュメント
  text: Explorer での Error Tracking データの可視化
site_support_id: roku_error_tracking
title: Roku Crash Reporting と Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

Error Tracking は、Roku SDK から収集されたエラーを処理します。

Roku Crash Reporting と Error Tracking を有効にすると、Real User Monitoring を使用して、包括的なクラッシュレポートとエラーの傾向を取得できます。この機能を使用すると、以下にアクセスできます: 

- 集約された Roku のクラッシュダッシュボードと属性
- Roku の Error Tracking による傾向分析

クラッシュレポートは[{{< ui >}}Error Tracking{{< /ui >}}][1]に表示されます。

## セットアップ {#setup}

Roku SDK をまだセットアップしていない場合は、[アプリ内のセットアップ手順][2]に従うか、[Roku のセットアップドキュメント][3]を参照してください。

1. 最新バージョンの [Roku SDK][4] を ROPM の依存関係に追加します(または zip アーカイブをダウンロードします)。
2. [SDK の初期化][5]時に、アプリケーションの `env` を設定します。

どのエラーについても、関連するスタックトレースの各フレームのファイルパス、行番号、コードスニペットにアクセスできます。

## 制限事項 {#limitations}

SDK は Roku OS 13 以降のクラッシュレポートにおけるスタックトレースをサポートしていますが、Roku OS 13 未満ではスタックトレースは空になります。

## 実装のテスト {#test-your-implementation}

Roku Crash Reporting と Error Tracking の設定を確認するには、アプリケーションでクラッシュを発生させ、Datadog にエラーが表示されることを確認する必要があります。

実装をテストするには: 

1. Roku デバイスでアプリケーションを実行します。
2. クラッシュを引き起こすコードを実行します。例: 

   ```brightscript
   sub explodingMethod()
       x = 1
       print x.foo
   ```

3. クラッシュが発生した後、アプリケーションを再起動し、Roku SDK がクラッシュレポートを [{{< ui >}}Error Tracking{{< /ui >}}][1] にアップロードするまで待ちます。

### Datadog へのエラー転送 {#forward-errors-to-datadog}

例外が発生する可能性のある操作を行う際は、以下のコードスニペットを追加することで、エラーを Datadog に転送できます。

```brightscript
    try
        doSomethingThatMightThrowAnException()
    catch error
        m.global.datadogRumAgent.callfunc("addError", error)
    end try
```

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/install/?platform=roku
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters


## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}