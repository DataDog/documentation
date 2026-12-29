---
further_reading:
- link: logs/log_configuration/attributes_naming_convention
  tag: ドキュメント
  text: ログ管理の標準属性について詳しく見る
- link: /real_user_monitoring/setup/data_collected/?platform=browser
  tag: ドキュメント
  text: RUM Browser 向けに収集されたデータ
- link: /tracing/trace_explorer/query_syntax/
  tag: ドキュメント
  text: トレースの調査方法を学ぶ
title: スパンタグのセマンティクス
---
## 概要 {#overview}

[Datadog SDKs][1] は、さまざまなライブラリをすぐにインスツルメントできるようサポートします。
これらのインスツルメンテーションは、分散システムにおける論理的な作業単位を表すスパンを生成します。
各スパンは、システム内で発生している作業単位に関する追加情報を提供するための [スパンタグ][2] で構成されています。命名規則は、スパンイベントで使用できる名前と内容を定めています。

<div class="alert alert-info">すべてのスパンタグ、予約属性、命名規則の包括的な一覧については、<a href="/standard-attributes/?product=apm">デフォルトの標準属性を参照します。</a></div>

## スパンタグの命名規則{#span-tag-naming-conventions}

システム内で行われる処理を説明するスパンタグには、さまざまなものがあります。例えば、以下の領域を説明するスパンタグがあります。

- **予約済み**: すべてのスパンに常に存在する属性。
- **コア**: 使用されるインスツルメンテーションと操作の種類。
- **ネットワーク通信**: ネットワーク通信に対応する作業単位。
- **HTTP リクエスト**: HTTP クライアントおよびサーバーのスパン。
- **データベース**: データベースのスパン。
- **メッセージキュー**: メッセージングシステムのスパン。
- **リモートプロシージャコール**: RMI や gRPC などのリモートプロシージャコールに対応するスパン。
- **エラー**: スパンに関連付けられたエラー。

詳細については、[デフォルトの標準属性][6] を参照します。

## スパンタグとスパン属性{#span-tags-and-span-attributes}

スパンタグとスパン属性は似ていますが、異なる概念です。

- [スパンタグ](#span-tags)は、スパンに関連するコンテキストを提供します。例えば、サービスが実行されているインフラストラクチャ上のホストタグやコンテナタグなどです。
- [スパン属性](#span-attributes)はスパンの内容であり、アプリケーション内の自動または手動のインスツルメンテーションによって収集されます。

### スパンタグ{#span-tags}

スパンタグは、スパンに関連するコンテキストを提供します。例えば、サービスが実行されているインフラストラクチャ上のホストタグやコンテナタグなどです。その他の例は以下の通りです。

- **ホストタグ**: `hostname`、`availability-zone`、`cluster-name`
- **コンテナタグ**: `container_name`、`kube_deployment`、`pod_name`

追加されたタグのリストは、[Kubernetes][7]、[Docker][8]、[Amazon ECS][9] で確認できます。

タグは通常、ホスト、コンテナ、Catalog から取得されたタグなど、他のデータソースの情報で拡充されます。これらのタグは、コンテキストを記述するためにスパンに追加されます。例えば、タグはスパンの発生元であるホストやコンテナのプロパティ、あるいはスパンが発行されたサービスのプロパティを記述する場合があります。

Datadog でスパンタグを探すには、トレースのサイドパネルにある [{{< ui >}}Infrastructure{{< /ui >}}] タブを開きます: 

{{< img src="/tracing/attributes/span-tags.png" alt="[Infrastructure](インフラストラクチャ) タブのスパンタグ。" style="width:100%;" >}}

### スパン属性{#span-attributes}

スパン属性は、アプリケーション内で自動または手動のインスツルメンテーションによって収集されたスパンのコンテンツです。例をいくつか挙げます。

- `http.url`
- `http.status_code`
- `error.message`

スパン属性をクエリするには、検索ボックスに `@` と属性名を続けて入力します。例: `@http.url`。

Datadog でスパン属性を探すには、トレースのサイドパネルにある [{{< ui >}}Info{{< /ui >}}] タブを開きます: 

{{< img src="/tracing/attributes/span-attributes.png" alt="[Info](情報) タブのスパン属性。" style="width:100%;" >}}

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/setup_overview/
[2]: /ja/glossary/#span-tag
[3]: https://opentelemetry.io/docs/reference/specification/trace/api/#spankind
[4]: /ja/tracing/setup_overview/configure_data_security/
[5]: /ja/tracing/trace_collection/library_config/
[6]: /ja/standard-attributes/?product=apm
[7]: /ja/containers/kubernetes/tag/
[8]: /ja/containers/docker/tag/
[9]: /ja/containers/amazon_ecs/tags/