1. ドロップダウンからオプションを1つ選択し、パイプラインで想定されるログまたはメトリクスのボリュームを指定してください:
|   オプション   | 説明 |
| ---------- | ----------- |
| 不明 | データボリュームを予測できない場合、またはWorkerをテストしたい場合は、このオプションを使用してください。このオプションは、最大2台の汎用`t4g.large`インスタンスでEC2 Auto Scalingグループをプロビジョニングします。|
| 1-5 TB/日 | このオプションは、最大2台のコンピューティング最適化インスタンス`c6g.large`でEC2 Auto Scalingグループをプロビジョニングします。|
| 5-10 TB/日 | このオプションは、最小2台、最大5台のコンピューティング最適化`c6g.large`インスタンスでEC2 Auto Scalingグループをプロビジョニングします。|
| >10 TB/日 | Datadogは、大規模な本番環境へのデプロイにこのオプションを推奨しています。これは、最小2台、最大10台のコンピューティング最適化`c6g.xlarge`インスタンスでEC2 Auto Scalingグループをプロビジョニングします。|

    **注**: その他のすべてのパラメータはWorkerのデプロイに適したデフォルト値に設定されていますが、スタックを作成する前にAWS Consoleで必要に応じてユースケースに合わせて調整できます。
1. Workerのインストールに使用するAWSリージョンを選択してください。
1. **Select API key**をクリックして、使用するDatadog API keyを選択してください。
    - **注**: API キーは[Remote Configurationに対して有効][7002]である必要があります。
1. **Launch CloudFormation Template**をクリックしてAWS Consoleに移動し、スタック構成を確認してから起動してください。CloudFormationのパラメータが想定通りであることを確認してください。
1. Workerのインストールに使用するVPCとサブネットを選択してください。
1. IAMに必要な権限のチェックボックスを確認し、チェックを入れてください。**Submit**をクリックしてスタックを作成してください。この時点でCloudFormationがインストールを処理し、Workerインスタンスの起動、必要なソフトウェアのダウンロードが行われ、Workerが自動的に起動します。
1. Observability Pipelinesのインストールページに戻り、**Deploy**をクリックしてください。

パイプラインの構成を変更する場合は、[既存のPipelinesの更新][7001]を参照してください。

[7001]: /ja/observability_pipelines/configuration/update_existing_pipelines
[7002]: https://app.datadoghq.com/organization-settings/remote-config/setup