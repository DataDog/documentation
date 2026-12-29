---
description: Datadog Feature Flags サーバー SDK がどのようにフラグ構成を受信するかを学習します。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: Server-Side Feature Flags をセットアップする
- link: /feature_flags/implementation_patterns/serverless/
  tag: ドキュメント
  text: サーバーレス環境で Feature Flags を使用する
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration について
title: サーバー SDK 構成ソース
---
Datadog Feature Flags [サーバー SDK][3] は、ローカルでフラグを評価します。構成ソースによって、フラグ構成の受信方法が決まります。サーバー SDK は 2 つの配信モデルをサポートしています。

- **Agentless 配信**: SDK は HTTPS を介して Datadog が管理するコンテンツ配信ネットワーク (CDN) をポーリングします。Agentless 配信は常に CDN を使用し、Datadog Agent を使用しません。
- **Agent 配信**: Datadog Agent は [Remote Configuration][1] を通じてフラグ構成を受信し、それを SDK に配信します。

## 構成ソースを選択する {#choose-a-configuration-source}

| ソース | 配信モデル | 要件 |
|---|---|---|
| `agentless` | Datadog が管理する CDN からの Agentless 配信。これは、新規セットアップのデフォルトです。| アプリケーション内の API キーとアウトバウンド HTTPS。PHP では明示的なソース設定が必要です。|
| `remote_config` | Remote Configuration を介した Agent 配信。| Remote Configuration が有効で API キーが設定された、到達可能な Agent。Java には `-javaagent` も必要です。|

最小限のセットアップには[言語別の利用開始ガイド][3]を使用します。構成ソースを変更した後、アプリケーションを再起動します。

## Agentless 配信を使用する {#use-agentless-delivery}

以下のバージョン以降を使用します。

| SDK | 本ガイドの最小バージョン |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| .NET トレーサーおよび `Datadog.FeatureFlags.OpenFeature` | 3.57.0 および 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

起動前にアプリケーションを構成します。

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。選択されたサイトについては、 {{< region-param key="dd_site" code="true" >}}を使用します。`DD_ENV` は目的のフラグ環境を選択する必要があります。`DD_SERVICE` および `DD_VERSION` はオプションのアトリビューション設定です。

言語ページに示されているように Datadog プロバイダーを初期化します。新規セットアップの場合、PHP を除き、ソースや有効化の設定は不要です。PHP の場合は、プロセス開始前に以下を設定します。

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

Java Agentless 配信では、スタンドアロンの `dd-openfeature` SDK を使用します。.NET には自動インスツルメンテーションが必要であり、PHP にはネイティブ拡張機能が必要です。

フラグ構成とイベント配信にはそれぞれ別の接続を使用します。エクスポージャーおよび集計された評価イベントについては、[機能フラグテレメトリを送信する][6]を参照してください。

### Agentless 配信を構成する {#configure-agentless-delivery}

Agentless 配信は、以下の運用設定もサポートしています。

| 環境変数 | デフォルト | 説明 |
|---|---|---|
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` | Datadog 管理エンドポイント | Agentless フラグ構成エンドポイントまたはベース URL を上書きします。[カスタム Agentless エンドポイントを使用する](#use-a-custom-agentless-endpoint)を参照してください。|
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_POLL_INTERVAL_SECONDS` | `30` | 完了したポーリング試行間の時間を設定する正の整数。Java および Ruby では、この間隔に上限はありません。Node.js、Python、および .NET では、上限が 3600 秒です。Go は最大 3600 秒までの値を受け入れ、無効な値や範囲外の値の場合は 30 秒に戻ります。|
| `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_REQUEST_TIMEOUT_SECONDS` | `5` | 個別の構成リクエストのタイムアウトを設定する正の整数。Go は最大 300 秒までの値を受け入れ、無効な値や範囲外の値の場合は 5 秒に戻ります。|

SDK はバックグラウンドで構成を取得し、フラグをローカルで評価します。個別のフラグ評価では、ネットワークリクエストは行われません。Agentless 配信では、SDK は以下を行います。

- デフォルトで 30 秒ごとにポーリングする
- デフォルトで 5 秒のリクエストタイムアウトを使用する
- ETag を使用して、変更されていない構成のダウンロードを回避する
- 一時的なネットワークエラーやペイロードエラーが発生した場合でも、最後に受け取った構成を保持する
- ポーリングの重複を防止する

Datadog 管理 CDN は、世界中に分散した拠点、ネットワークピアリング、および冗長ルーティングを使用します。そのため、サービスを提供する場所はほとんどのアプリケーションワークロードに対して地理的に近くなる可能性が高くなります。

`DD_API_KEY` はシークレットマネージャーに保管し、フラグ構成を読み込むアプリケーションプロセスにのみ公開してください。Agentless 配信では、API キーがアプリケーションから Datadog へ HTTPS 経由で直接送信されます。

### カスタム Agentless エンドポイントを使用する {#use-a-custom-agentless-endpoint}

標準的なデプロイメントには、Datadog 管理エンドポイントが推奨されます。高度なテスト、ローカル開発、またはオペレーター管理のプロキシの場合は、`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL` で上書きします。

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE_AGENTLESS_BASE_URL=http://localhost:8080
{{< /code-block >}}

カスタム URL は、HTTP または HTTPS を使用する必要があります。オリジンまたはルートパスしか含まれていない場合、SDK は標準のフラグ構成パスを追加します。ルート以外のパスが含まれている場合、SDK はそのパスを完全なエンドポイントとして使用します。

SDK は `DD_API_KEY` を HTTPS 経由でのみデフォルトの Datadog 管理エンドポイントに送信します。Datadog API キーをカスタムエンドポイントに転送することはありません。カスタムエンドポイントは制御されたローカル開発環境では HTTP を使用できますが、ローカル開発環境外のエンドポイントには HTTPS を使用してください。

カスタムエンドポイントの設定が無効な場合、SDK はプロバイダーを無効のままにし、構成エラーをログに記録し、評価は呼び出し元が提供したデフォルト値を返します。

サポートされている SDK バージョンの Datadog for Government では、Agentless 配信は利用できません。そのサイト上のアプリケーションは、Agent 配信を使用しない限り、呼び出し元が提供したデフォルト値を使用し続けます。

### 既存の Remote Configuration セットアップを移行する {#migrate-an-existing-remote-configuration-setup}

SDK をアップグレードしても、既存のアプリケーションの構成ソースが必ずしも変更されるわけではありません。非推奨の `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` 設定は、ソースが明示的に選択されていない場合に Remote Configuration を保持できます。

#### Agentless 配信に切り替える {#switch-to-agentless-delivery}

1. [Agentless バージョンテーブル](#use-agentless-delivery)に記載されたバージョン以降の SDK をインストールします。各言語ガイドの初期化コードを使用します。
2. アプリケーションプロセスに `DD_API_KEY` を追加します。Agent 上でのみ構成された API キーは、SDK には使用できません。
3. 同じ `DD_ENV` を保持して、目的のフラグ環境を選択します。組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。
4. 移行中に `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` を明示的に設定します。
5. デプロイ構成から `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` を削除します。アプリケーションコードから Ruby `config.open_feature.enabled` および Node.js `experimental.flaggingProvider.enabled` 設定を削除します。
6. アプリケーションとそのワーカーを再起動します。SDK がサポートしている場合は、プロバイダーを初期化し、初期構成が完了するまで待ちます。PHP は最初の評価中に待機します。
7. 呼び出し元が提供したデフォルト値とは異なる構成値を持つ既知のフラグを評価します。評価の詳細でエラーを確認します。フラグをリモートで変更し、アプリケーションが更新を受信することを確認します。
8. アプリケーションが実験のエクスポージャーや評価イベントを使用している場合は、それらを個別に検証します。フラグの評価が成功したからといって、イベントの配信が証明されるわけではありません。

移行後、PHP を除き、明示的なソースはオプションです。デプロイで Agentless 配信を明示的に選択する必要がある場合は保持します。

Java の場合は、`dd-openfeature` 1.69.0 以降の `com.datadog.openfeature.Provider` を使用します。スタンドアロン SDK は `-javaagent` を必要としません。アプリケーションが APM またはほかのエージェント機能を使用している場合は、Java エージェントを保持します。

ほかの製品が使用している場合は、グローバル Remote Configuration を無効にしたり、Datadog Agent を削除したりしないでください。Feature Flags ソースを変更しても、それらの製品は変更されません。

#### Agent 配信を継続するか、ロールバックする {#remain-on-agent-delivery-or-roll-back}

従来の有効化設定を削除する前に、ソースを明示的に設定します。

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Agent の API キー、ネットワークアクセス、および Remote Configuration の設定を保持します。Java では、`-javaagent` で読み込まれた `dd-java-agent` も必要です。アプリケーションを再起動し、フラグの更新を確認します。SDK は、配信失敗後に Agentless 配信と Agent 配信を自動的に切り替えることはありません。

従来の設定が `false` だった場合は、Feature Flags を無効のままにするために `DD_FEATURE_FLAGS_ENABLED=false` に置き換えます。

<a id="use-agent-remote-configuration"></a>

## Agent 配信を使用する {#use-agent-delivery}

Datadog Agent 7.55 以降を使用します。組織と Agent に対して Remote Configuration を有効にし、Agent 上で API キーを構成します。セットアップとネットワーク要件については、[Remote Configuration][1] を参照してください。

起動前にアプリケーションでこれを設定します。

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Java の場合は、`dd-openfeature` および `dd-java-agent` 1.69.0 以降を使用します。Java エージェントを JVM に読み込みます。

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

プロバイダー登録については、[Java のセットアップ][4]を参照してください。Java Remote Configuration には、インプロセス Java エージェントと個別の Datadog Agent の両方が必要です。

### Agent の可用性 {#agent-availability}

Agent 配信では、SDK は Datadog Agent からフラグ構成を受信します。SDK は、Agent を介して実験のエクスポージャーイベントも送信します。Agent の可用性には以下の影響があります。

- **アプリケーションより前に Agent を起動します。**Agent が利用可能になる前にアプリケーションが起動した場合は、Agent が利用可能になった後でアプリケーションを再起動します。一部の SDK では、Agent が利用可能になった後、フラグ構成の読み込みや実験のエクスポージャーイベントの送信に失敗する可能性があります。
- **最初の構成が届くまで、フラグ評価はデフォルト値を返します。**
- **SDK が構成を受信した後に Agent が停止した場合、SDK は最後の構成を保持します。**フラグ評価では、引き続きこの構成が使用されます。
- **Agent が利用できない間、SDK はエクスポージャーイベントを失う可能性があります。**Agent が利用可能になった後に SDK がこれらのイベントを送信すると想定することはしないでください。

## 高度な構成 {#advanced-configuration}

### 機能フラグの有効化または無効化 {#enable-or-disable-feature-flags}

`DD_FEATURE_FLAGS_ENABLED=false` を設定すると、プロバイダーと両方の配信パスが無効になります。新規セットアップでは、明示的な `true` 値は必要ありません。PHP では、`true` だけでは配信が有効になりません。ソースを明示的に選択してください。

### アクティベーションと課金 {#activation-and-billing}

エージェントレス配信または Agent 配信による構成リクエストは、サーバーの Feature Flags の課金対象となります。

- Java、Go、Python、Ruby、Node.js、.NET では、アプリケーションコードがプロバイダーを初期化するかプロバイダーにアクセスすると、エージェントレスポーリングが開始されます。
- PHP では、明示的なソース設定により、プロセス起動時に配信が有効になります。プロバイダー登録だけでは有効になりません。
- `remote_config` を選択すると、Feature Flags Remote Configuration サブスクリプションが有効になります。プロバイダーの初期化前に開始される場合があります。

### 構成の優先順位 {#configuration-precedence}

言語ごとの SDK が従来の設定を解釈する際の違いを避けるため、移行時に明示的なソースを使用します。

| 設定 | 結果 |
|---|---|
| `DD_FEATURE_FLAGS_ENABLED=false` | ソースに関係なく、Feature Flags を無効にします。|
| 明示的な `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless` | エージェントレス配信を選択します。PHP でも配信を有効にするためにこれを使用します。|
| 明示的な `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` | Agent 配信を選択します。|
| 明示的なソースを使用しない従来の有効化 | Agent 配信または無効な動作が維持される可能性があります。移行時に削除してください。|
| ソースまたは従来の設定なし | PHP を除き、プロバイダーの初期化時にエージェントレス配信を使用します。PHP ではソースを明示的に選択する必要があります。|

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/remote_configuration/
[3]: /ja/feature_flags/server/
[4]: /ja/feature_flags/server/java/#use-agent-delivery
[6]: /ja/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry