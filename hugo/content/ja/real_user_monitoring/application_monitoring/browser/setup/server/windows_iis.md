---
aliases:
- /ja/real_user_monitoring/browser/setup/server/windows_iis
beta: true
code_lang: windows_iis
code_lang_weight: 6
description: Datadog モジュールインストーラーを使用して、Windows IIS サーバーが HTML レスポンスに RUM Browser SDK
  を自動的に挿入するように構成します。
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/setup/server/
  tag: ドキュメント
  text: ブラウザモニタリングの自動インスツルメンテーション
site_support_id: rum_server_windows_iis
title: Windows IIS サーバーのインスツルメンテーション
type: multi-code-lang
---
{{< callout header="プレビュー" btn_hidden="true" >}}
Windows IIS 向けの RUM 自動インスツルメンテーションはプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

RUM 自動インスツルメンテーションは、Web サーバーまたはプロキシを介して提供される HTML レスポンスに RUM Browser SDK を挿入することで機能します。この方式では、Windows モジュールを使用して、IIS インスタンスが提供するレスポンスの本文に RUM SDK を挿入します。自動インスツルメンテーションの設定後、UI から構成を管理できます。

{{% rum-browser-auto-instrumentation-limitations %}}

## 前提条件 {#prerequisites}

[Datadog Agent][2] がインストールおよび構成されていること。

## RUM アプリケーションのセットアップ {#set-up-your-rum-application}

1. Datadog で、{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Manage Applications Page{{< /ui >}} に移動し、[{{< ui >}}New Application{{< /ui >}}][4] をクリックして、JavaScript (JS) アプリケーションタイプを選択します。
2. {{< ui >}}Auto-Instrumentation{{< /ui >}} と {{< ui >}}Windows IIS{{< /ui >}} を選択します。
3. アプリケーションパラメーターを構成します。[サンプリング構成に関するガイダンス][4]を参照してください。
4. 以下で説明するように、GUI インストーラーまたはコマンドラインを使用して IIS モジュールをセットアップします: 

{{% collapse-content title="GUI インストーラーの使用 (推奨)" level="h3" %}}

1. [Datadog RUM インストーラー][5]をダウンロードします。
2. 管理者として `.msi` ファイルを開き、インストーラーの指示に従います。
3. プロンプトに従い、ライセンス契約に同意します。
4. セッションおよびセッションリプレイのサンプリングレートを設定します。[サンプリング構成に関するガイダンス][4]を参照してください。
5. RUM を挿入する各 IIS サイトについて、表示された設定コマンドをコピーして実行します。

{{% /collapse-content %}}

{{% collapse-content title="コマンドラインの使用" level="h3" %}}

1. 管理者として PowerShell コマンドラインを実行します。
2. セッションおよびセッションリプレイのサンプリングレートを設定します。[サンプリング構成に関するガイダンス][4]を参照してください。
3. RUM を挿入する各 IIS サイトについて、表示された設定コマンドをコピーして実行します。

{{% /collapse-content %}}

## RUM アプリケーションの更新{#updating-your-rum-application}

RUM アプリケーションの設定はいつでも更新できます。[Application Management][3] リストから RUM アプリケーションを選択し、{{< ui >}}SDK Configuration{{< /ui >}} ページに移動します。更新後、{{< ui >}}Save Changes{{< /ui >}} をクリックします。

### サンプリングレート{#sampling-rates}

セッションサンプリングまたはセッションリプレイサンプリングのスライダーを調整するか、入力ボックスに特定のパーセンテージを入力します。インスツルメンテーションを行った IIS サイトの Datadog RUM 設定ファイルにあるコードをコピーして置き換えます。

{{% rum-browser-auto-instrumentation-update-user-attributes %}}

## 手動設定{#manual-configuration}

### ログレベル{#log-level}

IIS の `applicationHost.config` ファイルでログレベルを設定できます: 

```
<configuration>
  <system.applicationHost>
    <datadogRumServer logLevel="debug" />
  </system.applicationHost>
</configuration>
```

 `logLevel` に指定できる値は次のとおりです。
- `debug`
- `info` (デフォルト)
- `error`

### 許可されたトレース URL{#allowed-tracing-urls}

RUM セッションと APM トレースを接続するには、サイトの `web.config` ファイル内の `datadogRum` セクションで、カンマ区切りの固定 URL を使用して `allowedTracingUrls` を設定できます。正規表現および Javascript 関数はサポートされていません。[トレース相関に関する詳細情報][1]を参照してください。

```
<datadogRum>
  ...
  <option name="allowedTracingUrls" value="https://api.example.com,https://other.example.com" />
</datadogRum>
```

[1]: https://docs.datadoghq.com/ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/

## トラブルシューティング{#troubleshooting}

### RUM が挿入されない{#rum-is-not-injected}

RUM が HTML ページに挿入されていない場合は、以下の原因が考えられます: 

- **Content-Type の不一致**: RUM は HTML ページにのみ挿入されます。`Content-Type` ヘッダーが `text/html` を正しく示していない場合、挿入はスキップされます。


## アンインストール{#uninstall}

RUM 自動インスツルメンテーションを完全に削除するには、{{< ui >}}Windows Apps & Features{{< /ui >}} ツールを使用して Datadog RUM をアンインストールします。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/application_monitoring/browser/setup/server/#limitations
[2]: /ja/agent/
[3]: https://app.datadoghq.com/rum/list/create/
[4]: /ja/real_user_monitoring/guide/best-practices-for-rum-sampling/
[5]: https://rum-auto-instrumentation.s3.us-east-1.amazonaws.com/iis/latest/x64/injector_IIS.msi