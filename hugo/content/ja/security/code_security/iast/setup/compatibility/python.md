---
code_lang: python
code_lang_weight: 50
title: Python の互換性要件
type: multi-code-lang
---
## アプリケーションセキュリティ機能のサポート {#application-security-capabilities-support}

以下のアプリケーションセキュリティ機能は、指定されたトレーサーバージョンの Python ライブラリでサポートされています。

| アプリケーションセキュリティ機能 | Python トレーサーの最小バージョン |
|----------------------------------------|-------------------------------|
| 脅威検知 | `1.9.0`                       |
| 脅威保護 | `1.10.0`                      |
| ブロックされたリクエストへのレスポンスのカスタマイズ | `1.19.0`                      |
| ソフトウェア構成解析 (SCA) | `1.5.0`                       |
| コードセキュリティ | プレビュー (`>=2.21.0`) |
| ユーザーアクティビティイベントの自動追跡 | `1.17.0`                      |
| API セキュリティ | `2.6.0`                       |

**注**: 脅威保護には、記載されている最小トレーサーバージョンに含まれる [Remote Configuration][2] を有効にする必要があります。

### サポートされているデプロイメントタイプ {#supported-deployment-types}
| タイプ | 脅威検知のサポート | ソフトウェア構成解析 |
|-------------|--------------------------|-------------------------------|
| Docker | {{< X >}}                | {{< X >}}                     |
| Kubernetes  | {{< X >}}                | {{< X >}}                     |
| Amazon ECS  | {{< X >}}                | {{< X >}}                     |
| AWS Fargate | {{< X >}}                | {{< X >}}                     |
| AWS Lambda  | {{< X >}}                |                               |


## 言語とフレームワークの互換性 {#language-and-framework-compatibility}

### サポートされている Python のバージョン {#supported-python-versions}

Python Application Security Client ライブラリは、ライブラリと Python ランタイムの各バージョンのサポートレベルを規定する[バージョニングポリシー][3]に従っています。

2 つのリリースブランチがサポートされています: 

{{< partial name="trace_collection/python/supported_versions.html" >}}

また、このライブラリは以下のランタイムをサポートしています: 

{{< partial name="trace_collection/python/supported_runtimes.html" >}}


### Web フレームワークの互換性 {#web-framework-compatibility}

**Web フレームワークとのインテグレーションにより、以下の情報が得られます:**

- 攻撃元の HTTP リクエストの詳細
- HTTP リクエストのタグ (ステータスコード、メソッドなど)
- 分散トレーシングにより、アプリケーション全体での攻撃フローを確認できます

##### アプリケーションセキュリティ機能に関する注記{#application-security-capability-notes}
- **ソフトウェア構成解析**は、すべてのフレームワークでサポートされています

### サポートされているフレームワーク{#supported-frameworks}


| フレームワーク | バージョン | 脅威検知のサポート| 脅威保護のサポート|
|------------|----------|-----------------------------|------------------------------|
| Django| `2.2`    | {{< X >}}                   | {{< X >}}                    |
| FastAPI    | `0.86`   | {{< X >}}                   | {{< X >}}                    |
| Flask      | `1.1`    | {{< X >}}                   | {{< X >}}                    |


<div class="alert alert-info">希望するフレームワークが一覧にない場合は、お知らせください。<a href="https://forms.gle/gHrxGQMEnAobukfn7">こちらの短いフォーム</a>から詳細をお送りください。</div>

### データストアの互換性{#data-store-compatibility}


**データストアのトレースにより、以下の情報が得られます:**

- リクエストからレスポンスまでの所要時間
- クエリ情報 (例: サニタイズされたクエリ文字列)
- エラーおよびスタックトレースのキャプチャ

##### アプリケーションセキュリティ機能に関する注記{#application-security-capability-notes-1}
- **ソフトウェア構成解析**は、すべてのフレームワークでサポートされています。
- **脅威保護**は HTTP リクエスト (入力) レイヤーでも機能するため、以下の表に記載されていないデータベースを含め、デフォルトですべてのデータベースに対して機能します。
-
Python ライブラリは[データベース API 仕様][4]をサポートしており、すべての汎用 SQL データベースをサポートしています。これには、SQLite、Mysql、Postgres、MariaDB などのデータベースが含まれます。

### ユーザー認証フレームワークの互換性{#user-authentication-frameworks-compatibility}

**ユーザー認証フレームワークとの連携により、以下の情報が得られます:**

- ユーザー ID を含むユーザーログインイベント
- アカウント乗っ取りを検知するためのユーザーログインイベントの監視

| フレームワーク         | フレームワークのバージョン              |
|-------------------|---------------------------------|
| Django            | `1.11`, `2.2`, `3.2`, `>=4.0`   |

[1]: /ja/tracing/trace_collection/compatibility/python/
[2]: /ja/tracing/guide/remote_config/
[3]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[4]: https://peps.python.org/pep-0249/