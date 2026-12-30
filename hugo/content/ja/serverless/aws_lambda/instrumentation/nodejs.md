---
aliases:
- /ja/serverless/datadog_lambda_library/nodejs/
- /ja/serverless/guide/nodejs/
- /ja/serverless/installation/nodejs
- /ja/serverless/aws_lambda/installation/nodejs
further_reading:
- link: /serverless/configuration
  tag: ドキュメント
  text: サーバーレスモニタリングの構成
- link: /serverless/guide/serverless_tracing_and_bundlers/
  tag: ドキュメント
  text: Node.js Lambda のトレーシングとバンドラーの互換性
- link: /serverless/guide/troubleshoot_serverless_monitoring
  tag: ドキュメント
  text: サーバーレスモニタリングのトラブルシューティング
- link: serverless/custom_metrics/
  tag: ドキュメント
  text: サーバーレスアプリケーションからのカスタムメトリクスの送信
- link: https://www.datadoghq.com/blog/trace-aws-lambda-durable-functions/
  tag: ブログ
  text: Datadog で AWS Lambda の Durable Functions をトレースする
title: Node.js サーバーレスアプリケーションのインスツルメンテーション
---
<div class="alert alert-info">Datadog Lambda Extension のバージョン 67 以降は、コールドスタート時間を大幅に短縮するように最適化されています。<a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">詳細はこちら</a>。</div>

## セットアップ {#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Node.js AWS Lambda アプリケーションは、Datadog 内で直接インスツルメンテーションできます。[{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2] ページに移動し、[{{< ui >}}Settings{{< /ui >}}][3] を選択します。{{< ui >}}Remote Instrumentation{{< /ui >}} セクションで、{{< ui >}}AWS Lambda{{< /ui >}} タブを選択します。

詳細については、[AWS Lambda のリモートインスツルメンテーション][1] を参照します。

[1]: /ja/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI は、既存の Lambda 関数の構成を変更し、新しいデプロイを必要とせずにインスツルメンテーションを有効にします。これは、Datadog のサーバーレスモニタリングを使い始めるための最も迅速な方法です。

1. Datadog CLI クライアントのインストール

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

2. Datadog のサーバーレスモニタリングを初めて使用する場合は、Datadog CLI をインタラクティブモードで起動すると初回のインストール手順が案内され、すぐに使い始められるため、残りの手順は省略できます。本番環境のアプリケーションに Datadog を恒久的にインストールするには、この手順をスキップし、残りの手順に従って、通常のデプロイの _後_ に CI/CD パイプラインで Datadog CLI コマンドを実行します。

    ```sh
    datadog-ci lambda instrument -i
    ```

3. AWS 認証情報の設定

    Datadog CLI は AWS Lambda サービスへのアクセスを必要とし、[認証情報の解決][1] には AWS JavaScript SDK を使用します。AWS 認証情報が、AWS CLI を呼び出す際と同じ方法で設定されていることを確認してください。

4. Datadog サイトの設定

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。

5. Datadog API キーの設定

    Datadog では、セキュリティと容易なローテーションのために、Datadog API キーを AWS Secrets Manager に保存することを推奨しています。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。Lambda 関数に必要な `secretsmanager:GetSecretValue` IAM 権限があることを確認します。

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

6. Lambda 関数のインスツルメンテーション

    **注意**: まず開発環境またはステージング環境で Lambda 関数をインスツルメントします。インスツルメンテーションの結果が期待どおりでない場合は、同じ引数で `uninstrument` を実行して変更を元に戻します。

    Lambda 関数をインスツルメントするには、次のコマンドを実行します。

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="node" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

```

    To fill in the placeholders:
    - Replace `<functionname>` and `<another_functionname>` with your Lambda function names. Alternatively, you can use `--functions-regex` to automatically instrument multiple functions whose names match the given regular expression.
    - Replace `<aws_region>` with the AWS region name.

    Additional parameters can be found in the [CLI documentation][2].


[1]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[2]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/cli
{{% /tab %}}
{{% tab "Serverless Framework" %}}

<div class="alert alert-info">代わりに Serverless Framework アプリを <a href="https://www.serverless.com/framework/docs/providers/aws/guide/intro">JavaScript ファイルから JSON オブジェクトをネイティブにエクスポートして</a>デプロイしている場合(例えば、 <code>serverless.ts</code> ファイルを使用する場合)、<a href="./?tab=custom">カスタムインストール手順</a>に従います。</div>

[Datadog Serverless Plugin][1] は、[Datadog Lambda Extension][2] を通じてメトリクス、トレース、ログを Datadog に送信するように関数を自動的に設定します。

Datadog Serverless Plugin をインストールして設定するには、以下の手順に従います: 

1. Datadog Serverless Plugin のインストール: 

    ```sh
    serverless plugin install --name serverless-plugin-datadog
    ```

2. `serverless.yml` を更新します: 

    ```yaml
    custom:
      datadog:
        site: <DATADOG_SITE>
        apiKeySecretArn: <DATADOG_API_KEY_SECRET_ARN>
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `<DATADOG_API_KEY_SECRET_ARN>` を、[Datadog API キー][3] が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue` 権限が必要です。簡単にテストする場合は、代わりに `apiKey` を使用して、Datadog API キーをプレーンテキストで設定できます。

    For more information and additional settings, see the [plugin documentation][1].

[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "AWS SAM" %}}

[Datadog CloudFormation マクロ][1] は、SAM アプリケーションテンプレートを自動的に変換して Lambda レイヤーを使用して関数に Datadog をインストールし、[Datadog Lambda Extension][2] を通じてメトリクス、トレース、ログを Datadog に送信するように関数を設定します。

1. Datadog CloudFormation マクロのインストール

    [AWS 認証情報][3] を使用して以下のコマンドを実行し、マクロの AWS リソースをインストールする CloudFormation スタックをデプロイします。アカウント内の対象リージョンでは、マクロを **1 回** インストールするだけで済みます。`create-stack` を `update-stack` に置き換えて、マクロを最新バージョンに更新します。

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

2. Lambda 関数のインスツルメンテーション

    SAM `template.yml` の `Transform` セクションにある `AWS::Serverless` 変換の **後** に、`DatadogServerless` 変換を追加します。

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          nodeLayerVersion: {{< latest-lambda-layer-version layer="node" >}}
          extensionLayerVersion: {{< latest-lambda-layer-version layer="extension" >}}
          site: "<DATADOG_SITE>"
          apiKeySecretArn: "<DATADOG_API_KEY_SECRET_ARN>"
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `<DATADOG_API_KEY_SECRET_ARN>` を、[Datadog API キー][4] が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue` 権限が必要です。簡単にテストする場合は、代わりに `apiKey` を使用して、Datadog API キーをプレーンテキストで設定できます。

    More information and additional parameters can be found in the [macro documentation][1].


[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/macro
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html
[4]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS CDK" %}}
{{< lambda-install-cdk language="node" layer="node" layerParamTypescript="nodeLayerVersion" layerParamPython="node_layer_version">}}
{{% /tab %}}

{{% tab "コンテナイメージ" %}}

1. Datadog Lambda ライブラリのインストール

    Datadog Lambda と SDK をイメージ内にパッケージ化します: 

    ```sh
    npm install datadog-lambda-js dd-trace
    ```

    Note that the minor version of the `datadog-lambda-js` package always matches the layer version. For example, `datadog-lambda-js v0.5.0` matches the content of layer version 5.

    You cannot install the Datadog Lambda Library as a layer if you are deploying your Lambda function as a container image.

2. Datadog Lambda Extension のインストール

    Dockerfile に以下を追加して、Datadog Lambda Extension をコンテナイメージに追加します: 

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`.使用可能なタグの完全なリストは、[Amazon ECR リポジトリ][1] で確認できます。

3. ハンドラー関数のリダイレクト

    - イメージの `CMD` 値を `node_modules/datadog-lambda-js/dist/handler.handler` に設定します。これは AWS で設定するか、Dockerfile で直接設定できます。両方を設定した場合、AWS で設定した値が Dockerfile の値よりも優先されることに注意してください。
    - 環境変数 `DD_LAMBDA_HANDLER` を元のハンドラー(例: `myfunc.handler`)に設定します。
    - コンテナで ESModule を使用している場合は、`handler.js` ファイルを削除する必要があります。このファイルは Node 12 用に存在しており、AWS が Node 12 のサポートを終了した際に削除されます。
      ```dockerfile
      RUN rm node_modules/datadog-lambda-js/dist/handler.js
      CMD ["node_modules/datadog-lambda-js/dist/handler.handler"]
      ```

    **Note**: If your Lambda function runs on `arm64`, you must either build your container image in an arm64-based Amazon Linux environment or [apply the Datadog wrapper in your function code][2] instead. You may also need to do that if you are using a third-party security or monitoring tool that is incompatible with the Datadog handler redirection.

4. Datadog サイトと API キーの設定

    - 環境変数 `DD_SITE` を次の値に設定します {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - [Datadog API キー][3] が安全に保存されている AWS シークレットの ARN を使用して、環境変数 `DD_API_KEY_SECRET_ARN` を設定します。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue` 権限が必要です。簡単にテストする場合は、代わりに `DD_API_KEY` を使用して、Datadog API キーをプレーンテキストで設定できます。


[1]: https://gallery.ecr.aws/datadog/lambda-extension
[2]: https://docs.datadoghq.com/ja/serverless/guide/handler_wrapper
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

[`lambda-datadog`][1] Terraform モジュールは、[`aws_lambda_function`][2] リソースをラップし、次の処理によって Datadog Serverless Monitoring 用に Lambda 関数を自動的に構成します: 

- Datadog Lambda レイヤーを追加する
- Lambda ハンドラーをリダイレクトする
- メトリクス、トレース、ログの収集と Datadog への送信を有効にする

```tf
module "lambda-datadog" {
  source  = "DataDog/lambda-datadog/aws"
  version = "4.10.0"

  environment_variables = {
    "DD_API_KEY_SECRET_ARN" : "<DATADOG_API_KEY_SECRET_ARN>"
    "DD_ENV" : "<ENVIRONMENT>"
    "DD_SERVICE" : "<SERVICE_NAME>"
    "DD_SITE": "<DATADOG_SITE>"
    "DD_VERSION" : "<VERSION>"
  }

  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_node_layer_version = {{< latest-lambda-layer-version layer="node" >}}

  # aws_lambda_function arguments
}
```

1. `aws_lambda_function` リソースを `lambda-datadog` Terraform モジュールに置き換え、モジュールの `source` と `version` を指定します。

2. `aws_lambda_function` 引数を設定します: 

   `aws_lambda_function` リソースで使用可能なすべての引数は、この Terraform モジュールでも使用可能です。`aws_lambda_function` リソースでブロックとして定義されている引数は、ネストされた引数を持つ変数として再定義されます。

   例えば、`aws_lambda_function` では、`environment` は `variables` 引数を持つブロックとして定義されています。`lambda-datadog` Terraform モジュールでは、`environment_variables` の値が `aws_lambda_function` の `environment.variables` 引数に渡されます。このモジュールの変数の完全な一覧については、[inputs][3] を参照してください。

3.  環境変数のプレースホルダーを入力します:

   -  `<DATADOG_API_KEY_SECRET_ARN>` を、Datadog API(アプリケーションプログラミングインターフェース) キーが安全に保存されている AWS(Amazon Web Services) シークレットの ARN(Amazon Resource Name) に置き換えます。キーはプレーンテキストの文字列(JSON blob ではありません)として保存する必要があります。`secretsmanager:GetSecretValue` 権限が必要です。簡単にテストする場合は、代わりに環境変数 `DD_API_KEY` を使用し、Datadog API キーをプレーンテキストで設定することもできます。
   -  `<ENVIRONMENT>` を `prod` や `staging` などの Lambda 関数の環境に置き換えます。
   -  `<SERVICE_NAME>` を Lambda 関数のサービス名に置き換えます。
   -  `<DATADOG_SITE>` を以下に置き換えます {{< region-param key="dd_site" code="true" >}}。(このページで正しい [Datadog サイト][4] が選択されていることを確認してください)。
   -  `<VERSION>` を Lambda 関数のバージョン番号に置き換えます。

4.  使用する Datadog Extension Lambda レイヤーと Datadog Node.js Lambda レイヤーのバージョンを選択します。デフォルトでは最新のレイヤーバージョンが使用されます。

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_node_layer_version = {{< latest-lambda-layer-version layer="node" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /ja/getting_started/site/
{{% /tab %}}
{{% tab "SST v3" %}}

SST v3 を使用して Datadog を設定するには、以下の手順に従います:

  ```ts
  const app = new sst.aws.Function("MyApp", {
    handler: "index.handler",
    nodejs : {
      install: [
        "datadog-lambda-js",
        "dd-trace",
      ]
    },
    environment: {
      DD_ENV: "<ENVIRONMENT>",
      DD_SERVICE: "<SERVICE_NAME>",
      DD_VERSION: "<VERSION>",
      DATADOG_API_KEY_SECRET_ARN: "<DATADOG_API_KEY_SECRET_ARN>",
      DD_SITE: "<DATADOG_SITE>",
    },
    layers: [
      $interpolate`arn:aws:lambda:${aws.getRegionOutput().name}:464622532012:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}`,
      $interpolate`arn:aws:lambda:${aws.getRegionOutput().name}:464622532012:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="node" >}}`,
    ],
  });
  ```

  1. Configure the Datadog Lambda Library and Datadog Lambda Extension layers

     - The available `<RUNTIME>` options are: {{< latest-lambda-layer-version layer="node-versions" >}}.

  2. `dd-trace`と`datadog-lambda-js`を`nodejs.install`リストに追加します

  3.  環境変数のプレースホルダーを入力します:

     -  `<DATADOG_API_KEY_SECRET_ARN>` を、Datadog API キーが安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキストの文字列(JSON blob ではありません)として保存する必要があります。`secretsmanager:GetSecretValue` 権限が必要です。簡単にテストする場合は、代わりに環境変数 `DD_API_KEY` を使用し、Datadog API キーをプレーンテキストで設定することもできます。
     -  `<ENVIRONMENT>` を `prod` や `staging` などの Lambda 関数の環境に置き換えます
     -  `<SERVICE_NAME>` を Lambda 関数のサービス名に置き換えます
     -  `<DATADOG_SITE>` を以下に置き換えます {{< region-param key="dd_site" code="true" >}}。(このページで正しい [Datadog サイト][1] が選択されていることを確認してください)
     - `<VERSION>` を Lambda 関数のバージョン番号に置き換えます

  4.  [関数コードに Datadog ラッパーを適用する][2]

[1]: /ja/getting_started/site/
[2]: https://docs.datadoghq.com/ja/serverless/guide/handler_wrapper
{{% /tab %}}
{{% tab "カスタム" %}}

<div class="alert alert-info"> Serverless Framework や AWS CDK など、Datadog がサポートするサーバーレス開発ツールを使用していない場合は、<a href="./?tab=datadogcli">Datadog CLI</a> を使用してサーバーレスアプリケーションをインスツルメントすることを強く推奨します。</div>

1.  Datadog Lambda ライブラリのインストール

    Datadog Lambda ライブラリは、レイヤーとして(推奨)_または_ JavaScript パッケージとしてインポートできます。

    `datadog-lambda-js` パッケージのマイナーバージョンは、常にレイヤーバージョンと一致します。例えば、datadog-lambda-js v0.5.0 は、レイヤーバージョン 5 の内容と一致します。

    -  オプション A: 以下の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します。

      ```sh
      # Use this format for AWS commercial regions
      arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="node" >}}

      # Use this format for AWS GovCloud regions
      arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="node" >}}
      ```

      Replace `<AWS_REGION>` with a valid AWS region such as `us-east-1`. The available `<RUNTIME>` options are: {{< latest-lambda-layer-version layer="node-versions" >}}.

    - Option B: If you cannot use the prebuilt Datadog Lambda layer, alternatively you can install the packages `datadog-lambda-js` and `dd-trace` using your favorite package manager.

      ```
      npm install datadog-lambda-js dd-trace
      ```

2.  Datadog Lambda Extension のインストール

    以下の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します。

    ```sh
    # Use this format for x86-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for arm64-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for x86-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

3.  ハンドラー関数のリダイレクト

    -  レイヤーを使用する場合は関数のハンドラーを `/opt/nodejs/node_modules/datadog-lambda-js/handler.handler` に、パッケージを使用する場合は `node_modules/datadog-lambda-js/dist/handler.handler` に設定します。
    -  環境変数 `DD_LAMBDA_HANDLER` を元のハンドラー(例: `myfunc.handler`)に設定します。

    **注**: Lambda 関数が `arm64` で実行され、`datadog-lambda-js` ライブラリが NPM パッケージとしてインストールされている場合(ステップ 1 のオプション B)、代わりに[関数コードに Datadog ラッパーを適用する][2]必要があります。Datadog ハンドラーのリダイレクトと互換性のないサードパーティのセキュリティツールや監視ツールを使用している場合も、これを行う必要がある場合があります。

4.  Datadog サイトと API キーの設定

    -  環境変数 `DD_SITE` を以下に設定します: {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - [Datadog API キー][3]が安全に保存されている AWS シークレットの ARN を環境変数 `DD_API_KEY_SECRET_ARN` に設定します。キーはプレーンテキストの文字列(JSON blob ではありません)として保存する必要があります。`secretsmanager:GetSecretValue` 権限が必要です。簡単にテストする場合は、代わりに `DD_API_KEY` を使用して Datadog API キーをプレーンテキストで設定できます。

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://docs.datadoghq.com/ja/serverless/guide/handler_wrapper
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

<div class="alert alert-danger"> Datadog Lambda ライブラリをレイヤー<i>と</i> JavaScript パッケージの両方としてインストールしないでください。Datadog Lambda ライブラリをレイヤーとしてインストールした場合は、以下を含めないでください <code>datadog-lambda-js</code> あなたの <code>package.json</code>、または開発用の依存関係としてインストールし、次を実行します <code>npm install --production</code> デプロイ前に。</div>

##  FIPS コンプライアンス {#fips-compliance}

{{% svl-lambda-fips %}}

##  AWS Lambda と VPC {#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

##  Durable Function {#durable-function}

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning"> この機能は以下では利用できません {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

{{% svl-lambda-durable-function %}}

##  次に行うこと{#whats-next}

-  `DD_TAGS` 環境変数を使用して、テレメトリにカスタムタグを追加します
-  [ペイロード収集][12]を構成し、関数の JSON リクエストとレスポンスのペイロードを取得します
-  Datadog Lambda Extension を使用している場合は、Datadog Forwarder の Lambda ログをオフにします
-  その他の機能については、[AWS Lambda のサーバーレスモニタリングを設定][3]を参照してください

###  カスタムビジネスロジックの監視 {#monitor-custom-business-logic}

カスタムビジネスロジックを監視するには、以下のサンプルコードを使用してカスタムメトリクスまたはスパンを送信します。その他のオプションについては、[サーバーレスアプリケーションのカスタムメトリクス送信][4]と、[カスタムインスツルメンテーション][5]に関する APM(アプリケーションパフォーマンスモニタリング) ガイドを参照してください。

```javascript
const { sendDistributionMetric, sendDistributionMetricWithDate } = require('datadog-lambda-js');
const tracer = require('dd-trace');

// submit a custom span named "sleep"
const sleep = tracer.wrap('sleep', (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
});

exports.handler = async (event) => {
    // add custom tags to the lambda function span,
    // does NOT work when X-Ray tracing is enabled
    const span = tracer.scope().active();
    span.setTag('customer_id', '123456');

    await sleep(100);

    // submit a custom span
    const sandwich = tracer.trace('hello.world', () => {
        console.log('Hello, World!');
    });

    // submit a custom metric
    sendDistributionMetric(
        'coffee_house.order_value', // metric name
        12.45, // metric value
        'product:latte', // tag
        'order:online' // another tag
    );

    const response = {
        statusCode: 200,
        body: JSON.stringify('Hello from serverless!')
    };
    return response;
};
```

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/functions
[2]: /ja/serverless/guide/troubleshoot_serverless_monitoring/
[3]: /ja/serverless/configuration/
[4]: /ja/serverless/custom_metrics?tab=nodejs
[5]: /ja/tracing/custom_instrumentation/nodejs/
[6]: /ja/security/application_security/serverless/
[7]: https://github.com/DataDog/datadog-lambda-extension
[8]: https://github.com/DataDog/datadog-lambda-extension/issues
[9]: /ja/serverless/aws_lambda/distributed_tracing/#span-auto-linking
[10]: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html
[11]: /ja/serverless/aws_lambda/remote_instrumentation
[12]: /ja/serverless/aws_lambda/configuration?tab=datadogcli#collect-the-request-and-response-payloads