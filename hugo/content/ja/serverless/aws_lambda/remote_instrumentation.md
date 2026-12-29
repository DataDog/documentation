---
further_reading:
- link: https://www.datadoghq.com/blog/faster-visibility-into-aws-lambda-functions
  tag: ブログ
  text: リモートインスツルメンテーションで AWS Lambda 関数をより迅速に可視化する
title: AWS Lambda 向けリモートインスツルメンテーション
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この機能は、選択した Datadog サイトではサポートされていません。({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="serverless/lambda/svl_lambda_remote.png" alt="Datadog の [AWS Remote Instrumentation](AWS リモートインスツルメンテーション) ページ。[Scope functions to instrument using tags](タグを使用してインスツルメントする関数を絞り込む) ボックスと、リモートインスツルメンテーションを利用できる関数が表示されています。" style="width:100%;" >}}

リモートインスツルメンテーションを使用すると、AWS Lambda 関数に迅速にインスツルメンテーションを追加し、安全にインスツルメントされた状態を維持できます。

_インスツルメンター_は、ターゲット関数に Datadog Lambda 拡張機能と Datadog Lambda ライブラリが確実に追加されるようにする Lambda 関数です。また、インスツルメンターは、関数がインスツルメントされた状態を維持し、Datadog にテレメトリーを送信できるようにします。

インスツルメンターは、関数をインスツルメントするすべてのリージョンおよびアカウントにデプロイする必要があります。

### 前提条件{#prerequisites}

- [Datadog-AWS インテグレーション][1]がセットアップされており、[リソース収集][2]が有効になっていること。
- ユーザーアカウントに以下の権限があること: 
   - Serverless AWS Instrumentation Read
   - Serverless AWS Instrumentation Write
- API キーに[リモート構成アクセス][4]権限があること

  {{<img src="agent/remote_config/RC_Key_updated.png" alt="Remote Configuration 機能の [Enable](有効化) ボタンが表示された API キーのプロパティ。" width="90%" style="center">}}



## セットアップ{#setup}

1. [{{< ui >}}Serverless{{< /ui >}}] > [{{< ui >}}AWS Lambda{{< /ui >}}] ページで、[{{< ui >}}Settings{{< /ui >}}][3]を選択します。[{{< ui >}}Remote Instrumentation{{< /ui >}}] セクションで、[{{< ui >}}AWS Lambda{{< /ui >}}] タブを選択します。

1. [{{< ui >}}Select AWS Region and Launch CloudFormation{{< /ui >}}] モーダルで: 
   - [{{< ui >}}Select API Key{{< /ui >}}] をクリックして、AWS アカウントにデータを送信するために使用する Datadog API キーを選択します。
   - [{{< ui >}}Select a region{{< /ui >}}] ドロップダウンを使用して、インスツルメンテーションを有効にするリージョンを選択します。

1. [{{< ui >}}Launch CloudFormation Template{{< /ui >}}] をクリックします。環境にテンプレートをデプロイするように求められます。テンプレートの起動には数分かかる場合があります。

   <div class="alert alert-info">Datadog では、ステージングや本番環境に移行する前に、開発用関数でリモートインスツルメンテーションを常にテストすることを推奨しています。</div>

   CloudFormation スタックは、インスツルメンター関数である **datadog-remote-instrumenter** を、アカウントとリージョンにデプロイします。また、このスタックは CloudTrail といくつかの関連リソースを作成します。

1. インスツルメンター関数がデプロイされたら、インスツルメントする関数を選択します。関数名、タグ、またはタグの組み合わせによって関数を選択できます。詳細については、[関数の選択](#selecting-functions)セクションを参照してください。

   選択が完了したら、[{{< ui >}}Next{{< /ui >}}] をクリックします。

1. 関数の選択を確認します。

   レイヤーのバージョンを設定したり、ログ記録やトレースの切り替えを行ったりすることもできます。これらの設定は今後のすべてのインスツルメンテーションに使用され、手動で更新するまで固定されます。更新が適用されるまで数分かかる場合があります。

設定が完了すると、インスツルメンターは、設定したターゲットルールを新たに満たす関数を自動的にインスツルメントします。また、インスツルメンターは関数のインスツルメンテーション状態を維持します。リモートインスツルメンテーション以外で、選択条件に一致する関数の Datadog レイヤーや環境変数が変更された場合、インスツルメンターは自動的にその関数を再インスツルメントします。

### 関数の選択{#selecting-functions}
以下の方法で関数を選択できます: 
- 関数名
- AWS リソースタグ
- `DD_TAGS`で設定されたタグ

タグの一致では大文字と小文字は区別されません。

複数の関数に対して一度にインスツルメンテーションを有効にするには、インスツルメントするすべての関数にカスタムタグ(例: `dd_serverless_instrument:true`)を適用し、このタグを使用して目的の関数をすべて選択できます。

#### 論理演算子{#logical-operators}

タグに対して論理演算子を使用できます: 
- `OR`: 和集合演算子を使用して、同じキーを持つ複数のタグを選択します
  - **例**: `name:(app-staging OR app-prod)`
- `AND`: 交差演算子を使用して、異なるキーを持つ複数のタグを選択します
  - **例**: `name:app-staging AND team:engineering`
- `!`: 否定演算子を使用して、タグまたは関数名を除外します
  - **例**: `team:engineering AND !function_name:lambda-name`

## スキップされた関数{#skipped-functions}
Datadog レイヤーまたは環境変数が既に設定されている関数は、手動でインスツルメントされているとみなされます。手動でインスツルメントされた関数には [`manual`] のマークが付けられ、レイヤーの競合を防ぐためにリモートインスツルメンターによってスキップされます。

Datadog では、インスツルメントされた Lambda 関数に対して少なくとも 256 MB のメモリサイズを推奨しています。リモートインスツルメンターは、これより小さい関数について警告したり、スキップしたりすることはありません。スキップするには、それらを選択しないようにします。詳細については、[Instrument AWS Lambda applications: Memory requirements][7]を参照します。

## 検証{#verification}

リモートインスツルメンター Lambda が関数にインスツルメンテーションを適用すると、ステータス列に [{{< ui >}}Instrumented{{< /ui >}}] ステータスが表示されます。また、AWS コンソールを開き、選択した各関数に 2 つのレイヤー(Datadog Lambda 拡張機能と Datadog トレーシングレイヤー)が追加されていることを確認することで、関数がインスツルメントされていることを確認できます。

## 新しいバージョンへのアップグレード{#upgrading-to-a-new-version}

1. 名前を変更していない場合は、[datadog-remote-instrument][5] という CloudFormation スタックを見つけます。
2. [{{< ui >}}Template{{< /ui >}}] タブでスタックテンプレートの現在のバージョンを確認します。
   ```yaml
   Mappings:
     Constants:
      DdRemoteInstrumentApp:
        Version: <TEMPLATE_VERSION>
   ```
   新しいバージョンで問題が発生し、ロールバックが必要になった場合に備えて、`1.10.0`のようなテンプレートバージョンの値を書き留めておいてください。
3. テンプレート URL `https://datadog-cloudformation-template.s3.amazonaws.com/aws/remote-instrument/latest.yaml` を使用してスタックを更新します。必要に応じて、`latest`を`1.10.0`のような特定のバージョンに置き換えることもできます。新機能や修正については、[リリースページ][6]を確認します。更新を適用する前に、変更セットを必ず確認してください。


## インスツルメンテーションの削除{#removing-instrumentation}

リージョンの CloudFormation スタックを削除すると、そのリージョン内のすべての関数からインスツルメンテーションが自動的に削除されます。

## トラブルシューティング{#troubleshooting}

IAM(Identity and Access Management) ロールに関連する問題が発生した場合は、以下のサービスのリソースを作成する権限があることを確認してください。

- EventBridge
- S3
- CloudTrail
- Lambda

[1]: /ja/integrations/amazon_web_services
[2]: https://app.datadoghq.com/integrations/amazon-web-services?panel=resource-collection
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
[4]: /ja/agent/remote_config/?tab=configurationyamlfile#setup
[5]: https://console.aws.amazon.com/cloudformation/home#/stacks?filteringText=datadog-remote-instrument
[6]: https://github.com/DataDog/serverless-remote-instrumentation/releases
[7]: /ja/serverless/aws_lambda/instrumentation/#memory-requirements

## 関連ドキュメント{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}