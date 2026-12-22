{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiling_tab_in_explorer.png" 
alt="Sessions Explorer のブラウザプロファイリングタブ。"
style="width:100%;" /%}

ブラウザプロファイリングは、アプリケーションがユーザーのブラウザでどのように動作するかを可視化し、ページ読み込み時やページライフサイクル中にアプリケーションが応答しなくなる根本原因を理解するのに役立ちます。プロファイリングデータを RUM インサイトと併用することで、[Long Animation Frame (LoAF)][1] 中にどのコードが実行されるか、また JavaScript の実行やレンダリングタスクがユーザーが体感するパフォーマンスにどのような影響を与えるかを特定できます。

開始するには、RUM SDK 設定でブラウザプロファイリングを有効にします。有効にした後、プロファイリングされたイベントサンプルをクリックすると、詳細なプロファイリングデータが表示されます。

### セットアップ {% #setup %}

#### ステップ 1 - RUM のセットアップ {% #step-1-set-up-rum %}

{% alert %}
Browser SDK バージョン 7.17 以降が *推奨* されます (バージョン 6.12 以降が必須です)。
{% /alert %}

データを収集するには、[RUM Browser Monitoring][2] を設定します。

#### ステップ 2 - プロファイリングのサンプリングレートの設定 {% #step-2-configure-the-profiling-sampling-rate %}

1. RUM SDK を初期化し、プロファイリングされるセッションの割合を決める `profilingSampleRate` を設定します (たとえば、25% なら取り込まれた 100 セッションのうち 25 セッションでプロファイリングが実行されます)。
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      profilingSampleRate: 25,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

2. Web サーバーを設定し、HTML ページの配信時に HTTP レスポンスヘッダー `Document-Policy: js-profiling` を付けるようにします:
    ```javascript
        app.get("/", (request, response) => {
            … 
            response.set("Document-Policy", "js-profiling");
            …
        });
    ```

3. **クォータチェック**: プロファイリング対象のセッションを開始する前に、SDK はクォータ API にリクエストを送信し、現在の RUM セッションでプロファイリングデータを収集するかどうかを判断します。

    [プロキシ][3] または [CSP][4] を使用している場合は、サイトの標準取り込みオリジンの `quota.` サブドメインも許可する必要があります (例: US1 の場合は `https://quota.browser-intake-datadoghq.com` で、`/api/v2/profiling/quota` エンドポイントを提供します)。サイトごとのクォータエンドポイントの全リストについては [サポートされているエンドポイント][5] セクションを参照し、サブドメイン固有のリクエストのルーティングの詳細については [プロキシ設定のドキュメント][3] を参照してください。

4. 必要に応じて、クロスオリジンリソース共有 (CORS) を設定します。

      このステップは、JavaScript ファイルが HTML とは異なるオリジンから提供されている場合にのみ必要です。たとえば、HTML が `cdn.com` から提供され、JavaScript ファイルが `static.cdn.com` から提供されている場合、プロファイラーが JavaScript ファイルを認識できるように CORS を有効にする必要があります。詳細については、[ブラウザのプロファイリングと CORS](#cors) セクションを参照してください。
    
    CORS を有効にするには:

    - `crossorigin="anonymous"` 属性を `<script/>` タグに追加します
    - JavaScript レスポンスに `Access-Control-Allow-Origin: *` HTTP ヘッダー（または適切なオリジン値）が含まれていることを確認します
    
       ```javascript
       app.get("/", (request, response) => {
           … 
           response.header("Access-Control-Allow-Origin", "*");
           response.header("Access-Control-Allow-Headers",
           …
       });
       ```

{% collapse-content title="ブラウザのプロファイリングと CORS" id="cors"%}

##### クロスオリジンスクリプト (CORS) の要件 {% #requirements-for-cross-origin-scripts-cors %}

スクリプトの実行情報やアトリビューション情報をパフォーマンスエントリに表示し (ブラウザプロファイリングでキャプチャし) たい場合、リソース (JavaScript ファイルなど) は、測定を行うオリジン (アプリケーション) との共有を明示的に許可する CORS ヘッダーを使って取得する必要があります。

要約すると、

- スクリプトが同一オリジンのソースから読み込まれる場合、アトリビューションが許可され、このスクリプトに起因するプロファイリングデータを確認できます。
- スクリプトが、ページのオリジンを許可する `Access-Control-Allow-Origin` などの許容的な CORS ポリシー_なしで_クロスオリジンから読み込まれる場合、アトリビューションはブロックされ、このスクリプトに起因するプロファイリングデータは表示されません。

この CORS ポリシーにより、プロファイリングは、他のオリジンによってプロファイリングされることが明示的に意図されたスクリプトのみに制限されます。

##### CORS とブラウザプロファイリングの関係{% #how-does-cors-relate-to-browser-profiling %}

Datadog のブラウザプロファイラー ([JS Self-Profiling API][6] を使用) を起動すると、プロファイラーは JavaScript 実行のスタックトレースをキャプチャできますが、_アトリビューション_ (関数名、URL など) が含まれるのは以下のスクリプトのみです:

- プロファイリングを開始するページと同じオリジンを持つスクリプト
- CORS を使用して明示的にオプトインしたクロスオリジンスクリプト

これにより、セキュリティ境界を越えて実行の詳細が漏れるのを防ぎ、サードパーティのコンテンツとユーザーを保護します。

##### crossorigin="anonymous" 属性が必要な理由{% #why-is-the-crossoriginanonymous-attribute-needed %}

`crossorigin="anonymous"` 属性がない場合、ブラウザはスクリプトに対して CORS 対応のリクエストを行いません。ブラウザは CORS を使用せずにスクリプトを取得します。つまり:

- CORS ポリシーは適用されません。
- 認証情報 (Cookie、HTTP 認証など) は送信されません。
- 取得されたスクリプトは、パフォーマンスエントリやスタックトレースで詳細な帰属情報を表示する対象にはなりません。これらのスタックフレームは「(anonymous)」と表示されるか、アトリビューションなしで表示されます。

クロスオリジンのスクリプトのプライバシーを保護するため、_双方_が情報共有に同意する必要があります。
- ページは `crossorigin="anonymous"` を使用して、CORS 対応のフェッチを明示的に要求する必要があります。
- サーバーはレスポンスに `Access-Control-Allow-Origin` ヘッダーを含めて、これを許可する必要があります。

スクリプトが JS Self-Profiling API でアトリビューションの対象となるのは、両方の条件が満たされた場合のみです。

{% /collapse-content %}

#### ステップ 3 - ソースマップのアップロード {% #step-3-upload-your-source-maps %}

本番環境のコードから収集されたプロファイルには、縮小化された関数名、ファイルパス、行番号、列番号が含まれます。Datadog は JavaScript ソースマップを使用し、フレームグラフ、コール階層、関数リストで、これらを元のソースコードに対応付けます。

ビルドまたは CI パイプラインの一環として、[`datadog-ci`][11] または [Datadog ビルドプラグイン][12] を使用してソースマップをアップロードします。ソースマップがアップロードされていない場合、プロファイルには縮小化された関数名とコード上の位置が表示されます。

Datadog では、ソースマップと Debug ID を照合することを推奨しています。Debug ID は、バンドル URL、サービス、バージョンに依存せずに、JavaScript バンドルとソースマップを関連付けます。Browser SDK バージョン 7.16.0 以降では、Debug ID がプロファイルとともに送信されます。この最低要件のバージョンは、[JavaScript ソースマップのアップロード][11] で説明されているエラースタックトレースの縮小化解除に必要なバージョンよりも新しいものです。

ソースマップと Debug ID を照合するには、ビルド後に以下のコマンドを実行します。これには `@datadog/datadog-ci` バージョン 5.24.0 以降が必要です:

```shell
# Inject Debug IDs into your bundles and source maps after the build
datadog-ci sourcemaps inject /path/to/dist

# Upload the source maps and the corresponding JavaScript bundles
datadog-ci sourcemaps upload /path/to/dist --debug-id
```

`--debug-id` とともに `--service`、`--release-version`、`--minified-path-prefix` を渡さないようにします。

以前の Browser SDK バージョンを使用している場合は、代わりにサービスとバージョンごとにソースマップをアップロードします。`--service` と `--release-version` の値は、RUM SDK の初期化時に設定した `service` と `version` に一致する必要があります。両方の方法とビルドプラグインのオプションについては、[Upload JavaScript source maps][11] を参照します。

#### ステップ 4 - ページ読み込み中のプロファイルの収集 (任意) {% #step-4-collect-profiles-during-page-load-optional %}

デフォルトでは、Browser SDK は `datadogRum.init()` を呼び出したときにプロファイラーを開始します。ページの読み込みからその時点までの動作はキャプチャされません。

ページ読み込み全体をプロファイリングするには、早期収集スクリプトをページに追加します。これは非常に小さなスクリプト(gzip 圧縮時で約 250 バイト)で、他の何よりも先にプロファイラーを開始します。SDK が起動すると、実行中のプロファイラーを引き継ぐため、最初のプロファイルはページの開始時からの時間をカバーします。

{% alert %}
早期収集には、Browser SDK バージョン 7.20.0 以降と、[ステップ 1](#step-1---set-up-rum) および [ステップ 2](#step-2---configure-the-profiling-sampling-rate) で説明されている設定(`Document-Policy: js-profiling` HTTP レスポンスヘッダーを含む)が必要です。これは、[JS Self-Profiling API][6] を実装しているブラウザ(Chrome や Edge などの Chromium ベースのブラウザ)でサポートされています。
{% /alert %}

早期収集スクリプトを、アプリケーションスクリプトや RUM SDK バンドルより前の、ページの最初のスクリプトとして追加します: 

```html
<head>
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js"></script>

  <!-- Your RUM SDK bundle and other scripts come after -->
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"></script>
  <script>
    window.DD_RUM.init({ /* ... */ profilingSampleRate: 25 })
  </script>
</head>
```

`async` または `defer` 属性は追加しないでください。スクリプトは他のスクリプトより前に、同期的に実行される必要があります。このスクリプトは Datadog CDN から提供され、RUM SDK バンドル(この例では `us1/v7`)と同じデータセンターパスとメジャーバージョンを使用しており、そのメジャーバージョン内で自動的に更新されます。ブラウザがキャッシュするため、ダウンロードは一度だけで済み、以降のページ読み込みではキャッシュされたコピーが使用されます。

スクリプトは変更しないでください。設定オプションはありません。

{% collapse-content title="早期収集スクリプトのインライン化" id="early-collection-inline" %}

CDNからスクリプトを読み込む代わりに、`https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js` の内容をコピーして、ページの最初のスクリプトとしてインラインの `<script>` タグに貼り付けることもできます。これによりスクリプトのリクエストを回避できますが、コピーしたスクリプトは更新されません。CDNからスクリプトを読み込むのが、将来にわたって最も確実な方法です。

```html
<head>
  <script>
    /* Content of datadog-early-collection.js */
  </script>
  <!-- Your RUM SDK bundle and other scripts come after -->
</head>
```

{% /collapse-content %}

##### 想定される動作 {% #what-to-expect %}

- **このスクリプトはデータを送信しません**: プロファイラーを開始するだけです。収集されたプロファイルは、他のプロファイルと同様にSDKによって送信されます。
- **サイレントフォールバック**: `Document-Policy: js-profiling` ヘッダーがない場合、またはブラウザが JS Self-Profiling API をサポートしていない場合、スクリプトは何も実行せず、エラーもログに記録しません。その後、早期収集を行わない場合と同様に、`init()` を呼び出すと SDK がプロファイリングを開始します。
- **複数回含めても安全**: スクリプトが複数回評価された場合(例えば、共有レイアウトとページテンプレートの両方から)、最初の評価が使用され、その他は何も実行されません。

### プロファイリングの調査 {% #explore-profiling %}

#### [Sessions Explorer](セッションエクスプローラー) 内 {% #within-the-sessions-explorer %}

プロファイリングデータはロングタスクでキャプチャされ、アクション、ビュー、バイタル、およびセッションに集約されます。`@profiling.has_profile` を使用してプロファイリングされたイベントに絞り込み、どのコードが実行され、それがユーザー体験にどう影響したかを確認します。これはセッション、ビュー、アクション、バイタル、およびロングタスクで利用可能です。
- **[View panel](ビューパネル)**: 新しいタブにプロファイリングデータを表示します。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_view_panel.png" alt="[Browser profiling](ブラウザプロファイリング) タブを [View panel] に表示" style="width:100%;" /%}

- **[Long Task panel](ロングタスクパネル)**: [Performance](パフォーマンス) タブにプロファイリングデータを表示します。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer.png" alt="[Long Task panel] 内のブラウザプロファイリングデータ" style="width:100%;" /%}

- **[Vitals panel](バイタルパネル)**: 新しいタブにプロファイリングデータを表示します。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_vitals_panel.png" alt="[Vitals panel] 内の [Browser profiling] タブ" style="width:100%;" /%}

- **[Action panel](アクションパネル)**: 新しいタブにプロファイリングデータを表示します。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_action_panel.png" alt="[Action panel] 内の [Browser profiling] タブ" style="width:100%;" /%}

#### [Profiling](プロファイリング) ページ内 {% #within-the-profiling-page %}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience.png" alt="ブラウザプロファイリングの集計エクスペリエンス" style="width:100%;" /%}

[**Real User Monitoring > Investigate > Profiles**][10] の [Profiling] ページでは、複数のセッションにわたるプロファイリングデータを 1 か所で分析・比較できます。これを使用して、プロファイリングされたセッションを 1 つずつ調査する代わりに、システムレベルのパターンを見つけたり、最もリソースを消費している関数を比較したり、最適化の優先順位を付けたりできます。ガイド付きエクスペリエンスでは、以下の手順で進めます: 

1. **ビューに焦点を当てる**: 分析したいビューを選択します。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_1.png" alt="ブラウザプロファイリング集計エクスペリエンスのステップ 1: 選択するビューを表示" style="width:100%;" /%}

2. **測定値を選択する**: Core Web Vital、カスタム Vital、または RUM アクションを選択して詳細を調査します。オプションとして、バージョンや OS などの RUM 属性でフィルタリングしたり、p95 などの特定の分布に絞り込んだりできます。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_2.png" alt="ブラウザプロファイリング集計エクスペリエンスのステップ 2: 焦点を当てる測定値を表示" style="width:100%;" /%}

3. **比較(オプション)**: 異なるバージョン、OS タイプ、パーセンタイル範囲など、比較する 2 つのグループを定義して並べて比較し、それらの間のパフォーマンスの差異を特定します。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_3.png" alt="ブラウザプロファイリング集計エクスペリエンスのステップ 3: 比較方法を表示" style="width:100%;" /%}

4. **最も遅い関数の調査**: 集計されたプロファイルで最も時間を消費している関数を確認し、優先的に最適化すべき箇所を特定します。コール階層を探索して、それらの関数がどのように関連しているか、スタック全体でどこに時間が費やされているかを確認します。比較を選択した場合は、グループ A とグループ B の差異を確認できます。
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4a.png" alt="ブラウザプロファイリング集計エクスペリエンスのステップ 4: グループ間の比較結果を表示" style="width:100%;" /%}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4b.png" alt="ブラウザプロファイリング集計エクスペリエンスのステップ 4: フレイムグラフと上位メソッドリストを表示" style="width:100%;" /%}


#### [Optimization](最適化) ページ内 {% #within-the-optimization-page %}

**[Optimization] ページ**では、いくつかのコンテキストでプロファイリングデータが表示されます: 

- **[Troubleshoot](トラブルシューティング) セクション**では、Datadog が複数のビューにわたるロングタスクをサンプリングし、最も影響の大きい関数を特定します。この概要を使用して、JavaScript の実行時間がどこで費やされているか、どの関数がメインスレッドをブロックしているかを特定し、それらの関数を最適化して応答性を向上させます。

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_troubleshoot_section.png" alt="[Optimization] ページ内のブラウザプロファイリングの [Troubleshoot] セクションの例" style="width:100%;" /%}

- **[Event Waterfall](イベントウォーターフォール)** 内では、プロファイリングデータを含むロングタスクには黄色のプロファイリングアイコンが表示されます。これらのロングタスクイベントのいずれかをクリックすると、詳細なプロファイリングデータを含む [Long Task panel] が開きます。このパネルを使用して、ブロッキング関数を特定し、そのコールスタックをトレースし、スクリプトの実行がどのように応答性の低下に寄与しているかを把握します。

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_event_waterfall.png" alt="[Optimization] ページ内のブラウザプロファイリングの [Event Waterfall] の例" style="width:100%;" /%}

#### AI によるプロファイリングデータの分析 {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][7]**: ビュー、アクション、バイタル、またはロングタスクのサイドパネルから、イベントが遅延した原因を Bits Chat に尋ねます。[Profiling] ページで、セッション全体にわたるシステムレベルのボトルネックを特定するよう Bits Chat に依頼します。
- **[Datadog MCP Server][8]**: AI (人工知能) エージェントや IDE (統合開発環境) から、RUM (リアルユーザーモニタリング) イベントを検索し、そのプロファイリングデータを分析します。[`profiling` ツールセット][9]が必要です。

[1]: /ja/real_user_monitoring/guide/browser-sdk-upgrade/#collect-long-animation-frames-as-long-tasks
[2]: /ja/real_user_monitoring/setup/install/?platform=browser
[3]: /ja/real_user_monitoring/guide/proxy-rum-data
[4]: /ja/integrations/content_security_policy_logs
[5]: /ja/real_user_monitoring/setup/#supported-endpoints-for-sdk-domains
[6]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[7]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[8]: /ja/mcp_server/tools/#profiling
[9]: /ja/mcp_server/setup/#toolsets
[10]: https://app.datadoghq.com/rum/profiling
[11]: /ja/real_user_monitoring/guide/upload-javascript-source-maps/
[12]: /ja/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
