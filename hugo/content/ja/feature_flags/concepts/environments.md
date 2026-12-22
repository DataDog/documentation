---
description: Datadog Feature Flags の環境がデプロイステージ間でフラグ設定をどのように分離するかを学びます。
further_reading:
- link: /getting_started/feature_flags/
  tag: ドキュメント
  text: Feature Flags の基本
- link: /feature_flags/concepts/variants_and_flag_types
  tag: ドキュメント
  text: バリアントとフラグタイプ
- link: /feature_flags/concepts/targeting_rules
  tag: ドキュメント
  text: ターゲティングルールとフィルター
- link: /feature_flags/concepts/permissions/#environment-permissions
  tag: ドキュメント
  text: 環境の権限
title: 環境
---
## 概要 {#overview}

環境は、開発、ステージング、本番など、ソフトウェアデリバリーライフサイクルにおける異なるデプロイステージやモードを表します。フラグ設定は環境ごとに分離されます。他の環境に影響を与えずに、ある環境でフラグを有効化、無効化、上書きしたり、ターゲティングルールを設定したりできます。

## 環境の管理 {#manage-environments}

[**Feature Flags > Settings > Environments**](設定 > 環境)から環境を管理します:

{{< img src="feature_flags/concepts/environments-list-2.png" alt="Feature Flags の設定にある環境の一覧。" style="width:100%;" >}}

### 環境の追加 {#add-an-environment}

1. [[**Feature Flags > Settings > Environments**]][1] に移動します。
2. [**Create Environment**](環境を作成)をクリックします。
3. 環境名、クエリ、本番環境かどうかを設定します。

### 環境の編集 {#edit-an-environment}

1. [[**Feature Flags > Settings > Environments**]][1] に移動します。
2. 編集する環境をクリックします。
3. 環境設定を更新して保存します。

### 環境の削除 {#delete-an-environment}

1. [[**Feature Flags > Settings > Environments**]][1] に移動します。
2. 削除する環境にカーソルを合わせ、ゴミ箱アイコンをクリックします。

環境を削除すると、その[環境権限][2]も削除されます。

## 環境権限 {#environment-permissions}

[環境権限][2]を使用して、環境内のフラグを変更できるユーザーや、環境自体を編集または削除できるユーザーを制御します。環境に環境権限がある場合、その編集や削除には環境へのエディターアクセス権が必要です。

## デフォルト環境 {#default-environments}

デフォルトでは、Datadog は組織用に 3 つの環境を作成します:

- **Development** 
- **Staging** 
- **Production** 

これらの環境を変更したり、チームのコードデプロイ方法に合わせて新しい環境を追加したりできます。

## 本番環境 {#production-environments}

環境を**本番**としてマークすると、その環境での変更が顧客に影響を与える可能性があることを示します。本番環境は、変更時の承認必須など、追加のガバナンス制御をサポートしています。

## 環境クエリ {#environment-queries}

各環境は、**名前**と一連の**クエリ**で構成されています。クエリは、アプリケーションが実行時に送信する `env` または `DD_ENV` という文字列です。

環境ごとに複数のクエリを設定すると、`env` の値を、RUM、APM、StatsD に渡す環境と一致させることができます。例えば、テレメトリでは `staging-eu` と `staging-us` を別々の `env` 値として使用し、Feature Flags では両方を 1 つの **Staging** 環境にマッピングできます。これにより、Staging 全体でフラグを有効にする際に、複数の Staging 環境にフラグ設定を複製する必要がなくなります。

## SDK での環境の接続 {#connect-environments-in-the-sdk}

使用する `env` の値は、`staging-us` や `production` など、目的の Feature Flags 環境に設定されたクエリと一致する必要があります。RUM、APM、またはトレーシングで `env` または `DD_ENV` をすでに設定している場合は、Feature Flags にも *同じ値* を使用します。

### クライアントサイドアプリケーション {#client-side-applications}

Datadog OpenFeature プロバイダーの初期化時に `env` を設定します (RUM と同じ値):

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: 'datadoghq.com',
  env: 'staging-us', // Must match an environment query in Feature Flags
  service: '<SERVICE_NAME>',
  version: '1.0.0',
});

await OpenFeature.setProviderAndWait(provider);
```

### サーバーサイドアプリケーション {#server-side-applications}

`DD_ENV` をアプリケーションコード内ではなく、デプロイ環境 (シェル、コンテナ、またはオーケストレーター) で設定します:

{{< code-block lang="bash" >}}
export DD_ENV=staging-us  # Must match an environment query in Feature Flags
export DD_API_KEY='<DATADOG_API_KEY>'
# Required only for PHP
# export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
{{< /code-block >}}

これらの設定は、すべてのサーバー SDK に適用されます。PHP では、明示的なソースの選択も必要です。組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。言語ごとのセットアップについては、[Server-Side Feature Flags](/feature_flags/server/) を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/settings/environments
[2]: /ja/feature_flags/concepts/permissions/#environment-permissions