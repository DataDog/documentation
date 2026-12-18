---
further_reading:
- link: /security/application_security/how-it-works/
  tag: ドキュメント
  text: App and API Protection の仕組み
- link: /security/default_rules/?category=cat-application-security
  tag: ドキュメント
  text: OOTB App and API Protection ルール
- link: /security/application_security/troubleshooting
  tag: ドキュメント
  text: App and API Protection のトラブルシューティング
- link: /security/application_security/threats/
  tag: ドキュメント
  text: App and API Protection
- link: https://www.datadoghq.com/blog/datadog-security-google-cloud/
  tag: ブログ
  text: Datadog Security が Google Cloud のコンプライアンスおよび脅威保護機能を拡張
title: Java の AWS Lambda 関数で App and API Protection を有効にする
---
AWS Lambda の App and API Protection を設定するには、以下の手順を実行します: 

1. 脆弱性があるか攻撃を受けており、App and API Protection の導入が特に有益な関数を特定します。[Catalog の [Security] タブ][1]でそれらを見つけます。
2. [Datadog CLI][9]、[AWS CDK][10]、[Datadog Serverless Framework plugin][2] のいずれかを使用するか、Datadog トレーシングレイヤーを使用して手動で App and API Protection のインストルメンテーションを設定します。
3. アプリケーションでセキュリティシグナルをトリガーし、Datadog が結果の情報をどのように表示するかを確認します。

## サポートされているトリガータイプ {#supported-trigger-types}
脅威検知では、攻撃者がその経路を通じてサーバーレスアプリケーションを悪用する可能性が最も高いため、関数への入力として HTTP リクエストのみをサポートしています。HTTP リクエストは通常、次のような AWS サービスから発生します: 
- Application Load Balancer (ALB)
- API Gateway v1 (Rest API)
- API Gateway v2 (HTTP API)
- 関数URL

<div class="alert alert-info">サポートされていない機能の追加をご希望の場合は、こちらの<a href="https://forms.gle/gHrxGQMEnAobukfn7">フォーム</a>に記入してフィードバックをお送りください。</div>


## はじめに {#get-started}

{{< tabs >}}
{{% tab "Serverless Framework" %}}

[Datadog Serverless Framework plugin][1] を使用すると、App and API Protection を備えた Lambda を自動的に設定してデプロイできます。

Datadog Serverless Framework plugin をインストールして設定するには、以下の手順に従います: 

1. Datadog Serverless Framework plugin をインストールします。
   ```sh
   serverless plugin install --name serverless-plugin-datadog
   ```

2. `enableASM` 設定パラメータを使用して `serverless.yml` を更新し、App and API Protection を有効にします。
   ```yaml
   custom:
     datadog:
       appSecMode: on
   ```

   新しい `serverless.yml` ファイルには、少なくとも以下が含まれている必要があります: 
   ```yaml
   custom:
     datadog:
       apiKeySecretArn: "{Datadog_API_Key_Secret_ARN}" # or apiKey
       appSecMode: on
   ```
   Lambda の設定をさらに構成するには、[プラグインパラメータ][2] の完全なリストも参照します。

4. 関数を再デプロイして呼び出します。数分後、[App and API Protection のビュー][3] に表示されます。
[1]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/plugin/#configuration-parameters
[3]: https://app.datadoghq.com/security/appsec?column=time&order=desc
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI は、既存の Lambda 関数の設定を変更し、新しいデプロイを必要とせずにインスツルメンテーションを有効にします。これは、Datadog のサーバーレスモニタリングを始める最も迅速な方法です。

**関数のトレーシングを初めて設定する場合**は、以下の手順を実行します: 

1. Datadog CLI クライアントをインストールします。

    ```sh
    npm install -g @datadog/datadog-ci
    ```

2. Datadog のサーバーレスモニタリングを初めて使用する場合は、インタラクティブモードで Datadog CLI を起動して最初のインストールの案内を受けると、すぐに開始でき、残りの手順は省略できます。本番環境のアプリケーションに Datadog を恒久的にインストールするには、この手順をスキップし、残りの手順に従って、通常のデプロイ後に CI/CD パイプラインで Datadog CLI コマンドを実行します。

    ```sh
    datadog-ci lambda instrument -i --appsec
    ```

3. AWS認証情報を設定します。

    Datadog CLI は AWS Lambda サービスへのアクセスを必要とし、[認証情報を解決する][1]ために AWS JavaScript SDK を使用します。AWS CLI を呼び出す際と同じ方法で、AWS 認証情報が設定されていることを確認します。

4. Datadogサイトを構成します。

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (このページの右側で正しい **Datadog サイト** が選択されていることを確認します)。

5. Datadog APIキーを構成します。

    セキュリティ上の理由から、Datadog は Datadog API キーを AWS Secrets Manager に保存することを推奨しています。キーはプレーンテキスト文字列(JSON オブジェクトではありません)として保存する必要があります。Lambda 関数に必要な `secretsmanager:GetSecretValue` IAM 権限があることを確認します。

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

6. Lambda 関数をインスツルメントします。

    Lambda 関数をインスツルメントするには、次のコマンドを実行します。

    ```sh
    datadog-ci lambda instrument --appsec -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="dd-trace-java" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

```

    To fill in the placeholders:
    - Replace `<functionname>` and `<another_functionname>` with your Lambda function names.
    - Alternatively, you can use `--functions-regex` to automatically instrument multiple functions whose names match the given regular expression.
    - Replace `<aws_region>` with the AWS region name.

   **注**: Lambda 関数は、まず開発環境またはステージング環境でインスツルメントしてください。インスツルメンテーションの結果が満足のいくものでない場合は、同じ引数で `uninstrument` を実行して変更を元に戻します。

    Additional parameters can be found in the [CLI documentation][2].
[1]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[2]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/cli
{{% /tab %}}
{{% tab "AWS CDK" %}}

[Datadog CDK Construct][1] は、Lambda Layers を使用して関数に Datadog を自動的にインストールし、Datadog Lambda Extension を通じてメトリクス、トレース、ログを Datadog に送信するように関数を設定します。

1. Datadog CDK constructs ライブラリをインストールします: 

    ```sh
    npm install datadog-cdk-constructs-v2 --save-dev
    ```

2. Lambda 関数のインスツルメンテーション

    ```typescript
    import { Datadog, DatadogAppSecMode } from "datadog-cdk-constructs-v2";

    const datadog = new Datadog(this, "Datadog", {
        java_layer_version: {{< latest-lambda-layer-version layer="dd-trace-java" >}},
        extension_layer_version:{{< latest-lambda-layer-version layer="extension" >}},
        site: "<DATADOG_SITE>",
        api_key_secret_arn: "<DATADOG_API_KEY_SECRET_ARN>", // or api_key
        datadog_app_sec_mode: DatadogAppSecMode.ON,
      });
    datadog.add_lambda_functions([<LAMBDA_FUNCTIONS>]);
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (右側で正しい SITE が選択されていることを確認します)。
    - `<DATADOG_API_KEY_SECRET_ARN>` を、[Datadog API キー][2]が安全に保存されている AWS シークレットの ARN に置き換えます。キーはプレーンテキスト文字列(JSON オブジェクトではありません)として保存する必要があります。`secretsmanager:GetSecretValue` 権限が必要です。迅速なテストを行うには、代わりに `apiKey` を使用し、Datadog API キーをプレーンテキストで設定します。

    More information and additional parameters can be found on the [Datadog CDK documentation][1].

[1]: https://github.com/DataDog/datadog-cdk-constructs
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "カスタム" %}}

1. デプロイに一致するレイヤー ARN を設定して、Datadog SDK をインストールします。`<AWS_REGION>` を `us-east-1` のような有効な AWS リージョンに置き換えます: 
   ```sh
   # In AWS commercial regions
   arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-java:{{< latest-lambda-layer-version layer="dd-trace-java" >}}
   # In AWS GovCloud regions
   arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-java:{{< latest-lambda-layer-version layer="dd-trace-java" >}}
   ```

2. Install the Datadog Lambda Extension by configuring the layers for your Lambda function using the ARN in one of the following formats. Replace `<AWS_REGION>` with a valid AWS region such as `us-east-1`:
   ```sh
   # x86-based Lambda in AWS commercial regions
   arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}
   # AWS 商用リージョンの arm64 ベースの Lambda
   arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}
   # AWS GovCloud リージョンの x86 ベースの Lambda
   arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}
   # AWS GovCloud リージョンの arm64 ベースの Lambda
   arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}
   ```

3. Enable App and API Protection by adding the following environment variables on your function deployment:
   ```yaml
   environment:
     AWS_LAMBDA_EXEC_WRAPPER: /opt/datadog_wrapper
     DD_APPSEC_ENABLED: true
   ```

4. 関数を再デプロイして呼び出します。数分後、[App and API Protection のビュー][1]に表示されます。

[1]: https://app.datadoghq.com/security/appsec?column=time&order=desc

{{% /tab %}}
{{< /tabs >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services?query=type%3Afunction%20&env=prod&groupBy=&hostGroup=%2A&lens=Security&sort=-attackExposure&view=list
[2]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/plugin
[6]: https://docs.datadoghq.com/ja/serverless/libraries_integrations/plugin/#configuration-parameters
[7]: https://app.datadoghq.com/security/appsec?column=time&order=desc
[8]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[9]: https://docs.datadoghq.com/ja/serverless/serverless_integrations/cli
[10]: https://github.com/DataDog/datadog-cdk-constructs
[11]: https://app.datadoghq.com/organization-settings/api-keys