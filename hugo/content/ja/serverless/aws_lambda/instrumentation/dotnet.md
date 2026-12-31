---
aliases:
- /ja/serverless/installation/dotnet
- /ja/serverless/aws_lambda/installation/dotnet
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
title: .NETサーバーレスアプリケーションのインスツルメンテーション
---
<div class="alert alert-info">Datadog Lambda Extension のバージョン 67 以降は、コールドスタート時間を大幅に短縮するように最適化されています。<a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">詳細はこちら</a>。</div>

## セットアップ {#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Datadog 内で直接 .NET AWS Lambda アプリケーションをインスツルメントできます。[{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2]ページに移動し、[{{< ui >}}Settings{{< /ui >}}][3]を選択します。{{< ui >}}Remote Instrumentation{{< /ui >}}セクションで、{{< ui >}}AWS Lambda{{< /ui >}}タブを選択します。

詳細については、[Remote instrumentation for AWS Lambda][1] を参照します。

[1]: /ja/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI は、既存の Lambda 関数の設定を変更して、新しいデプロイを必要とせずにインスツルメンテーションを有効にします。これは、Datadog のサーバーレスモニタリングを使い始めるための最も迅速な方法です。

1. Datadog CLIクライアントをインストールする

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

2. Datadog サーバーレスモニタリングを初めて使用する場合は、Datadog CLI をインタラクティブモードで起動して最初のインストールを進めると、すぐに開始でき、残りの手順は省略できます。本番環境のアプリケーションに Datadog を恒久的にインストールするには、この手順をスキップし、残りの手順に従って、通常のデプロイの _後_に CI/CD パイプラインで Datadog CLI コマンドを実行します。

    ```sh
    datadog-ci lambda instrument -i
    ```

3. AWS認証情報を設定する

    Datadog CLI は AWS Lambda サービスへのアクセスを必要とし、[認証情報を解決する][1]ために AWS JavaScript SDK に依存しています。AWS CLIを呼び出すときと同じ方法を使用して、AWS認証情報が構成されていることを確認してください。

4. Datadogサイトの構成

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。

5. Datadog APIキーの構成

    セキュリティと容易なローテーションのために、Datadog APIキーをAWS Secrets Managerに保存することをDatadogは推奨しています。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。Lambda関数に必須の`secretsmanager:GetSecretValue` IAM権限があることを確認してください。

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

6. Lambda関数をインスツルメントする

    **注**: まず開発環境またはステージング環境で Lambda 関数をインスツルメントしてください！インスツルメンテーションの結果が満足のいくものでない場合は、同じ引数で `uninstrument` を実行して変更を元に戻します。

    Lambda関数をインスツルメントするには、次のコマンドを実行します。

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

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
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - [Datadog APIキー][3]が安全に保存されているAWSシークレットのARNに`<DATADOG_API_KEY_SECRET_ARN>`を置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue`権限が必要です。迅速なテストを行うには、代わりに`apiKey`を使用して、Datadog APIキーをプレーンテキストで設定できます。

    For more information and additional settings, see the [plugin documentation][1].

[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "AWS SAM" %}}

[Datadog CloudFormationマクロ][1]は、SAMアプリケーションテンプレートを自動的に変換し、Lambdaレイヤーを使って関数にDatadogをインストールするとともに、[Datadog Lambda Extension][2]を通じてメトリクス、トレース、ログをDatadogに送信するように関数を設定します。

1. Datadog CloudFormationマクロをインストールする

    [AWS認証情報][3]を使用して次のコマンドを実行し、マクロAWSリソースをインストールするCloudFormationスタックをデプロイします。マクロのインストールは、アカウント内の特定のリージョンに対して**1回**行うだけで済みます。マクロを最新バージョンに更新するには、`create-stack` を `update-stack` に置き換えます。

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

2. Lambda関数をインスツルメントする

    SAMの`template.yml`ファイルで、`Transform`セクションにある`AWS::Serverless`変換の**後**に`DatadogServerless`変換を追加します。

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          dotnetLayerVersion: {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}
          extensionLayerVersion: {{< latest-lambda-layer-version layer="extension" >}}
          site: "<DATADOG_SITE>"
          apiKeySecretArn: "<DATADOG_API_KEY_SECRET_ARN>"
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `<DATADOG_API_KEY_SECRET_ARN>` を、[Datadog API キー][4] が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue`権限が必要です。簡単なテストには、代わりに `apiKey` を使用して、Datadog APIキーをプレーンテキストで設定できます。

    More information and additional parameters can be found in the [macro documentation][1].


[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/macro
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html
[4]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS CDK" %}}
{{< lambda-install-cdk language="dotnet" layer="dd-trace-dotnet" layerParamTypescript="dotnetLayerVersion" layerParamPython="dotnet_layer_version">}}
{{% /tab %}}

{{% tab "コンテナイメージ" %}}

1. Datadog Lambda Extensionをインストールする

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`.使用可能なタグの完全なリストは、[Amazon ECRリポジトリ][1]で確認できます。

2. Datadog .NET APMクライアントをインストールする

    ```dockerfile
    RUN yum -y install tar wget gzip
    RUN wget https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>/datadog-dotnet-apm-<TRACER_VERSION>.tar.gz
    RUN mkdir /opt/datadog
    RUN tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz
    ENV AWS_LAMBDA_EXEC_WRAPPER /opt/datadog_wrapper
    ```

    Replace `<TRACER_VERSION>` with the version number of `dd-trace-dotnet` you would like to use (for example, `2.3.0`). The minimum supported version is `2.3.0`. You can see the latest versions of `dd-trace-dotnet` in [GitHub][2].

3. 必要な環境変数を設定する

    - 環境変数 `DD_SITE` を以下に設定します {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - [Datadog APIキー][3]が安全に保存されているAWSシークレットのARNを使用して、環境変数 `DD_API_KEY_SECRET_ARN` を設定します。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue`権限が必要です。簡単なテストには、代わりに `DD_API_KEY` を使用して、Datadog APIキーをプレーンテキストで設定できます。

[1]: https://gallery.ecr.aws/datadog/lambda-extension
[2]: https://github.com/DataDog/dd-trace-dotnet/releases
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

[`lambda-datadog`][1] Terraform モジュールは、[`aws_lambda_function`][2] リソースをラップし、以下の処理によって Lambda 関数を Datadog Serverless Monitoring 向けに自動的に構成します: 

- Datadog Lambdaレイヤーの追加
- Lambdaハンドラーのリダイレクト
- メトリクス、トレース、ログの収集とDatadogへの送信の有効化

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
  datadog_dotnet_layer_version = {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

  # aws_lambda_function arguments
}
```

1. `aws_lambda_function`リソースを`lambda-datadog` Terraformモジュールに置き換え、モジュールの`source`と`version`を指定します。

2. `aws_lambda_function` 引数を設定します: 

   `aws_lambda_function`リソースで使用可能なすべての引数は、このTerraformモジュールでも使用可能です。`aws_lambda_function`リソースでブロックとして定義されている引数は、ネストされた引数を持つ変数として再定義されます。

   例えば、`aws_lambda_function`では、`environment`は`variables`引数を持つブロックとして定義されています。`lambda-datadog` Terraformモジュールでは、`environment_variables`の値は`aws_lambda_function`の`environment.variables`引数に渡されます。このモジュールの変数の一覧については、[inputs][3]を参照してください。

3. 環境変数のプレースホルダーを入力します: 

   - Datadog APIキーが安全に保存されているAWSシークレットのARNで`<DATADOG_API_KEY_SECRET_ARN>`を置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue`権限が必要です。迅速なテストを行うには、代わりに環境変数`DD_API_KEY`を使用して、Datadog APIキーをプレーンテキストで設定することもできます。
   - `prod`や`staging`など、Lambda関数の環境で`<ENVIRONMENT>`を置き換えます。
   - Lambda関数のサービス名で`<SERVICE_NAME>`を置き換えます。
   - `<DATADOG_SITE>` を次の値に置き換えます {{< region-param key="dd_site" code="true" >}}。(このページで正しい [Datadog サイト][4] が選択されていることを確認してください)。
   - `<VERSION>` を Lambda 関数のバージョン番号に置き換えます。

4. 使用する Datadog Extension Lambda レイヤーと Datadog .NET Lambda レイヤーのバージョンを選択します。デフォルトでは最新のレイヤーバージョンが使用されます。

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_dotnet_layer_version = {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /ja/getting_started/site/
{{% /tab %}}
{{% tab "カスタム" %}}

1. Datadog トレーサーのインストール

    次の形式の ARN(Amazon Resource Name) を使用して、Lambda 関数の[レイヤーを設定][1]します。

    ```sh
    # Use this format for x86-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-dotnet:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

    # Use this format for arm64-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-dotnet-ARM:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

    # Use this format for x86-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-dotnet:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

    # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-dotnet-ARM:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

2. Datadog Lambda Extension のインストール

    次の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します。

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

    - `AWS_LAMBDA_EXEC_WRAPPER`を`/opt/datadog_wrapper`に設定します。
    - `DD_SITE`を以下に設定します {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `DD_API_KEY_SECRET_ARN` を、[Datadog API キー][2]が安全に保存されている AWS シークレットの ARN に設定します。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue`権限が必要です。迅速なテストを行うには、代わりに `DD_API_KEY` を使用して、Datadog API キーをプレーンテキストで設定できます。

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

## カスタムスパンを追加する{#add-custom-spans}

[.NET 用 Datadog Lambda トレーシングレイヤー][9]を使用する場合は、.NET SDK の 2 つ目のバージョンがアプリケーションコードと一緒にパッケージ化されないようにしてください。`ExcludeAssets`命令を追加して、この余分なトレーサーが除外されるようにします。

```xml
<PackageReference Include="Datadog.Trace" Version="3.26.3"/>
```

その後、.NET トレーサーを使用してカスタムスパンとスパンタグを追加できます。スパンの追加方法については、[.NET カスタムインスツルメンテーション][10]を参照してください。

## FIPS コンプライアンス{#fips-compliance}

{{% svl-lambda-fips %}}

## AWS Lambda と VPC{#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

- `DD_TAGS`環境変数を使用して、テレメトリにカスタムタグを追加します
- [ペイロード収集][11]を設定して、関数の JSON リクエストおよびレスポンスペイロードをキャプチャします
- Datadog Lambda Extension を使用している場合は、Datadog Forwarder の Lambda ログをオフにします
- その他の機能については、[Configure Serverless Monitoring for AWS Lambda][5]を参照します

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/functions
[2]: https://docs.datadoghq.com/ja/metrics/dogstatsd_metrics_submission/
[3]: /ja/tracing/custom_instrumentation/dotnet/
[4]: /ja/serverless/guide/troubleshoot_serverless_monitoring/
[5]: /ja/serverless/configuration/
[6]: /ja/security/application_security/serverless/
[7]: https://github.com/DataDog/datadog-lambda-extension
[8]: https://github.com/DataDog/datadog-lambda-extension/issues
[9]: https://github.com/DataDog/dd-trace-dotnet-aws-lambda-layer
[10]: https://docs.datadoghq.com/ja/tracing/trace_collection/custom_instrumentation/dotnet/dd-api/
[11]: /ja/serverless/aws_lambda/configuration?tab=datadogcli#collect-the-request-and-response-payloads