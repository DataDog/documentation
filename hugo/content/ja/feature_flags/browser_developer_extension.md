---
description: Datadog Browser SDK developer extension を使用して、ブラウザで機能フラグを閲覧し、ローカルでオーバーライドします。
further_reading:
- link: /feature_flags/client/javascript/
  tag: ドキュメント
  text: JavaScript Feature Flags
- link: /feature_flags/implementation_patterns/local_flag_overrides/
  tag: ドキュメント
  text: マルチプロバイダーパターンを使用したフラグのローカルオーバーライド
- link: /feature_flags/concepts/variants_and_flag_types/
  tag: ドキュメント
  text: バリアントとフラグタイプ
title: ブラウザ開発者用拡張機能
---
## 概要 {#overview}

Chrome 用の [Datadog Browser SDK developer extension][1] には、[**Feature Flags**](機能フラグ) タブが含まれています。このタブには組織の機能フラグが一覧表示され、ブラウザ上でローカルにオーバーライドできます。このタブを使用すると、Datadog のフラグ設定を変更せずに、さまざまなフラグ値でアプリケーションがどう動作するかを確認できます。

オーバーライドは、お使いのブラウザにのみ適用されます。これらが Datadog に送信されることはなく、他のユーザーにも影響しません。

{{< img src="feature_flags/devtools_extension/flags-tab-overview.png" alt="[Feature Flags] タブに、[Feature Flag Overrides] の見出し、US1 の [Connected](接続済み) バッジ、フィルター行、バリアントボタン付きのフラグ一覧が表示されています。" style="width:100%;" >}}

この拡張機能には、Browser SDK の動作を調査するための他のタブも含まれています。このページでは、[**Feature Flags**] タブについて説明します。

## 前提条件 {#prerequisites}

開始する前に、以下が必要です。

- Google Chrome。
- 商用の [Datadog サイト][2] にある Datadog 組織の機能フラグへのアクセス権: US1 (`datadoghq.com`)、US3 (`us3.datadoghq.com`)、US5 (`us5.datadoghq.com`)、EU1 (`datadoghq.eu`)、AP1 (`ap1.datadoghq.com`)、または AP2 (`ap2.datadoghq.com`)。Datadog for Government サイトはサポートされていません。
- [Datadog Feature Flags SDK for JavaScript][3] で計装されたブラウザアプリケーション。
- OpenFeature プロバイダースタックに組み込まれた `DatadogDevtools` ラッパー。[DatadogDevtools ラッパーを追加する](#add-the-datadogdevtools-wrapper)を参照します。

## 拡張機能のインストール {#install-the-extension}

Chrome ウェブストアから [Datadog Browser SDK developer extension][1] をインストールします。

## DatadogDevtools ラッパーの追加 {#add-the-datadogdevtools-wrapper}

`DatadogDevtools` は、別のプロバイダーをラップする OpenFeature プロバイダーです。これは拡張機能が設定したオーバーライドを読み取り、一致するフラグキーに対してそれらを返し、その他のすべての評価をラップしているプロバイダーに委譲します。これがないと、タブに [**DatadogDevtools not detected**](DatadogDevtools が検出されません) という通知が表示されます。オーバーライドを設定することは可能ですが、ラッパーが配置されるまでそれらは適用されません。

`DatadogDevtools` を `@datadog/openfeature-browser` からインポートしてプロバイダーを渡し、OpenFeature API を通じてラッパーを登録します: 

{{< code-block lang="javascript" >}}
import { DatadogProvider, DatadogDevtools } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  env: '<ENV_NAME>',
});

await OpenFeature.setProviderAndWait(new DatadogDevtools(provider));
{{< /code-block >}}

`site` を組織が使用する [Datadog サイト][2] に設定します。拡張機能のドロップダウンで選択したサイトと同じサイトを使用します。それらが異なる場合、ある組織のフラグカタログからバリアントを閲覧・選択している一方で、アプリケーションは別の組織のカタログに対してフラグを解決することになります。

このラッパーは任意の OpenFeature プロバイダーを受け入れるため、ローカル開発ビルドで `InMemoryProvider` をラップして使用することもできます。アプリケーションが複数のドメインに対してプロバイダーを登録している場合は、それぞれをラップします。

<div class="alert alert-warning">ローカルオーバーライドは Datadog のフラグ設定をバイパスし、ブラウザストレージに書き込める人なら誰でも設定できます。本番環境のアプリケーションでエンドユーザーがフラグの動作を変更できないよう、ラッパーを非本番ビルドに限定してください。</div>

### オーバーライドの適用確認 {#confirm-that-an-override-applied}

`DatadogDevtools`は、プロバイダーの初期化時に一度だけオーバーライドを読み取ります。値の取得元を確認するには詳細メソッドでフラグを評価します。オーバーライドされたフラグは、`reason` が `STATIC`、`flagMetadata.overridden` が `true` に設定された状態で解決されます。

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
const details = client.getBooleanDetails('<FLAG_KEY>', false);

console.log(details.value, details.reason, details.flagMetadata.overridden);
{{< /code-block >}}

宣言された型と一致しない値を持つオーバーライドは、初期化時にラッパーが読み取る際に無視され、ラッパーはブラウザコンソールに警告を記録します。整数型のオーバーライドには、小数を指定できません。

## [Feature Flags] タブの表示 {#open-the-feature-flags-tab}

1. Chrome でアプリケーションを開きます。
2. Chrome DevTools を開きます (Mac では `Cmd+Opt+I`、Windows または Linux では `F12`)。
3. [**Browser SDK**] パネルを選択します。表示されない場合は、DevTools のタブバーにあるオーバーフローメニュー (`»`) を選択します。
4. [**Feature Flags**] タブを選択します。
5. サインインする前に、ドロップダウンから Datadog サイトを選択します。サイトの選択によって、サインイン先とフラグ一覧の取得元になる Datadog 組織が決まります。次に、[**Sign in to Datadog**](Datadog にサインイン) をクリックします。

{{< img src="feature_flags/devtools_extension/flags-tab-connect.png" alt="[Feature Flags] タブのサインイン画面。Datadog サイトのドロップダウンが US1 に設定され、[Sign in to Datadog] ボタンが表示されています。" style="width:100%;" >}}

認証情報はブラウザセッションの間保存され、セッションが終了すると消去されます。サインアウトしてセッションを無効にするには、[**Disconnect**](接続解除) をクリックします。Datadog の [**Organization Settings > Authorized Applications**](組織設定 > 承認済みアプリケーション) から、拡張機能のアクセス権を取り消すこともできます。

## フラグの閲覧とフィルタリング{#browse-and-filter-flags}

このタブには、[**Feature Flag Overrides**] の見出しと、接続先の Datadog サイトを確認できるバッジが表示されます。リストの上部には、利用可能なフラグの数が表示されます。各フラグには、名前、キー、説明、バリアントボタンが表示されます。

リストを絞り込むには、フィルタ行を使用します。

| フィルター | 説明 |
| --- | --- |
| **[Filter your feature flags](機能フラグをフィルタリング)** | フラグ名、キー、またはタグで絞り込みます。|
| **[My Feature Flags](自分の機能フラグ)** | 自分が作成したフラグのみを表示します。|
| **[My Teams](自分のチーム)** | 所属するチームのタグが付いたフラグのみを表示します。|
| **[Type](型)** | Boolean、String、Integer、Number、または JSON のフラグのみを表示します。|
| **[Tags](タグ)** | 選択したタグが 1 つ以上付いているフラグのみを表示します。|

## フラグのオーバーライド {#override-a-flag}

リストからフラグをオーバーライドするには、そのバリアントボタンのいずれかをクリックします。

バリアントとして定義されていない値を設定するには、[**Add a custom override**](カスタムオーバーライドを追加) を展開します。フラグキーを入力し、値の型を選択して、値を入力します。すでにオーバーライドが設定されているキーを適用すると、既存の値が置き換えられます。フラグの型と一致しない値は、保存される前に拡張機能のUIで拒否されます。

オーバーライドされたフラグは、リスト上部で強調表示される [**Local overrides**](ローカルオーバーライド) セクションに移動し、そこに有効なオーバーライドの数が表示されます。選択されたバリアントは強調表示され、各行にはその行のオーバーライドだけを削除するための元に戻すコントロールがあります。オーバーライドを一括で削除するには、タブの下部にある [**Clear all**](すべてクリア) をクリックします。[すべてのオーバーライドの削除](#clear-all-overrides)を参照します。

オーバーライド行には、警告が表示されることもあります: 

| 警告 | 説明 |
| --- | --- |
| 赤色で強調表示された行 | 保存されたオーバーライドの型がフラグの型と一致しないため、オーバーライドは適用されません。型が一致しないオーバーライドは、プロバイダーの初期化時に無視され、ブラウザコンソールに警告として記録されますが、ページを再読み込みする前にタブで型の不一致を確認できます。|
| フラグキーの下に淡色で表示された注記 | オーバーライドの設定後にフラグがアーカイブまたは削除されたため、このフラグは組織のフラグカタログに存在しなくなっています。オーバーライドは引き続き解決されます。このメモは情報提供を目的としています。|

{{< img src="feature_flags/devtools_extension/flags-tab-local-overrides.png" alt="[Feature Flags](機能フラグ) タブのリスト上部にある [Local overrides](ローカルオーバーライド) セクションでは、[Clear all](すべてクリア) ボタンと [Refresh Page](ページを更新) ボタンの上に、2 つのアクティブなオーバーライドが強調表示されています。" style="width:100%;" >}}

## アプリケーションにオーバーライドを適用する {#apply-overrides-to-your-application}

オーバーライドは設定するとすぐに保存されますが、`DatadogDevtools`はプロバイダーが初期化されるときに一度だけ読み取ります。オーバーライドの設定や元に戻す操作は、実行中のページには影響しません。新しい値を反映させるには、タブの下部にある [**Refresh Page**] をクリックしてページを再読み込みします。

## オーバーライドを管理 {#manage-overrides}

オーバーライドは Datadog へのサインインとは無関係に保持されます。サインアウト、DevTools の終了、ブラウザの再起動を行っても、オーバーライドはそのまま残ります。ページにオーバーライドがあり、サインアウトしている場合、接続画面にはそのページに保存されているオーバーライドの数が表示されます。また、[**Clear all**] も表示されるため、サインインせずにオーバーライドを削除できます。

テストが終了したら、個々のオーバーライドを元に戻すか、[**Clear all**] をクリックしてからページを再読み込みし、アプリケーションが再び Datadog からフラグを解決するようにします。

### Datadog サイトごとのオーバーライドの適用範囲 {#overrides-are-scoped-to-a-datadog-site}

オーバーライドは Datadog サイトごとに個別に保存されます。あるサイトに接続中に設定したオーバーライドは、別のサイトに接続している間は適用されません。

ドロップダウンで別のサイトを選択すると、適用されるオーバーライドが切り替わります。タブには [**Reload to apply `<SITE>`'s overrides**] バナーが表示され、ページは再読み込みするまで、読み込み時のオーバーライドを使用し続けます。元のサイトを再度選択すると、そのサイトのオーバーライドが復元されます。サイトを切り替えても、オーバーライドが削除されることはありません。

### すべてのオーバーライドをクリア {#clear-all-overrides}

[**Clear all**] では、確認を求めた後にオーバーライドを一括で削除します。削除される内容は、サインインしているかどうかによって異なります。

| 状態 | スコープ |
| --- | --- |
| サインイン済み | 接続されているサイトのオーバーライドのみを削除します。他のサイトのオーバーライドはそのまま残ります。|
| サインアウト済み | 操作の対象を特定のサイトに限定するための接続先サイトがないため、すべてのサイトのオーバーライドを削除します。確認メッセージにその旨が記載されています。|

オーバーライドをクリアした後、タブに再読み込みを促すメッセージが表示されます。ページを再読み込みするまで、クリアされたオーバーライドが適用され続けます。

## トラブルシューティング {#troubleshooting}

### 認証エラー: Only one web auth flow is allowed at a time {#authentication-error-only-one-web-auth-flow-is-allowed-at-a-time}

拡張機能の認証時に、「Only one web auth flow is allowed at a time」というエラーが表示されることがあります。これは、Datadogのログインプロンプトが表示されたブラウザウィンドウが複数開いていることを示している可能性があります。

{{< img src="feature_flags/devtools_extension/flags-tab-auth-error.png" alt="拡張機能のサインイン画面に表示されたエラー: Only one web auth flow is allowed at a time" style="width:80%;" >}}

エラーの解決手順

1. ログインプロンプトが表示されている、ほかのブラウザウィンドウを閉じます。
2. ブラウザ拡張機能の [**Feature Flags**] タブに戻ります。
3. [**Sign in to Datadog**](Datadog にサインイン) をクリックし、認証を完了します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://chromewebstore.google.com/detail/datadog-browser-sdk-devel/boceobohkgenpcpogecpjlnmnfbdigda
[2]: /ja/getting_started/site/
[3]: /ja/feature_flags/client/javascript/