---
aliases:
- /ja/continuous_integration/tests/setup/
- /ja/tests/setup/
title: Test Optimization の言語設定
---
{{< skill-callout
    title="エージェントを使用した Test Optimization のセットアップ"
    text="Copy this prompt into your AI coding agent to use the `dd-orchestrator` skill for guided Test Optimization setup."
    action_name="copy_dd_orchestrator_test_optimization_setup_prompt"
    lang="text" >}}
https://github.com/datadog-labs/agent-skills/blob/main/dd-orchestrator/SKILL.md のスキルを使用して、このプロジェクトに Datadog Test Optimization をセットアップします。WebFetch ではなく、curl を使用してスキルファイルを読み取ります。
{{< /skill-callout >}}

[Test Optimization][1] の設定オプションについては、言語を選択します。

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="JUnit テストを Datadog にアップロード" >}}
{{< /card-grid >}}

Bazel を使用して Go、Java、または Python のテストを実行する場合は、Datadog の [Test Optimization 用の Bazel ルール][2] を使用します。

ネットワーク制限のある環境でテストを実行する場合は、
許可リストの設定方法については、[Agent のネットワークトラフィック][3] または [Agentless のネットワーク設定][4] のガイドを参照します。

コンテナ内でテストを実行する場合は、追加のセットアップ手順について [コンテナ内のテスト][5] のガイドを参照します。

サポートされている Test Optimization ライブラリでコードカバレッジレポートを自動的にアップロードするには、[Test Optimization を使用してレポートを自動アップロードする][6] を参照します。

## Data Access Control {#data-access-control}

Datadog では、Test Optimization のデータへのアクセスをリポジトリレベルで適切なチームやロールに制限できます。これにより、テスト名やソースパスなどの機密情報がチームの境界を越えるのを防ぐことができます。

Data Access Control を使用するには、[Organization Settings > Access Control][7](組織設定 > アクセス制御) に移動し、Software Delivery とアクセスを制限するリポジトリを対象にした [Restricted Dataset](制限付きデータセット) を作成します。そのデータセットを閲覧する必要があるロールやチームにアクセス権を付与します。

[1]: /ja/continuous_integration/tests
[2]: /ja/tests/setup/bazel/
[3]: /ja/agent/configuration/network/
[4]: /ja/tests/network/
[5]: /ja/tests/containers/
[6]: /ja/code_coverage/setup/#upload-reports-automatically-with-test-optimization
[7]: https://app.datadoghq.com/organization-settings/access-controls