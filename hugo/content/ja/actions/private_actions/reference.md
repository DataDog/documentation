---
description: プライベートアクションランナーの構成設定、サポートされているアクションと統合、認証情報ファイル形式のリファレンス表
further_reading:
- link: /actions/private_actions/
  tag: ドキュメント
  text: プライベートアクションの概要
- link: /actions/private_actions/set_up_agent_based/
  tag: ドキュメント
  text: プライベートアクションランナーのセットアップ
- link: /actions/execution_policies/
  tag: ドキュメント
  text: 実行ポリシー
- link: /actions/connections/private_action_credentials/
  tag: ドキュメント
  text: プライベートアクションの認証情報の取り扱い
title: プライベートアクションランナーリファレンス
---
## 概要 {#overview}

このページはプライベートアクションランナーのリファレンスであり、設定、各ランナーがサポートするアクションと統合、および認証情報ファイル形式について説明しています。プライベートアクションの概念とセットアップの詳細については、[プライベートアクションの概要][1] を参照します。

## ランナーの設定 {#runner-configuration}

ランナーは、[設定][2]の `private_action_runner` セクションから設定を読み取ります。

登録設定 (`self_enroll` および `api_key_only_enrollment`) がランナーの登録にどう関係するかについては、[登録と所有権][3] を参照します。

同じ設定でも、ランナーのインストール方法によって名前が異なります。ホストへのインストールでは環境変数を使用し、Helm では `privateActionRunner` の下の camelCase キーを使用し、Datadog Operator では `private_action_runner` の下の snake_case キーを使用します。インストール方法ごとに共通の設定がどう対応するかを確認するには、この表を使用してください。

| 設定 | ホスト (環境変数) | Helm (`privateActionRunner.*`) | Operator (`private_action_runner.*`) |
|---|---|---|---|
| 有効化 | `DD_PRIVATE_ACTION_RUNNER_ENABLED` | `enabled` | `enabled` |
| 自己登録 | `DD_PRIVATE_ACTION_RUNNER_SELF_ENROLL` | `selfEnroll` | `self_enroll` |
| アクションの許可リスト | `DD_PRIVATE_ACTION_RUNNER_ACTIONS_ALLOWLIST`(カンマ区切り) | `actionsAllowlist`(リスト) | `actions_allowlist`(リスト) |

## サポートされているアクションと統合 {#supported-actions-and-integrations}

このマトリックスは、各統合について、各ランナータイプでの利用可否と、[実行ポリシー][4]を通じて承認可能かどうかを示しています。

<div class="alert alert-info">Agent での利用可否と実行ポリシーによる承認は独立しています。統合は、実行ポリシーによる承認の対象でなくても、Agent 内で実行できます。</div>

| 統合 | Agent 内のランナー | 承認可能 (<br>実行ポリシー経由) | スタンドアロンランナー |
|---|:---:|:---:|:---:|
| Kubernetes | {{< X >}} | {{< X >}} | {{< X >}} |
| Remote Action (例: rshell) | {{< X >}} | {{< X >}} | {{< X >}} |
| Script | {{< X >}} | {{< X >}} | {{< X >}} |
| HTTP | {{< X >}} | {{< X >}} | {{< X >}} |
| GitLab | {{< X >}} |  | {{< X >}} |
| Jenkins | {{< X >}} |  | {{< X >}} |
| MongoDB | {{< X >}} | {{< X >}} | {{< X >}} |
| PostgreSQL |  |  | {{< X >}} |
| Temporal | {{< X >}} |  | {{< X >}} |

- **Remote Action** は、`com.datadoghq.remoteaction` プレフィックス配下の統合ファミリーです。これには rshell バンドルが含まれ、その `runCommand` アクションは制限付きシェルを通じてシェルコマンドを実行します。[Agent Restricted Shell (rshell)][8] を参照します。
- **Script** アクションは、ランナーの `script-config.yaml` で宣言された *定義済み* のスクリプトに限定されます。スクリプトアクション (Linux の場合は `runPredefinedScript`、Windows の場合は `runPredefinedPowershellScript`) の設定については、[プライベートアクションランナーでスクリプトを実行する][5] を参照します。

{{% collapse-content title="ランナータイプ別のアクション一覧" level="h3" %}}

{{< partial name="actions/private_actions_allowlist.html" >}}

{{% /collapse-content %}}

## 認証情報 {#credentials}

認証を必要とするアクションは、[接続][6] を使用して、ランナーのローカル環境に保存された認証情報を参照します。

サポートされている認証情報ソース、設定手順、ファイル形式については、[プライベートアクションの認証情報の取り扱い][7] を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/
[2]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/schema/yaml/private_action_runner.yaml
[3]: /ja/actions/private_actions/enroll_runner/
[4]: /ja/actions/execution_policies/
[5]: /ja/actions/private_actions/run_script/
[6]: /ja/actions/connections/
[7]: /ja/actions/connections/private_action_credentials/
[8]: /ja/agent/guide/rshell/