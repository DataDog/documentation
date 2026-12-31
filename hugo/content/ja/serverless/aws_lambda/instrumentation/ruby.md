---
aliases:
- /ja/serverless/datadog_lambda_library/ruby/
- /ja/serverless/installation/ruby
- /ja/serverless/aws_lambda/installation/ruby
further_reading:
- link: serverless/datadog_lambda_library/ruby
  tag: ドキュメント
  text: Datadog Lambda Library for Ruby
- link: serverless/distributed_tracing/
  tag: ドキュメント
  text: サーバーレスアプリケーションのトレーシング
- link: serverless/custom_metrics/
  tag: ドキュメント
  text: サーバーレスアプリケーションからのカスタムメトリクスの送信
- link: /serverless/guide/troubleshoot_serverless_monitoring
  tag: ドキュメント
  text: サーバーレスモニタリングのトラブルシューティング
title: Ruby サーバーレスアプリケーションのインスツルメンテーション
---
<div class="alert alert-danger">以前に Datadog Forwarder を使用して Lambda 関数をセットアップした場合は、<a href="https://docs.datadoghq.com/serverless/guide/datadog_forwarder_ruby">Datadog Forwarder を使用したインスツルメンテーション</a>を参照してください。それ以外の場合は、このガイドの手順に従って Datadog Lambda Extension を使用してインスツルメントします。</div>

<div class="alert alert-info">Datadog Lambda Extension のバージョン 67 以降は、コールドスタート時間を大幅に短縮するように最適化されています。<a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">詳細はこちら</a>。</div>

## セットアップ {#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Datadog 内で Ruby AWS Lambda アプリケーションを直接インスツルメントできます。[{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2] ページに移動し、[{{< ui >}}Settings{{< /ui >}}][3] を選択します。{{< ui >}}Remote Instrumentation{{< /ui >}} セクションで、{{< ui >}}AWS Lambda{{< /ui >}} タブを選択します。

詳細については、[AWS Lambda のリモートインスツルメンテーション][1] を参照してください。

[1]: /ja/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI は、既存の Lambda 関数の設定を変更して、新しいデプロイを必要とせずにインスツルメンテーションを有効にします。これは、Datadog のサーバーレスモニタリングを始める最も迅速な方法です。

1. Lambda 関数の設定

    Datadog APM を有効にし、Datadog Lambda ライブラリが提供するラッパーを使用して Lambda ハンドラー関数をラップします。

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Datadog CLI クライアントのインストール

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

3. Datadog サーバーレスモニタリングを初めて使用する場合は、Datadog CLI をインタラクティブモードで起動して初回インストールの案内に従えば、すぐに使い始めることができ、残りの手順は省略できます。本番環境のアプリケーションに Datadog を恒久的にインストールする場合は、この手順をスキップし、残りの手順に従って、通常のデプロイの _後_に CI/CD パイプラインで Datadog CLI コマンドを実行します。

    ```sh
    datadog-ci lambda instrument -i
    ```

4. AWS 認証情報の設定

    Datadog CLI は AWS Lambda サービスへのアクセスを必要とし、[認証情報の解決][1] には AWS JavaScript SDK を使用します。AWS CLI を呼び出す際と同じ方法で AWS 認証情報が設定されていることを確認してください。

5. Datadog サイトの設定

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。

6. Datadog API キーの設定

    セキュリティと容易なローテーションのため、Datadog API キーを AWS Secrets Manager に保存することを推奨します。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。Lambda 関数に必要な `secretsmanager:GetSecretValue` IAM 権限があることを確認してください。

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

7. Lambda 関数のインスツルメンテーション

    **注**: まずは開発環境またはステージング環境で Lambda 関数をインスツルメントしてください！インスツルメンテーションの結果が満足のいくものでない場合は、同じ引数で `uninstrument` を実行して変更を元に戻します。

    Lambda 関数をインスツルメントするには、次のコマンドを実行します。

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="ruby" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

```

    To fill in the placeholders:
    - Replace `<functionname>` and `<another_functionname>` with your Lambda function names. Alternatively, you can use `--functions-regex` to automatically instrument multiple functions whose names match the given regular expression.
    - Replace `<aws_region>` with the AWS region name.

    Additional parameters can be found in the [CLI documentation][2].


[1]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[2]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/cli
{{% /tab %}}
{{% tab "Serverless Framework" %}}

[Datadog Serverless Plugin][1] は、[Datadog Lambda Extension][2] を通じてメトリクス、トレース、ログを Datadog に送信するように関数を自動的に設定します。

Datadog Serverless Plugin をインストールおよび設定するには、以下の手順に従います: 

1. Lambda 関数の設定

    Datadog APM を有効にし、Datadog Lambda ライブラリが提供するラッパーを使用して Lambda ハンドラー関数をラップします。

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Datadog Serverless Plugin のインストール: 

    ```sh
    serverless plugin install --name serverless-plugin-datadog
    ```

3. `serverless.yml` の更新: 

    ```yaml
    custom:
      datadog:
        site: <DATADOG_SITE>
        apiKeySecretArn: <DATADOG_API_KEY_SECRET_ARN>
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `<DATADOG_API_KEY_SECRET_ARN>` を、[Datadog API キー][3] が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue` 権限が必要です。迅速なテストを行う場合は、代わりに `apiKey` を使用して Datadog API キーをプレーンテキストで設定できます。

    For more information and additional settings, see the [plugin documentation][1].

[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS SAM" %}}

[Datadog CloudFormation マクロ][1] は、SAM アプリケーションテンプレートを自動的に変換して、Lambda レイヤーを使用して関数に Datadog をインストールし、[Datadog Lambda Extension][2] を通じてメトリクス、トレース、ログを Datadog に送信するように関数を設定します。

1. Lambda 関数の設定

    Datadog APM を有効にし、Datadog Lambda ライブラリが提供するラッパーを使用して Lambda ハンドラー関数をラップします。

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Datadog CloudFormation マクロのインストール

    [AWS 認証情報][3] を使用して以下のコマンドを実行し、マクロの AWS リソースをインストールする CloudFormation スタックをデプロイします。マクロのインストールは、アカウント内の特定のリージョンに対して **1 回**行うだけで済みます。`create-stack` を `update-stack` に置き換えて、マクロを最新バージョンに更新します。

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

3. Lambda 関数のインスツルメンテーション

    SAM 用の `template.yml` の `Transform` セクションで、`DatadogServerless` 変換を `AWS::Serverless` 変換の **後**に追加します。

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          rubyLayerVersion: {{< latest-lambda-layer-version layer="ruby" >}}
          extensionLayerVersion: {{< latest-lambda-layer-version layer="extension" >}}
          site: "<DATADOG_SITE>"
          apiKeySecretArn: "<DATADOG_API_KEY_SECRET_ARN>"
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - `<DATADOG_API_KEY_SECRET_ARN>` を、[Datadog API キー][4] が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue` 権限が必要です。迅速なテストを行う場合は、代わりに `apiKey` を使用して Datadog API キーをプレーンテキストで設定できます。

    More information and additional parameters can be found in the [macro documentation][1].


[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/macro
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/extension
[3]: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html
[4]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS CDK" %}}
{{< lambda-install-cdk language="ruby" layer="ruby" layerParamTypescript="rubyLayerVersion" layerParamPython="ruby_layer_version">}}
{{% /tab %}}

{{% tab "コンテナイメージ" %}}

1. Datadog Lambda ライブラリのインストール

    Lambda 関数をコンテナイメージとしてデプロイする場合、Datadog Lambda ライブラリを Lambda レイヤーとして使用することはできません。代わりに、Datadog Lambda と SDK をイメージ内にパッケージ化する必要があります。

    Gemfile に以下を追加します: 

    ```Gemfile
    gem 'datadog'
    gem 'datadog-lambda'
    ```

    `datadog` contains native extensions that must be compiled for Amazon Linux to work with AWS Lambda.

    Install `gcc`, `gmp-devel`, and `make` prior to running `bundle install` in your function's Dockerfile to ensure that the native extensions can be successfully compiled.

    ```dockerfile
    FROM <base image>

    # assemble your container image

    RUN yum -y install gcc gmp-devel make
    RUN bundle config set path 'vendor/bundle'
    RUN bundle install
    ```

2. Datadog Lambda Extension のインストール

    Dockerfile に以下を追加して、コンテナイメージに Datadog Lambda Extension を追加します: 

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`.使用可能なタグの完全なリストは、[Amazon ECR リポジトリ][1] で確認できます。

3. Lambda 関数の設定

    Datadog APM を有効にし、Datadog Lambda ライブラリが提供するラッパーを使用して Lambda ハンドラー関数をラップします。

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

4. Datadog サイトと API キーの設定

    - 環境変数 `DD_SITE` を次の値に設定します {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - [Datadog API キー][3] が安全に保存されている AWS シークレットの ARN を使用して、環境変数 `DD_API_KEY_SECRET_ARN` を設定します。キーはプレーンテキスト文字列として保存する必要があります(JSON blob ではありません)。`secretsmanager:GetSecretValue` 権限が必要です。迅速なテストを行う場合は、代わりに `DD_API_KEY` を使用して Datadog API キーをプレーンテキストで設定できます。


[1]: https://gallery.ecr.aws/datadog/lambda-extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

[`lambda-datadog`][1] Terraform モジュールは、[`aws_lambda_function`][2] リソースをラップし、以下を実行して Datadog Serverless Monitoring 用に Lambda 関数を自動的に設定します: 

- Datadog Lambda レイヤーの追加
- Lambda ハンドラーのリダイレクト
- メトリクス、トレース、ログの収集と Datadog への送信の有効化

1. Lambda 関数の設定

    Datadog APM を有効にし、Datadog Lambda ライブラリが提供するラッパーを使用して Lambda ハンドラー関数をラップします。

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Terraform モジュールのインストール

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
      datadog_ruby_layer_version = {{< latest-lambda-layer-version layer="ruby" >}}

      # aws_lambda_function arguments
    }
    ```

3. `aws_lambda_function` リソースを `lambda-datadog` Terraform モジュールに置き換え、モジュールの `source` と `version` を指定します。

4. `aws_lambda_function` 引数を設定します: 

   `aws_lambda_function` リソースで使用できるすべての引数は、この Terraform モジュールでも使用できます。`aws_lambda_function` リソース内でブロックとして定義された引数は、ネストされた引数を持つ変数として再定義されます。

   例えば `aws_lambda_function` では、`environment` は `variables` 引数を持つブロックとして定義されています。`lambda-datadog` Terraform モジュールでは、`environment_variables` の値が `aws_lambda_function` 内の `environment.variables` 引数に渡されます。このモジュールの変数の一覧については、[inputs][3] を参照してください。

5. 環境変数のプレースホルダーに値を入力します: 

   - `<DATADOG_API_KEY_SECRET_ARN>` を、Datadog API キーが安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列として保存する必要があります(JSON 形式のデータではありません)。`secretsmanager:GetSecretValue` 権限が必要です。迅速なテストを行うには、代わりに環境変数 `DD_API_KEY` を使用し、Datadog API キーをプレーンテキストで設定することもできます。
   - `<ENVIRONMENT>` を、`prod` や `staging` などの Lambda 関数の環境に置き換えます
   - `<SERVICE_NAME>` を Lambda 関数のサービス名に置き換えます
   - `<DATADOG_SITE>` を以下に置き換えます {{< region-param key="dd_site" code="true" >}}。(このページで正しい [Datadog サイト][4] が選択されていることを確認してください)。
   - `<VERSION>` を Lambda 関数のバージョン番号に置き換えます

6. 使用する Datadog Extension Lambda レイヤーと Datadog Ruby Lambda レイヤーのバージョンを選択します。デフォルトでは最新のレイヤーバージョンが使用されます。

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_ruby_layer_version = {{< latest-lambda-layer-version layer="ruby" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /ja/getting_started/site/
{{% /tab %}}
{{% tab "カスタム" %}}

<div class="alert alert-info">Serverless Framework など、Datadog がサポートするサーバーレス開発ツールを使用していない場合、Datadog は <a href="./?tab=datadogcli">Datadog CLI</a> を使用してサーバーレスアプリケーションをインスツルメントすることを強く推奨します。</div>

1. Datadog Lambda ライブラリのインストール

    Datadog Lambda ライブラリは、レイヤーまたは gem としてインストールできます。ほとんどの関数において、Datadog はライブラリをレイヤーとしてインストールすることを推奨しています。Lambda 関数をコンテナイメージとしてデプロイしている場合は、ライブラリを gem としてインストールする必要があります。

    `datadog-lambda` gem のマイナーバージョンは、常にレイヤーバージョンと一致します。例えば、datadog-lambda v0.5.0 は、レイヤーバージョン 5 の内容と一致します。

    - オプション A: 以下の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します: 

      ```sh
      # Use this format for x86-based Lambda deployed in AWS commercial regions

      arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="ruby" >}}

      # Use this format for arm64-based Lambda deployed in AWS commercial regions
      arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-<RUNTIME>-ARM:{{< latest-lambda-layer-version layer="ruby" >}}


      # Use this format for x86-based Lambda deployed in AWS GovCloud regions
      arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="ruby" >}}

      # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
      arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-<RUNTIME>-ARM:{{< latest-lambda-layer-version layer="ruby" >}}
      ```

      Replace `<AWS_REGION>` with a valid AWS region such as `us-east-1`. The available `<RUNTIME>` options are: {{< latest-lambda-layer-version layer="ruby-versions" >}}.

    - Option B: If you cannot use the prebuilt Datadog Lambda layer, alternatively you can install the gems `datadog-lambda` and `datadog` by adding them to your Gemfile as an alternative:

      ```Gemfile
      gem 'datadog'
      gem 'datadog-lambda'
      ```

      `datadog` contains native extensions that must be compiled for Amazon Linux to work with AWS Lambda. Datadog therefore recommends that you build and deploy your Lambda as a container image. If your function cannot be deployed as a container image and you would like to use Datadog APM, Datadog recommends installing the Lambda Library as a layer instead of as a gem.

      Install `gcc`, `gmp-devel`, and `make` prior to running `bundle install` in your function's Dockerfile to ensure that the native extensions can be successfully compiled.

      ```dockerfile
      FROM <base image>

      # assemble your container image

      RUN yum -y install gcc gmp-devel make
      RUN bundle config set path 'vendor/bundle'
      RUN bundle install
      ```

2. Datadog Lambda 拡張機能のインストール

    - オプション A: 以下の形式の ARN を使用して、Lambda 関数の[レイヤーを設定][1]します: 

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

    - Option B: Add the Datadog Lambda Extension to your container image by adding the following to your Dockerfile:

      ```dockerfile
      COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/extensions/ /opt/extensions
      ```

      Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`.使用可能なタグの完全なリストは、[Amazon ECR リポジトリ][2]で確認できます。

3. Lambda 関数の構成

    Datadog APM を有効にし、Datadog Lambda ライブラリが提供するラッパーを使用して Lambda ハンドラー関数をラップします。

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

4. Datadog サイトと API キーの設定

    - 環境変数 `DD_SITE` を以下に設定します: {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認してください)。
    - [Datadog API キー][3]が安全に保存されている AWS シークレットの ARN を使用して、環境変数 `DD_API_KEY_SECRET_ARN` を設定します。キーはプレーンテキスト文字列として保存する必要があります(JSON 形式のデータではありません)。`secretsmanager:GetSecretValue` 権限が必要です。迅速なテストを行う場合は、代わりに `DD_API_KEY` を使用して Datadog API キーをプレーンテキストで設定できます。

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://gallery.ecr.aws/datadog/lambda-extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

## FIPS 準拠 {#fips-compliance}

{{% svl-lambda-fips %}}

## AWS Lambda と VPC {#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

## 次のステップ{#whats-next}

- `DD_TAGS` 環境変数を使用して、テレメトリにカスタムタグを追加します
- Datadog Lambda Extension を使用している場合は、Datadog Forwarder の Lambda ログをオフにします
- その他の機能については、[AWS Lambda のサーバーレスモニタリングの設定][6]を参照してください

### カスタムビジネスロジックの監視 {#monitor-custom-business-logic}

カスタムビジネスロジックを監視するには、以下のサンプルコードを使用してカスタムメトリクスまたはスパンを送信します。その他のオプションについては、[サーバーレスアプリケーションのカスタムメトリクス送信][7]および[カスタムインスツルメンテーション][8]の APM ガイドを参照してください。

```ruby
require 'datadog'
require 'datadog/lambda'

Datadog::Lambda.configure_apm do |c|
# Enable the instrumentation
end

def handler(event:, context:)
    # Apply the Datadog wrapper
    Datadog::Lambda::wrap(event, context) do
        # Add custom tags to the lambda function span,
        # does NOT work when X-Ray tracing is enabled
        current_span = Datadog::Tracing.active_span
        current_span.set_tag('customer.id', '123456')

        some_operation()

        Datadog::Tracing.trace('hello.world') do |span|
          puts "Hello, World!"
        end

        # Submit a custom metric
        Datadog::Lambda.metric(
          'coffee_house.order_value', # metric name
          12.45, # metric value
          time: Time.now.utc, # optional, must be within last 20 mins
          "product":"latte", # tag
          "order":"online" # another tag
        )
    end
end

# Instrument the function
def some_operation()
    Datadog::Tracing.trace('some_operation') do |span|
        # Do something here
    end
end
```

カスタムメトリクスの送信に関する詳細については、[サーバーレスカスタムメトリクス][7]を参照してください。カスタムインスツルメンテーションの詳細については、[カスタムインスツルメンテーション][8]に関する Datadog APM ドキュメントを参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/serverless/forwarder/
[2]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[3]: /ja/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/#collecting-logs-from-cloudwatch-log-group
[4]: https://app.datadoghq.com/functions
[5]: /ja/serverless/guide/troubleshoot_serverless_monitoring/
[6]: /ja/serverless/configuration
[7]: /ja/serverless/custom_metrics?tab=ruby
[8]: /ja/tracing/custom_instrumentation/ruby/
[9]: /ja/security/application_security/serverless/
[10]: https://github.com/DataDog/datadog-lambda-extension
[11]: https://github.com/DataDog/datadog-lambda-extension/issues