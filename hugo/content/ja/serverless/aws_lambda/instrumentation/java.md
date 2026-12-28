---
aliases:
- /ja/serverless/datadog_lambda_library/java/
- /ja/serverless/installation/java
- /ja/serverless/aws_lambda/installation/java
further_reading:
- link: /serverless/configuration
  tag: ドキュメント
  text: サーバーレスモニタリングの設定
- link: /serverless/guide/troubleshoot_serverless_monitoring
  tag: ドキュメント
  text: サーバーレスモニタリングのトラブルシューティング
- link: serverless/custom_metrics/
  tag: ドキュメント
  text: サーバーレスアプリケーションからのカスタムメトリクスの送信
title: Java サーバーレスアプリケーションのインスツルメンテーション
---
<div class="alert alert-info">Datadog Lambda Extension のバージョン 67 以降は、コールドスタート時間を大幅に短縮するように最適化されています。<a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">詳細はこちら</a>。</div>

分散トレーシングを使用してサーバーレスアプリケーションを完全にインスツルメントするには、Java Lambda 関数で Java 8 Corretto (`java8.al2`)、Java 11 (`java11`)、Java 17 (`java17`)、Java 21 (`java21`)、または Java 25 (`java25`) ランタイムを使用し、1024 MB 以上のメモリを割り当てる必要があります。

以前に Datadog Forwarder を使用して Lambda 関数をセットアップした場合は、[Datadog Forwarder を使用したインスツルメンテーション][9]を参照します。それ以外の場合は、このガイドの手順に従って Datadog Lambda Extension を使用してインスツルメンテーションを行います。

Datadog Lambda レイヤー `dd-trace-java:4` (またはそれ以前) および `Datadog-Extension:24` (またはそれ以前) を使用している場合は、[アップグレードのための特別な手順][10]に従います。

## セットアップ{#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Datadog 内で直接 Java AWS Lambda アプリケーションをインスツルメントできます。[{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2] ページに移動し、[{{< ui >}}Settings{{< /ui >}}][3] を選択します。{{< ui >}}Remote Instrumentation{{< /ui >}} セクションで、{{< ui >}}AWS Lambda{{< /ui >}} タブを選択します。

詳細については、[AWS Lambdaのリモートインスツルメンテーション][1]を参照してください。

[1]: /ja/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI は、既存の Lambda 関数の設定を変更し、新しいデプロイを必要とせずにインスツルメンテーションを有効にします。これは、Datadogのサーバーレスモニタリングを使い始める最も迅速な方法です。

1. Datadog CLIクライアントをインストールします

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

2. Datadog のサーバーレスモニタリングを初めて使用する場合は、Datadog CLI をインタラクティブモードで起動して初回のインストールの案内を受け、すぐに使い始めることができ、このページの残りの手順は省略できます。本番環境のアプリケーションに Datadog を恒久的にインストールするには、この手順をスキップし、残りの手順に従って、通常のデプロイ _後_に CI/CD パイプラインで Datadog CLI コマンドを実行します。

    ```sh
    datadog-ci lambda instrument -i
    ```

3. AWS認証情報を構成します

    Datadog CLIはAWS Lambdaサービスへのアクセスを必要とし、[認証情報の解決][1]にはAWS JavaScript SDKを使用します。AWS CLI を呼び出すときと同じ方法で AWS 認証情報を構成します。

4. Datadogサイトを構成します

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください。)

5. Datadog APIキーを構成します

    Datadogでは、セキュリティと容易なローテーションのために、Datadog APIキーをAWS Secrets Managerに保存することを推奨しています。キーはプレーンテキスト文字列 (JSON 形式のデータではありません) として保存する必要があります。Lambda関数に必要な`secretsmanager:GetSecretValue` IAM権限があることを確認してください。

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

6. Lambda関数をインスツルメントします

    **注**: まず開発環境またはステージング環境で Lambda 関数をインスツルメントします。インスツルメンテーションの結果が満足のいくものでない場合は、同じ引数で`uninstrument`を実行して変更を元に戻すことができます。

    Lambda関数をインスツルメントするには、次のコマンドを実行します。

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="dd-trace-java" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

```

    To fill in the placeholders:
    - Replace `<functionname>` and `<another_functionname>` with your Lambda function names. Alternatively, you can use `--functions-regex` to automatically instrument multiple functions whose names match the given regular expression.
    - Replace `<aws_region>` with the AWS region name.

    Additional parameters can be found in the [CLI documentation][2].

[1]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[2]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/cli
{{% /tab %}}
{{% tab "Serverless Framework" %}}

[Datadog Serverless Plugin][1]は、[Datadog Lambda Extension][2]を通じてメトリクス、トレース、ログをDatadogに送信するように関数を自動的に構成します。

Datadog Serverless Pluginをインストールおよび構成するには、次の手順に従ってください。

1. Datadog Serverless Plugin をインストールします: 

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
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください。)
    - `<DATADOG_API_KEY_SECRET_ARN>`を、[Datadog APIキー][3]が安全に保存されているAWSシークレットのARNに置き換えます。キーはプレーンテキスト文字列として保存する必要があります（JSON形式のデータではありません）。`secretsmanager:GetSecretValue`権限が必要です。クイックテストを行う場合は、代わりに`apiKey`を使用して、Datadog APIキーをプレーンテキストで設定できます。

    For more information and additional settings, see the [plugin documentation][1].

[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "AWS SAM" %}}

[Datadog CloudFormationマクロ][1]は、SAMアプリケーションテンプレートを自動的に変換し、Lambdaレイヤーを使って関数にDatadogをインストールするとともに、[Datadog Lambda Extension][2]を通じてメトリクス、トレース、ログをDatadogに送信するように関数を設定します。

1. Datadog CloudFormationマクロをインストールします

    [AWS認証情報][3]を使用して次のコマンドを実行し、マクロAWSリソースをインストールするCloudFormationスタックをデプロイします。アカウントの特定のリージョンに対して、マクロを**1回**インストールするだけで済みます。`create-stack` を `update-stack` に置き換えて、マクロを最新バージョンに更新します。

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

2. Lambda 関数をインスツルメントします

    SAM用の`template.yml`ファイルの`Transform`セクションで、`DatadogServerless`変換を`AWS::Serverless`変換の**後**に追加します。

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          javaLayerVersion: {{< latest-lambda-layer-version layer="dd-trace-java" >}}
          extensionLayerVersion: {{< latest-lambda-layer-version layer="extension" >}}
          site: "<DATADOG_SITE>"
          apiKeySecretArn: "<DATADOG_API_KEY_SECRET_ARN>"
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください。)
    - `<DATADOG_API_KEY_SECRET_ARN>`を、[Datadog APIキー][4]が安全に保存されているAWSシークレットのARNに置き換えます。キーはプレーンテキスト文字列として保存する必要があります（JSON形式のデータではありません）。`secretsmanager:GetSecretValue`権限が必要です。クイックテストを行う場合は、代わりに`apiKey`を使用して、Datadog APIキーをプレーンテキストで設定できます。

    More information and additional parameters can be found in the [macro documentation][1].


[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/macro
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html
[4]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS CDK" %}}
{{< lambda-install-cdk language="java" layer="dd-trace-java" layerParamTypescript="javaLayerVersion" layerParamPython="java_layer_version">}}
{{% /tab %}}

{{% tab "コンテナイメージ" %}}

1. Datadog Lambda Extensionをインストールします

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`.使用可能なタグの完全なリストは、[Amazon ECRリポジトリ][1]で確認できます。

2. Datadog Java APMクライアントをインストールします

    ```dockerfile
    RUN yum -y install tar wget gzip
    RUN wget -O /opt/java/lib/dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
    ```

3. 必要な環境変数を設定します

    - `AWS_LAMBDA_EXEC_WRAPPER`を`/opt/datadog_wrapper`に設定します。
    - `DD_SITE`を以下に設定します {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください。)
    - `DD_API_KEY_SECRET_ARN`を、[Datadog APIキー][2]が安全に保存されているAWSシークレットのARNに設定します。キーはプレーンテキスト文字列として保存する必要があります（JSON形式のデータではありません）。`secretsmanager:GetSecretValue`権限が必要です。クイックテストを行う場合は、代わりに`DD_API_KEY`を使用して、Datadog APIキーをプレーンテキストで設定できます。

[1]: https://gallery.ecr.aws/datadog/lambda-extension
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

[`lambda-datadog`][1] Terraform モジュールは、[`aws_lambda_function`][2] リソースをラップし、以下の方法で Lambda 関数を Datadog Serverless Monitoring 向けに自動構成します: 

- Datadog Lambdaレイヤーを追加します
- Lambdaハンドラーをリダイレクトします
- メトリクス、トレース、ログのDatadogへの収集と送信を有効にします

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
  datadog_java_layer_version = {{< latest-lambda-layer-version layer="dd-trace-java" >}}

  # aws_lambda_function arguments
}
```

1. `aws_lambda_function`リソースを`lambda-datadog`Terraformモジュールに置き換えます。次に、モジュールの`source`と`version`を指定します。

2. `aws_lambda_function` 引数を設定します: 

   `aws_lambda_function`リソースで使用可能なすべての引数は、このTerraformモジュールでも使用可能です。`aws_lambda_function`リソースでブロックとして定義されている引数は、ネストされた引数を持つ変数として再定義されます。

   例えば、`aws_lambda_function`では、`environment`は`variables`引数を持つブロックとして定義されています。`lambda-datadog`Terraformモジュールでは、`environment_variables`の値は`aws_lambda_function`の`environment.variables`引数に渡されます。このモジュールの変数の完全なリストについては、[inputs][3]を参照してください。

3. 環境変数のプレースホルダーに値を入力します: 

   - Datadog API (アプリケーションプログラミングインターフェース) キーが安全に保存されている AWS (Amazon Web Services) シークレットの ARN (Amazon Resource Name) に `<DATADOG_API_KEY_SECRET_ARN>` を置き換えます。キーはプレーンテキストの文字列として保存する必要があります(JSON (JavaScript Object Notation) 形式のデータではありません)。`secretsmanager:GetSecretValue` 権限が必要です。簡単なテストには、代わりに環境変数 `DD_API_KEY` を使用し、Datadog API キーをプレーンテキストで設定できます。
   - `<ENVIRONMENT>` を `prod` や `staging` などの Lambda 関数の環境に置き換えます
   - `<SERVICE_NAME>` を Lambda 関数のサービス名に置き換えます
   - `<DATADOG_SITE>` を次の値に置き換えます {{< region-param key="dd_site" code="true" >}}。(このページで正しい [Datadog サイト][4] が選択されていることを確認してください)。
   - `<VERSION>` を Lambda 関数のバージョン番号に置き換えます

4. 使用する Datadog Extension Lambda レイヤーと Datadog Java Lambda レイヤーのバージョンを選択します。空白のままにすると、最新のレイヤーバージョンが使用されます。

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_java_layer_version = {{< latest-lambda-layer-version layer="dd-trace-java" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /ja/getting_started/site/
{{% /tab %}}
{{% tab "カスタム" %}}

1. Datadog Tracer のインストール

    次の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します: 

    ```sh
    # Use this format for Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-java:{{< latest-lambda-layer-version layer="dd-trace-java" >}}

    # Use this format for Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-java:{{< latest-lambda-layer-version layer="dd-trace-java" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

2. Datadog Lambda Extension のインストール

    次の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します: 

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

3. 必要な環境変数の設定

    - `AWS_LAMBDA_EXEC_WRAPPER` を `/opt/datadog_wrapper` に設定します。
    - `DD_SITE` を次の値に設定します {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `DD_API_KEY_SECRET_ARN` を、[Datadog API キー][2]が安全に保存されている AWS シークレットの ARN に設定します。キーはプレーンテキストの文字列として保存する必要があります(JSON 形式のデータではありません)。`secretsmanager:GetSecretValue` 権限が必要です。簡単なテストには、代わりに `DD_API_KEY` を使用し、Datadog API キーをプレーンテキストで設定できます。

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

## FIPS (連邦情報処理標準) 準拠 {#fips-compliance}

{{% svl-lambda-fips %}}

## AWS Lambda と VPC (仮想プライベートクラウド) {#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

## 次のステップ{#whats-next}

- `DD_TAGS` 環境変数を使用して、テレメトリにカスタムタグを追加します
- 関数の JSON リクエストおよびレスポンスのペイロードをキャプチャするように[ペイロード収集][14]を設定します
- Datadog Lambda Extension を使用している場合は、Datadog Forwarder の Lambda ログをオフにします
- その他の機能については、[AWS Lambda のサーバーレスモニタリングの設定][5]を参照します

## 詳細資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/functions
[2]: https://docs.datadoghq.com/ja/metrics/dogstatsd_metrics_submission/
[3]: /ja/tracing/custom_instrumentation/java/
[4]: /ja/serverless/guide/troubleshoot_serverless_monitoring/
[5]: /ja/serverless/configuration/
[6]: /ja/agent/guide/private-link/
[7]: /ja/getting_started/site/
[8]: /ja/agent/configuration/proxy/
[9]: /ja/serverless/guide/datadog_forwarder_java
[10]: /ja/serverless/guide/upgrade_java_instrumentation
[11]: /ja/security/application_security/serverless/
[12]: https://github.com/DataDog/datadog-lambda-extension
[13]: https://github.com/DataDog/datadog-lambda-extension/issues
[14]: /ja/serverless/aws_lambda/configuration?tab=datadogcli#collect-the-request-and-response-payloads