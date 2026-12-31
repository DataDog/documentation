---
further_reading:
- link: /getting_started/synthetics/
  tag: ドキュメント
  text: Synthetic Monitoring 入門
- link: /account_management/audit_trail/
  tag: ドキュメント
  text: Audit Trail の概要
title: Synthetic Monitoring のバージョン履歴
---
## 概要 {#overview}

バージョン履歴は、Synthetic Monitoring テストに加えられた変更を自動的に追跡し、以前のバージョンを保存するため、何が変更され、誰が更新したかを正確に確認できます。テストの以前のバージョンを実行したり、テストを保存済みの任意のバージョンに復元したり、バージョンをクローンして新しい Synthetic Monitoring テストを作成したりできます。

バージョン履歴を使用すると、次のことができます: 

- **失敗したテストのトラブルシューティング**: 最近の変更が失敗の原因かどうかを判断します。
- **チームメイトとの共同作業**: 誰が変更を行い、何が更新されたかを確認します。
- **テストのロールバック**: デプロイのロールバックや誤った更新の後、以前のバージョンに復元します。
- **テストのクローン作成**: 現在のテストを変更せずに、以前のバージョンに基づいてテストを作成します。
- **複数環境でのテストのサポート**: 各環境で実行されているコードに合わせて異なるテストバージョンをデプロイし、テストが環境固有のデプロイと互換性を保つようにします。

## 前提条件 {#prerequisites}

すべての Synthetic Monitoring テストは、デフォルトで 30 日分のバージョン履歴を保持します。以前のバージョンを確認するには、過去 30 日以内に編集が行われている必要があります。

[Audit Trail][1] を有効にすると、バージョン履歴の保持期間が 30 日から 90 日に延長されます。Audit Trail を有効にすると、既存のすべての Synthetic テストについて、30～90 日前に行われた編集を確認できます。

## バージョンの表示 {#view-versions}

個別の Synthetic Monitoring テストで、ページ右上の設定メニューをクリックし、{{< ui >}}Version History{{< /ui >}} を選択します。保持期間内に編集がない場合、バージョン履歴は無効になります。

{{< img src="/synthetics/guide/version_history/synthetics_version_history_2.png" alt="Synthetic Monitoring のバージョン履歴メニュー" style="width:60%;" >}}

バージョン履歴サイドパネルには、変更が時系列順に表示されます。各エントリには、変更されたフィールド、変更前後の値、変更を行ったユーザー、およびタイムスタンプが表示されます。コンテキストメニューを使用して、任意のバージョンを復元、クローン、または実行します。

## バージョンを復元 {#restore-a-version}

バージョン履歴サイドパネルで復元するバージョンを選択した後、ユーザープロファイルの右側にあるケバブメニューをクリックし、{{< ui >}}Restore this test version{{< /ui >}}を選択します。

バージョンを復元するとテストが更新され、復元操作とテストに追加または削除されたステップを示す新しいバージョン履歴エントリが作成されます。既存の変更履歴はそのまま保持されるため、保持期間内であればどのバージョンでも復元できます。

{{< img src="/synthetics/guide/version_history/synthetics_restore_version_2.png" alt="Synthetic Monitoring のバージョン履歴メニュー。[Restore a version](バージョンを復元) が強調表示されています。" style="width:60%;" >}}

## バージョンをクローン{#clone-a-version}

現在のテストを変更せずに以前のバージョンに基づいて新しいテストを作成するには、履歴から任意のバージョンをクローンできます。バージョン履歴サイドパネルで目的のバージョンを選択し、ユーザープロファイルの横にあるケバブメニューをクリックして、{{< ui >}}Clone to a new test{{< /ui >}} を選択します。

## 任意のバージョンを実行{#run-any-version}

バージョン履歴サイドパネルで復元するバージョンを選択した後、ユーザープロファイルの右側にあるケバブメニューをクリックし、{{< ui >}}Run this test version{{< /ui >}} を選択します。

{{< img src="/synthetics/guide/version_history/synthetics_run_version.png" alt="Synthetic Monitoring のバージョン履歴メニュー。[Run this test version](このテストバージョンを実行) が強調表示されています。" style="width:60%;" >}}

必要に応じて、{{< ui >}}Copy version ID{{< /ui >}} をクリックし、[Datadog CLI][2] または [Datadog API][3] を使用してテストバージョンを実行します: 

{{< tabs >}}
{{% tab "Datadog CLI" %}}

`<test_public_id>@<version_number>` パターンを使用します。例: 

```text
datadog-ci synthetics run-tests -p m8f-pfb-gkz@36
```

{{% /tab %}}

{{% tab "Datadog API" %}}

オプションのフィールド `version` を使用して、実行するバージョンを選択します: 

```json
POST https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci
Authorization: Bearer {{access_token}}
Content-Type: application/json

{
  "tests": [
    {
        "public_id": "m8f-pfb-gkz",
        "version": 2
    },
    {
        "public_id": "xj3-i4r-zzr",
        "version": 16
    },
  ]
}
```

{{% /tab %}}
{{< /tabs >}}

   **注**: 
   - CLIまたはAPIを通じてテストを実行する場合、バージョンパラメータを他のパラメータと組み合わせることができます。追加のパラメータは、バージョンの設定を上書きします (バージョンを固定していないテストの場合と同様です)。

   - CI(継続的インテグレーション) の実行で使用されるバージョンは、使用中のパイプラインバージョンが削除されないよう、最後の実行から 16 か月間自動的に保持されます。保持期間が延長されたこれらのバージョンは UI(ユーザーインターフェース) には表示されませんが、標準の 30 日および 90 日の表示ルールが引き続き適用されます。

## バージョン履歴の保持{#version-history-retention}
|                          | 保持期間|
| -----------------------  | ------- |
| Audit Trail **無効** | 30 日間 |
| Audit Trail **有効**  | 90 日間 |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/audit_trail/
[2]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics#run-tests-command
[3]: /ja/api/latest/synthetics/#trigger-tests-from-cicd-pipelines