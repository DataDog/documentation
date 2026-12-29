---
description: Synthetic Monitoring の一般的な問題をトラブルシューティングします。
further_reading:
- link: /synthetics/
  tag: ドキュメント
  text: Synthetic テストの管理
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテストの構成
- link: /synthetics/api_tests/
  tag: ドキュメント
  text: API テストの構成
- link: /synthetics/private_locations/
  tag: ドキュメント
  text: プライベートロケーションの作成
title: Synthetic Monitoring のトラブルシューティング
---
## 概要 {#overview}

このページを使用して、Datadog Synthetic Monitoring のセットアップと構成に関する一般的な問題をトラブルシューティングします。さらにサポートが必要な場合は、[Datadog Support][1] にお問い合わせください。

## 一般的なエラーメッセージ {#common-error-messages}

この表を使用して、一般的なエラーのトラブルシューティング手順を確認します。

| エラーメッセージ                                  | 参照セクション |
|------------------------------------------------|-------------|
| `self-signed certificate in certificate chain` | [プライベートロケーション → 証明書](?tab=windows#self-signed-certificate-errors) |
| `401 Unauthorized`                           | [API テストおよびブラウザテスト → 未認証](#api-and-browser-tests) |
| `Element not found`                            | [テスト実行 → 要素選択の問題](#element-detection-warning-in-browser-test-steps) |
| `Unsupported browser version`                  | [プライベートロケーション → ブラウザの互換性](?tab=common#requirements-for-browser-tests-running-on-private-location) |
| `Failed to load resource: ERR_INVALID_ARGUMENT` | [プライベートロケーション → Chrome 149 の問題](?tab=common#chrome-149-issue-on-private-locations) |
| `Request denied because hostname resolves to blocked` | [プライベートロケーション → ブロックされたプライベート IP アドレス](?tab=common#requests-to-private-ip-addresses-blocked-in-worker-1760-and-later) |


## API テスト {#api-tests}

### ネットワークの所要時間にばらつきがある {#network-timings-are-varied}

API テストの [タイミングメトリクス][2] に急激なスパイクや全体的な増加が見られる場合、通常はリクエストにボトルネックや遅延が発生していることを示しています。詳細については、[API テストのタイミングとバリエーション][3] を参照してください。

## ブラウザテスト {#browser-tests}

### 記録 {#recording}

#### Web サイトが iframe で読み込まれない {#the-website-is-not-loading-in-the-iframe}

[Datadog 拡張機能][4] をインストールした後、ブラウザテストレコーダーの iframe に Web サイトが表示されない場合は、`Your website does not support being loaded through an iframe` というメッセージが表示されることがあります。これは、コンテンツセキュリティポリシー (CSP) や `X-Frame-Options` のような関連するセキュリティヘッダーなど、アプリケーションのセキュリティ設定が iframe の読み込みを妨げていることを示しています。

同様に、iframe での記録中にログイン試行が失敗する場合、アプリケーションが CSP ルールやその他のセキュリティ構成のために特定のリクエストをブロックしている可能性があります。場合によっては、iframe 内に読み込まれた Web アプリケーションからログインフローが開始されると、CSRF トークンが失われ、その問題によってログインに失敗することもあります。

**解決策**: {{< ui >}}Open in Popup{{< /ui >}} をクリックして、iframe ではなく別のウィンドウでユーザーの操作を記録します。 

#### 特定のアプリケーションのみが iframe で読み込まれる {#only-certain-applications-load-in-the-iframe}

アプリケーションや環境によって、CSP 設定やその他のセキュリティ制限は異なります。セキュリティ上の理由から、iframe の読み込みを許可するものもあれば、ブロックするものもあります。

**解決策**: {{< ui >}}Open in Popup{{< /ui >}} をクリックして、iframe ではなく別のウィンドウでユーザーの操作を記録します。

#### iframe に HTTP リクエストの警告バナーが表示される {#http-requests-warning-banner-appears-in-iframe}

この警告は、`http` ページで記録しようとしたときに表示されます。レコーダーの iframe は `https` ページのみをサポートしています。

**解決策**: ページをポップアップウィンドウで開くか、URL を変更して `https` を使用します。

#### Web サイトが読み込まれず、iframe やポップアップで記録が機能しない {#website-fails-to-load-and-recording-doesnt-work-in-iframe-or-pop-up}

[Datadog 拡張機能][4] をインストールした後、ブラウザテストレコーダーの iframe に Web サイトが表示されず、iframe モードとポップアップモードの両方で記録が失敗する場合:

   {{< img src="synthetics/recording_iframe.mp4" alt="ブラウザテストのステップ記録に関する問題" video="true" width="100%" >}}

   **解決策**: `On specific sites` セクションで Web サイトを指定するか、`On all sites` を有効にして、[Datadog 拡張機能][5] に適切な権限があることを確認します:

   {{< img src="synthetics/extension.mp4" alt="すべてのサイトで拡張機能によるデータ読み取りを許可する" video="true" width="100%" >}}

#### アプリケーションでのステップの記録が失敗する{#recording-steps-fails-on-application}

Chrome ブラウザのポリシーにより、拡張機能が正しく記録できない場合があります。

**解決策**: レコーダーをブロックしている可能性のある [`ExtensionSettings`][6] などの拡張機能関連の設定について、`chrome://policy` を確認します。

#### レコーダーにログインページが表示されない{#login-page-not-visible-in-recorder}

レコーダーの iframe/ポップアップは、デフォルトで現在のブラウザセッションを使用します。アプリケーションにすでにログインしている場合、ログインページがスキップされてログイン後のビューに直接移動し、認証ステップを記録できなくなることがあります。

**解決策**: レコーダーの {{< ui >}}incognito mode{{< /ui >}} を使用して、現在のセッションからログアウトせずにログインステップを記録します:

{{< img src="synthetics/incognito_mode.mp4" alt="シークレットモードでブラウザテストを使用する" video="true" width="100%" >}}

{{< ui >}}Incognito mode{{< /ui >}} は、ブラウザの履歴、Cookie、ログインデータを無視する分離されたセッションを作成します。これにより、初めて Web サイトにアクセスしたときのように、最初からログインステップを記録できます。

### テスト結果 {#test-results}

#### モバイルおよびタブレットのブラウザテストが継続的に失敗する {#mobile-and-tablet-browser-tests-consistently-fail}

**レスポンシブ**な Web サイトは、デバイスによって DOM 構造が大幅に異なる場合があります。{{< ui >}}Laptop Large{{< /ui >}} での Web サイトの DOM は、{{< ui >}}Tablet{{< /ui >}} や {{< ui >}}Mobile Small{{< /ui >}} のビューポートでの DOM と大きく異なる場合があります。

{{< ui >}}Laptop Large{{< /ui >}} で記録されたステップは、より小さいビューポートでは機能しない可能性があり、モバイルおよびタブレットのテストが失敗する原因となります:

{{< img src="synthetics/device_failures.png" alt="モバイル・タブレット端末でのテストの失敗" style="width:100%;" >}}

**解決策**: 記録されたステップが対象のビューポートに一致するデバイス固有のテストを作成します。

モバイルまたはタブレットのビューポート用に記録するには、レコーダーのドロップダウンで {{< ui >}}Mobile Small{{< /ui >}} または {{< ui >}}Tablet{{< /ui >}} を選択してから、{{< ui >}}Start Recording{{< /ui >}} をクリックします。

{{< img src="synthetics/record_device.png" alt="モバイルタブレットでのステップの記録" style="width:100%;" >}}

**注**: ブラウザテストは **ヘッドレス**モードで実行されるため、モバイルデザイン検出のための `touch` イベントなど、特定の機能をサポートしていません。

#### ブラウザテストステップにおける要素検出の警告 {#element-detection-warning-in-browser-test-steps}

ブラウザテストのステップで、`None or multiple elements detected` の警告が表示されることがあります:

{{< img src="synthetics/step_warning.png" alt="ユーザーロケーターステップの警告" style="width:100%;" >}}

これは、ユーザーロケーターが複数の要素をターゲットにしているか、何もターゲットにしていないことを示しており、テストがどの要素を操作すべきかを判断できなくなります。

**解決策**: 記録を編集し、問題のあるステップの詳細オプションを開いてテストページに移動し、{{< ui >}}Test{{< /ui >}} をクリックします。これにより、特定された要素が強調表示されるか、エラーが表示されます。単一の固有の要素をターゲットにするように、ユーザーロケーターを調整します:

{{< img src="synthetics/fix_user_locator.mp4" alt="ユーザーロケーターエラーの修正" video="true" width="100%" >}}

#### CSS pointer プロパティの制限{#css-pointer-property-limitations}

自動化されたブラウザは、CSS の `pointer` メディア機能をエミュレートできません。すべてのブラウザテストは、デバイスの種類 (ノートパソコン、タブレット、モバイル) に関係なく、`pointer: none` を使用します。

### リソースの所要時間{#resource-duration}

#### リソースの所要時間がステップの所要時間を超えています{#resource-duration-exceeds-step-duration}

読み込み時間が長いリソースは、複数のテストステップにまたがる場合があります。Datadog は、特定のステップ中に開始されたすべてのリソースを返しますが、次のステップに進む前に、重要なネットワーク呼び出しが完了するまで約 20 秒の猶予を設けます。

Synthetics ワーカーは、階層的なタイムアウトを使用して、速度と信頼性のバランスを保ちます。したがって、[ステップの所要時間][14] は Web アプリケーションのパフォーマンス測定に使用すべきではなく、信頼性の高いテスト実行に必要な時間を反映します。

## API テストとブラウザテスト {#api-and-browser-tests}

### Unauthorized エラー {#unauthorized-errors}

Synthetic Monitoring テストにおける 401 エラーは、通常、認証の失敗を示します。エンドポイントに対して通常使用している認証方法 (Datadog 以外で使用する方法) を使用し、Synthetic テストの構成で再現します。

* エンドポイントで **ヘッダーベースの認証**を使用していますか？
  * **基本認証**: [HTTP][7] または [Browser Test][8] の {{< ui >}}Advanced options{{< /ui >}} に関連する認証情報を指定します。
  * **トークンベースの認証**: 最初の [HTTP test][7] でトークンを抽出し、そのテストのレスポンスを解析して [global variable][9] を作成し、認証トークンが必要な 2 番目の [HTTP][7] または [Browser Test][10] にその変数を再度挿入します。
  * **セッションベースの認証**: [HTTP][7] または [Browser Test][8] の {{< ui >}}Advanced options{{< /ui >}} に必要なヘッダーまたは Cookie を追加します。
  
* エンドポイントで **クエリパラメータ認証** (URL パラメータへの API キーの追加など) を使用していますか？

* エンドポイントで **IP ベースの認証**を使用していますか？その場合は、ファイアウォールまたはセキュリティ設定で [Synthetic Monitoring IP ranges][11] を許可します。

### Forbidden エラー {#forbidden-errors}

Synthetic Monitoring テストからの `403 Forbidden` エラーは、通常、Web サーバーまたはファイアウォールが Synthetic トラフィックをブロックしていることを意味します。[Synthetic Monitoring IP ranges][11] を許可し、Synthetic リクエストを `user-agent` ヘッダーで識別します。API テストの場合は `Datadog/Synthetics`、ブラウザテストの場合は `DatadogSynthetics` で終わる値です。Synthetic テストは `Sec-Datadog` ヘッダーを送信しなくなったため、これに依存している許可リストを更新します。その他の識別子については、[Identify Synthetic bots][18] を参照します。

### 通知の欠落 {#missing-notifications}

Synthetic テストは、デフォルトでは [renotify][12] を行いません。状態遷移 (テストのアラート発生や復旧など) が発生した後に通知ハンドル (メールアドレスや Slack ハンドル) を追加しても、その遷移に対する通知は送信されません。通知は、後続の遷移に対してのみ送信されます。

## モバイルテスト {#mobile-tests}

### デバイスの記録を開始できない問題 {#unable-to-launch-a-device-recording}

起動時のセキュリティチェック (USB デバッグの検証など) があるアプリケーションでは、記録が妨げられる場合があります。最適なテスト記録を行うために、これらのセキュリティチェックを含まないバージョンのアプリケーションをアップロードします。

### 記録および実行中のアプリの機能に関する問題 {#app-functionality-issues-during-recording-and-execution}

iOS アプリの機能は、アプリの再署名プロセスにより、記録中または実行中に正しく機能しない場合があります。デバイスを信頼済みとして認識させるために必要なこのプロセスにより、重要な iOS エンタイトルメント (連絡先、カメラ、キーチェーン、写真、ヘルスケア、ホームキットなど) が削除される可能性があります。

**解決策**: iOS アプリを配布する際は、Ad Hoc または開発用のプロビジョニングプロファイルを使用して、エンタイトルメント関連の問題を最小限に抑え、互換性を向上させます。

## ネットワークパスのテスト {#network-path-tests}

### [Locations & Agents](ロケーションとエージェント) に Datadog Agent がオプションとして表示されない {#datadog-agent-not-listed-as-an-option-in-locations-agents}

テスト作成時に Datadog Agent が選択可能なオプションとして表示されない場合は、すべての前提条件を満たし、セットアップ手順を完了していることを確認します。詳細については、[Agent configuration][16] を参照します。

### Datadog Agent から実行されるスケジュール済みテストが予定どおりに実行されない {#scheduled-tests-from-the-datadog-agent-is-not-running-at-the-expected-schedule}

大規模または高負荷の環境では、Datadog Agent に同時実行を処理するための十分なワーカーがない場合、スケジュール済みテストが予定された間隔で実行されないことがあります。パフォーマンスを最適化し、一定のスケジュールを維持するには、[ワーカーの数を増やし][17]、Agent に割り当てられたテストの総数以上にします。

### Datadog Agent から実行されたテストの結果が見つからない {#missing-test-results-executed-from-the-datadog-agent}

Datadog UI でテスト結果が表示されない場合、Datadog Agent はテスト結果を処理する Synthetics インテーク (https://http-synthetics.datadoghq.com) にテスト結果を送信していません。Datadog Agent からこのインテークへのアウトバウンドネットワークトラフィックが許可されていることを確認します。

Datadog Agent がプロキシの背後で実行されている場合は、Synthetics フォワーダーがプロキシ経由でトラフィックを送信するように構成されていることを確認します。例: 

```
synthetics: 
  collector: 
    enabled: true
synthetics.forwarder.dd_url: http://my-proxy.com:<proxy-port>
```
さらに、プロキシ自体が Synthetics インテークへのアウトバウンドネットワークトラフィックを許可するように構成されていることを確認します。

## プライベートロケーション {#private-locations}

{{< tabs >}}
{{% tab "共通" %}}

### 403 エラーによりプライベートロケーションがテストを取得できない {#private-location-unable-to-fetch-tests-due-to-403-error}

プライベートロケーションが Datadog からテストを取得しようとしているときに、このエラーが表示されます。

```
Queue error - onFetchMessagesLongPolling - Got 403 in request - {"errors":["Expired/not yet valid signature"]}
Error: Got 403 in request - {"errors":["Expired/not yet valid signature"]}
    at Function.QueueError.fromHTTPError (dist/build/index.js:259354:12)
    at DatadogQueue.receiveMessages (dist/build/index.js:258914:48)
```

**原因**: ログによると、プライベートロケーションはテストを取得するために Synthetics インテークへの接続には成功しましたが、認証の問題により Datadog から 403 応答が返され、リクエストが失敗しました。具体的には、リクエストの署名が期限切れであるか、まだ有効ではないと判断されました。プライベートロケーションと Datadog 間の通信は、Datadog Signature v1 ([AWS Signature v4][105] と同じ署名プロセスに基づく) を使用して保護されています。各リクエストにタイムスタンプが含まれるため、認証と整合性の両方が保証されます。プライベートロケーションをホストしているサーバーのシステムクロックが同期していない場合、タイムスタンプが許容範囲外となり、署名の検証が失敗します。

**解決策**: プライベートロケーションをホストしているサーバーの時刻が正確に同期されていることを確認します。NTP (ネットワークタイムプロトコル) サービスを使用している場合は、それらのサービスが正しく構成され、正常に機能していることを確認し、システムクロックがタイムソースと同期できない原因となる設定ミスに対処します。

### ブラウザテストで`Page crashed`エラーが表示される{#browser-tests-show-page-crashed-errors}

ページがクラッシュする場合、通常はプライベートロケーションのワーカーでリソースが枯渇していることを示しています。プライベートロケーションのワーカーに [十分なメモリリソース][101] があることを確認します。

### テストの実行が予想より遅い {#test-execution-is-slower-than-expected}

テストの実行が遅い場合、通常はプライベートロケーションのワーカーでリソースが枯渇していることを示しています。プライベートロケーションのワーカーに [十分な CPU リソース][103] があることを確認します。

### ブラウザテストの実行に時間がかかりすぎる {#my-browser-tests-are-taking-too-long-to-run}

プライベートロケーションのデプロイメントで [メモリ不足の問題][102] が発生していないことを確認します。[サイジングガイドライン][101] に従ってワーカーインスタンスのスケーリングをすでに試した場合は、[Datadog Support][104] にお問い合わせください。

### プライベートロケーションで実行されるブラウザテストの要件 {#requirements-for-browser-tests-running-on-private-location}

ブラウザテストでは、ブラウザプロセスの生成 (テスト実行開始時) および終了 (テスト実行終了時) のために昇格された権限が必要です。プライベートロケーションが昇格された権限を制限するセキュリティコンテキストで構成されている場合、ブラウザテストの実行時にプライベートロケーションはエラーログを出力します。報告されるログは、テスト実行用に選択されたブラウザによって異なります。Chrome/Edge で実行されたテストは、次のエラーを報告します:

```
Critical error in startBrowser: Failed to launch the browser process!
sudo: The "no new privileges" flag is set, which prevents sudo from running as root.
sudo: If sudo is running in a container, you may need to adjust the container configuration to disable the flag.
```

**Firefox エラー:**

```
Impossible to spawn Firefox: binary is not a Firefox executable
sudo: The "no new privileges" flag is set, which prevents sudo from running as root.
sudo: If sudo is running in a container, you may need to adjust the container configuration to disable the flag.
```

### プライベートロケーションで実行される ICMP テストの要件 {#requirements-for-icmp-tests-running-on-private-location}

ICMP テストは、ネットワークルートとホストの接続性を評価するために `ping` コマンドを使用します。`ping` コマンドは ICMP パケットを送信するために raw ソケットを開き、`NET_RAW` ケーパビリティを必要とします。コンテナのセキュリティコンテキストでこのケーパビリティが削除されている場合、プライベートロケーションで ICMP テストは正常に機能しません。

さらに、`ping` は raw ソケットを作成するために昇格された権限を必要とします。プライベートロケーションが昇格された権限を制限するセキュリティコンテキストで構成されている場合、プライベートロケーションは ICMP テストを実行できません。

### `TIMEOUT`プライベートロケーションからの API テストにおけるエラー {#timeout-errors-in-api-tests-from-private-locations}

`TIMEOUT` エラーは通常、プライベートロケーションがテストエンドポイントに到達できないことを示しています。プライベートロケーションがターゲットエンドポイントと同じネットワークにインストールされていることを確認します。異なるエンドポイントをテストし、問題が特定のエンドポイントに限られるのか、ネットワーク全体に及ぶのかを判断します。

{{< img src="synthetics/timeout.png" alt="プライベートロケーションでの API テストのタイムアウト" style="width:70%;" >}}

### ワーカー 1.76.0 以降でプライベート IP アドレスへのリクエストがブロックされる問題 {#requests-to-private-ip-addresses-blocked-in-worker-1760-and-later}

プライベートロケーションでのテストが、以下のようなエラーで失敗します。

```text
Request denied because hostname resolves to blocked <IP_ADDRESS>.
```

**原因**: ワーカーバージョン 1.76.0 以降では、ワーカーはデフォルトで予約済み IP アドレス範囲とプライベート IP アドレス範囲をブロックします。これらの IP アドレス範囲には `10.0.0.0/8`、`172.16.0.0/12`、および `192.168.0.0/16` が含まれます。デフォルト設定は、`enableDefaultBlockedIpRanges` を設定していないすべてのプライベートロケーションに適用されます。

`enableDefaultBlockedIpRanges` は、設定ファイル、環境変数、またはコマンドラインオプションで設定できます。これらのいずれでも設定していない場合、バージョン 1.76.0 以降へのアップグレード後、ワーカーはこれらの範囲をデフォルトでブロックします。ワーカーが `latest` イメージタグを使用している場合、設定を変更しなくても、コンテナが次に再起動したときにアップグレードが行われます。

**解決策**: 

1. 失敗したテストが対象としている IP アドレスまたはホスト名を特定します。
2. ワーカー設定の `allowedIPRanges` にアドレスを追加します。Kubernetes ポッドのように IP アドレスが変わるターゲットには、単一の `/32` アドレスではなく、すべてのターゲットを包含する CIDR 範囲を追加します。例: 

   ```json
   {
     "allowedIPRanges": {
       "4": ["10.20.0.0/16"]
     }
   }
   ```

   代わりにホスト名を許可するには、それを `allowedDomainNames` に追加します。
3. ワーカーを再起動して変更を適用します。

環境変数またはコマンドラインオプションでこれらのオプションを設定する方法については、[プライベートロケーションのネットワークセキュリティ強化][107]を参照します。テストがすべての予約済み IP アドレス範囲に到達できるようになるため、Datadog は `enableDefaultBlockedIpRanges` を `false` に設定することを推奨しません。

<div class="alert alert-info"><code>allowedIPRanges</code> および <code>allowedDomainNames</code> は、HashiCorp Vault や Kubernetes API などの重要なインフラストラクチャには適用されません。テストがこれらのサービスを対象としている場合は、<a href="/synthetics/platform/private_locations/network_security/#critical-infrastructure-blocking">重要なインフラストラクチャのブロック</a>を参照します。</div>

### プライベートロケーションでの Chrome 149 の問題 {#chrome-149-issue-on-private-locations}

Chrome バージョン 149 ではリクエストヘッダーの検証が厳格化されており、これによりサブリソースのリクエストが `net::ERR_INVALID_ARGUMENT` で失敗する可能性があります。以前の Chrome バージョンでは、検証がより緩やかでした。

**解決策**: この問題を解決するには、プライベートロケーションを[バージョン 1.70.0 以降][106]にアップグレードします。

[101]: /ja/synthetics/private_locations/dimensioning
[102]: https://docs.docker.com/config/containers/resource_constraints/
[103]: /ja/synthetics/private_locations/dimensioning#define-your-total-hardware-requirements
[104]: /ja/help/
[105]: https://docs.aws.amazon.com/general/latest/gr/signature-version-4.html
[106]: https://hub.docker.com/r/datadog/synthetics-private-location-worker
[107]: /ja/synthetics/platform/private_locations/network_security/#recommended-defaults

{{% /tab %}}
{{% tab "Docker" %}}

### プライベートロケーションコンテナの IPv4 転送問題の解決 {#resolving-ipv4-forwarding-issues-for-private-location-containers}

プライベートロケーションがテスト設定を取得し、テスト結果を送信するには、[Datadog の Synthetic Monitoring インテークエンドポイント][103]へのアクセスが必要です。Linux サーバーで IPv4 転送が無効になっている場合、プライベートロケーションがパブリックインターネットへのアクセスを失い、その結果インテークに接続できなくなる可能性があります。Docker は通常、コンテナの起動時に IP 転送を有効にしようとしますが、無効のままの場合、コンテナはインテークなどの外部サービスに到達できません。

この場合、プライベートロケーションは以下のように報告します。

```
WARNING: IPv4 forwarding is disabled. Networking will not work.
```
および

```
Queue error - onFetchMessagesLongPolling - getaddrinfo EAI_AGAIN intake.synthetics.datadoghq.com
```

**解決策**: ホストで `net.ipv4.ip_forward` が有効になっていることを確認します。

### プライベートロケーションコンテナの読み取り専用ルートファイルシステムの要件 {#read-only-root-file-system-requirements-for-private-location-containers}

プライベートロケーションコンテナが適切に動作するには、特定のフォルダやファイルへの読み書きアクセス権が必要です。読み取り専用のルートファイルシステムでは、書き込みアクセス権を必要とする重要な操作が行えないため、起動が妨げられます。

起動中、コンテナはセキュリティ上の理由からビルドプロセス中にメタデータが削除されたバイナリに対して Linux ケーパビリティを設定します。これにより、デフォルトでは `root` ユーザーによる実行に制限されます。プライベートロケーションは `dog` ユーザーとして実行されるため、コンテナは適切に実行できるよう権限を再適用する必要があります。読み取り専用ファイルシステムではこれらの権限更新ができないため、起動に失敗します。

### `OOM`エラーによって強制終了されたプライベートロケーションコンテナ {#private-location-containers-killed-by-oom-errors}

`Out Of Memory`エラーによって強制終了されたプライベートロケーションコンテナは、ワーカーのリソースが枯渇していることを示しています。プライベートロケーションコンテナに[十分なメモリリソース][101]があることを確認します。

### `Invalid mount config`プライベートロケーション実行時のエラー {#invalid-mount-config-error-when-running-private-locations}

このエラーは、Windows ベースのコンテナで、サポートされていない単一ファイルのマウントを試みた際に発生します。**解決策**: バインドマウントのソースがローカルディレクトリであることを確認します。詳細については、[Docker mount volume][102] のドキュメントを参照します。

[101]: /ja/synthetics/private_locations#private-location-total-hardware-requirements
[102]: https://docs.docker.com/engine/reference/commandline/run/#mount-volume--v---read-only
[103]: https://docs.datadoghq.com/ja/synthetics/platform/private_locations/?tab=docker#datadog-private-locations-endpoints

{{% /tab %}}
{{% tab "Windows" %}}

### Synthetics Private Location Worker サービスの再起動 {#restarting-synthetics-private-location-worker-service}

プライベートロケーションがインストール時に指定された構成でインストールされていることを確認します。GUI または PowerShell を使用してサービスを再起動します。

#### GUI を使用する方法 {#gui-method}

1. {{< ui >}}Start{{< /ui >}} メニューで {{< ui >}}Services{{< /ui >}} を検索します。
1. {{< ui >}}Services{{< /ui >}} を開きます(どのユーザーアカウントでも使用できます)。
1. {{< ui >}}Services (Local){{< /ui >}} で `Datadog Synthetics Private Location` を探します。
1. サービスを右クリックし、{{< ui >}}Restart{{< /ui >}} を選択します。

ワーカーは {{< ui >}}Local Service{{< /ui >}} アカウントで実行されます。タスクマネージャーの {{< ui >}}Details{{< /ui >}} タブで `synthetics-pl-worker` プロセスを探し、これを確認します。

#### PowerShell を使用する方法 {#powershell-method}

1. スクリプト実行権限を持つ {{< ui >}}Windows PowerShell{{< /ui >}} を開きます。
1. 次を実行します: `Restart-Service -Name "Datadog Synthetics Private Location"`

### Synthetics Private Location Worker の稼働時間の維持{#maintaining-synthetics-private-location-worker-uptime}

**前提条件**: スケジュールされたタスクを作成する権限を持つユーザーとしてマシンにログインします。

**クラッシュからの復旧**: ワーカーが停止した場合に再起動する PowerShell スクリプトを実行する Windows のスケジュールされたタスクを作成します。これにより、クラッシュ後の自動復旧が保証されます。

**自動起動**: インストール時に構成ファイルを指定した場合、`Datadog Synthetics Private Location` Windows サービスは自動的に起動します。{{< ui >}}Services{{< /ui >}} ツールでサービスが実行されていることを確認します。このサービスは自動再起動を処理します。

### 自己署名証明書エラー {#self-signed-certificate-errors}

Windows プライベートロケーションでは、起動直後にこのエラーが表示されることがあります。

```
Queue error - onFetchMessagesLongPolling - self-signed certificate in certificate chain
Error: self-signed certificate in certificate chain
    at Function.QueueError.fromHTTPError (dist/build/index.js:272629:12)
    at DatadogQueue.receiveMessages (dist/build/index.js:272186:48)
    at processTicksAndRejections (node:internal/process/task_queues:105:5)
    at Worker.fetchMessagesLongPolling (dist/build/index.js:26244:24)
    at Worker.doOneLoop (dist/build/index.js:25810:45)
```

**症状**: 
- エラーメッセージがログに繰り返し記録されます。
- Windows ホストから Web サイトを閲覧すると、証明書チェーンが変更されているように見えます(たとえば、Datadog のサイトでは、信頼された認証局の代わりに自己署名の中間証明書が表示されます)。

**原因**: このエラーは、ネットワークトラフィックに対して**ディープパケットインスペクション (DPI)** または TLS インスペクションが実行されている場合に発生します。DPI は SSL/TLS (Secure Sockets Layer/Transport Layer Security) トラフィックを傍受、復号、再暗号化します。このプロセスの間、プライベートロケーションは自己署名証明書を含む証明書チェーンを受け取ります。 

**解決策**: 

- カスタムの自己署名[ルート証明書][101]をプライベートロケーションにアップロードします。
- Windows プライベートロケーションのログでエラーが報告されなくなったことを確認します。

```
"Queue error - onFetchMessagesLongPolling - self-signed certificate in certificate chain
Error: self-signed certificate in certificate chain"
```

TLS インスペクションをバイパスしない場合、Windows プライベートロケーションはテストメッセージを取得できず、エラー状態のままになります。

[101]: /ja/synthetics/platform/private_locations?tab=windowsservice#root-certificates

{{% /tab %}}
{{< /tabs >}}

### sudo または dog ユーザーのパスワードプロンプト {#password-prompts-for-sudo-or-dog-user}

プライベートロケーションユーザー (`dog`) が適切に動作するには、`sudo` アクセス権が必要です。このユーザーは通常、コンテナの起動時に権限を受け取ります。`dog` ユーザーの `sudo` アクセス権を制限したり、コンテナが `dog` ユーザー (UID (ユーザー識別子) 501) として実行されるのを妨げたりするポリシーがないことを確認します。

さらに、プライベートロケーションバージョン `>v1.27` は `clone3` システムコールに依存しています。古いコンテナランタイム環境 (Docker バージョン <20.10.10) では、デフォルトの `seccomp` ポリシーで `clone3` がサポートされていない場合があります。

**解決策**: ランタイムバージョンを更新する、`clone3` をポリシーに手動で追加する、または `unconfined` seccomp ポリシーを使用して、ランタイムの `seccomp` ポリシーに `clone3` が含まれていることを確認します。詳細は [Docker の `seccomp` ドキュメント][13]をご覧ください。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[2]: /ja/synthetics/metrics/#api-tests
[3]: /ja/synthetics/guide/api_test_timing_variations/
[4]: https://chrome.google.com/webstore/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[5]: chrome://extensions/?id=kkbncfpddhdmkfmalecgnphegacgejoa
[6]: https://chromeenterprise.google/policies/#ExtensionSettings
[7]: /ja/synthetics/api_tests/?tab=httptest#make-a-request
[8]: /ja/synthetics/browser_tests/#test-details
[9]: /ja/synthetics/settings/?tab=createfromhttptest#global-variables
[10]: /ja/synthetics/browser_tests/#use-global-variables
[11]: https://ip-ranges.datadoghq.com/synthetics.json
[12]: /ja/synthetics/api_tests/http_tests/?tab=requestoptions#configure-the-test-monitor
[13]: https://docs.docker.com/engine/security/seccomp/
[14]: /ja/synthetics/guide/step-duration
[16]: /ja/synthetics/network_path_tests/#agent-configuration
[17]: /ja/network_monitoring/network_path/setup/?tab=linux#increase-the-number-of-workers
[18]: /ja/synthetics/guide/identify_synthetics_bots/