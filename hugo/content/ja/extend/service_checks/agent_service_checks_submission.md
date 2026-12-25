---
aliases:
- /ja/developers/service_checks/agent_service_checks_submission/
description: カスタム Agent チェックからサービスチェックを送信し、サービスの稼働状況(アップまたはダウン)を Datadog に報告します。
further_reading:
- link: /extend/custom_checks/write_agent_check/
  tag: ドキュメント
  text: Agent カスタムチェックの作成
title: 'サービスチェックの送信: Agent チェック'
---
[サービスチェック][6]はサービスの稼働状況(アップまたはダウン)を報告するため、Datadog で監視できます。インテグレーションにサービス用のサービスチェックが含まれていない場合や、内部サービスを監視する場合に、カスタム Agent チェックから送信します。

カスタム Agent チェック内で Datadog にサービスチェックを送信するには、`AgentCheck` クラスの定義済み `service_check()` 関数を使用します。

```python
self.service_check(name, status, tags=None, hostname=None, message=None)
```

`service_check()` 関数で使用可能なパラメーターとデータ型を以下に示します。

| パラメーター  | 型            | 必須 | デフォルト値 | 説明                                                                                                   |
|------------|-----------------|----------|---------------|---------------------------------------------------------------------------------------------------------------|
| `name`     | string          | はい      | -             | サービスチェックの名前です。                                                                               |
| `status`   | int             | はい      | -             | サービスのステータスを表す定数: OK は `0`、Warning は `1`、Critical は `2`、Unknown は `3` です。|
| `tags`     | 文字列のリスト | いいえ       | `None`        | このサービスチェックに関連付けるタグのリストです。                                                         |
| `hostname` | 文字列          | いいえ       | 現在のホスト  | このサービスチェックに関連付けるホスト名です。デフォルトは現在のホストです。                               |
| `message`  | 文字列          | いいえ       | `None`        | 追加情報、またはこのステータスが発生した理由の説明です。                                         |

## 例 {#example}

以下は、1 つのサービスチェックを定期的に送信するダミーの Agent チェックの例です。詳細については、[カスタム Agent チェックの作成][1]を参照してください。

1. Agent の [`conf.d/` フォルダー][2]に、新しいディレクトリ `service_check_example.d/` を作成します。

2. `service_check_example.d/` フォルダーに、`service_check_example.yaml` という名前の空の設定ファイルを作成し、以下の内容を追加します。

    ```yaml
    instances: [{}]
    ```

3. `conf.d/` フォルダーから 1 つ上の階層にある `checks.d/` フォルダーに移動します。
4. このフォルダー内に、以下の内容で `service_check_example.py` という名前のカスタムチェックファイルを作成します。

    {{< code-block lang="python" filename="service_check_example.py" >}}
from datadog_checks.base import AgentCheck

__version__ = "1.0.0"

class MyClass(AgentCheck):
    def check(self, instance):
        self.service_check('example_service_check', 0, message='Example application is up and running.')
    {{< /code-block >}}

5. [Agent を再起動][3]

6. [Agent ステータスコマンド][4]を使用して、カスタムチェックが正しく実行されていることを確認します。以下のような表示になるはずです。

    ```text
    =========
    Collector
    =========

      Running Checks
      ==============

        (...)

        service_check_example (1.0.0)
        -----------------------------
          Instance ID: service_check_example:d884b5186b651429 [OK]
          Total Runs: 1
          Metric Samples: Last Run: 0, Total: 0
          Events: Last Run: 0, Total: 0
          Service Checks: Last Run: 1, Total: 1
          Average Execution Time : 2ms

        (...)
    ```

7. 最後に、[Datadog サービスチェックの概要][5]でサービスチェックの報告状況を確認します: 

{{< img src="extend/service_checks/agent_service_checks_submission/service_check.png" alt="サービスチェック" style="width:80%;">}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/extend/custom_checks/write_agent_check/
[2]: /ja/agent/configuration/agent-configuration-files/#agent-configuration-directory
[3]: /ja/agent/configuration/agent-commands/#restart-the-agent
[4]: /ja/agent/configuration/agent-commands/#agent-information
[5]: https://app.datadoghq.com/check/summary
[6]: /ja/extend/service_checks/