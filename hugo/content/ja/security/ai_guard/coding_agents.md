---
description: Trajectory フックを通じて、Claude Code、Codex、Cursor などのコーディングエージェントを AI Guard
  で保護します。
further_reading:
- link: /security/ai_guard/setup/
  tag: ドキュメント
  text: AI Guard のセットアップ
- link: /security/ai_guard/policies/
  tag: ドキュメント
  text: AI Guard ポリシーの管理
- link: https://github.com/datadog-labs/trajectory
  tag: ソースコード
  text: Trajectory
private: true
title: コーディングエージェント
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は以下では利用できません。 {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

{{< callout url="https://www.datadoghq.com/product-preview/coding-agent-security-guardrails/" header="false" >}}
コーディングエージェント向け AI Guard はプレビュー版です。
{{< /callout >}}

AI Guard は、Claude Code、Codex、Cursor など、開発者がコンピューター上で実行するコーディングエージェントを保護できます。AI Guard は、各コーディングエージェントセッションのプロンプト、ツール呼び出し、ツール結果をリアルタイムで評価します。安全でないアクションが実行される前にブロックできます。

AI Guard は開発者を信頼できる存在として扱い、開発者が要求した内容と一致しないアクションにフラグを立てます。例として、ファイルや Web ページに隠された指示 (間接的なプロンプトインジェクション)、認証情報の読み取りや送信の試行、破壊的なコマンド、悪意のあるパッケージのインストールなどが挙げられます。

## コーディングエージェント向け AI Guard の仕組み {#how-ai-guard-for-coding-agents-works}

コーディングエージェント向け AI Guard は、Datadog のオープンソースツールである [Trajectory][1] 内で実行され、フックを通じてコーディングエージェントに接続します。

1. Trajectory は、選択した各コーディングエージェントにフックをインストールします。
1. 開発者がプロンプトを送信したとき、またはコーディングエージェントがツールを呼び出したりツール結果を受け取ったりしたときに、フックが最近の会話を AI Guard に送信します。
1. AI Guard は、適用される [ポリシー](#configure-policies) の設定を使用して会話を評価し、その理由とともに `ALLOW` または `DENY` のアクションを返します。
1. ブロックが有効で、アクションが `DENY` である場合、フックはプロンプトまたはツール呼び出しを停止し、開発者はその理由を確認できます。

ツール結果に対するブロックは、それを生成したツール呼び出しを取り消すことはできません。ブロックにより、コーディングエージェントはその結果を使用できなくなります。

Trajectory は、ブロックせずに結果を記録する観察モード、またはアクションをブロックできる適用モードで実行されます。[設定オプション](#configuration-options)のセクションを参照します。

## サポートされているコーディングエージェント{#supported-coding-agents}

AI Guard は、以下のコーディングエージェントをサポートしています。

- Claude Code
- Codex
- Cursor
- GitHub Copilot CLI
- Kiro CLI

Kiro CLI はプロンプトを停止できません。AI Guard がプロンプトをブロックすると、Kiro CLI はモデルに対してそれを拒否するように指示します。

コーディングエージェント向け AI Guard は、Trajectory がサポートするプラットフォームをサポートしています。エージェントのバージョンおよびプラットフォームの要件については、Trajectory のドキュメントの [Supported Clients][3] を参照します。

## サポートされている機能{#supported-features}

AI Guard は、コーディングエージェントに対して以下の保護を提供します。

- **ガードレール**: プロンプトインジェクション、認証情報の窃取、破壊的なコマンドなどの脅威がないか、各プロンプトとツール呼び出しをチェックします。AI Guard は、安全でないプロンプトやツール呼び出しをブロックできます。
- **サプライチェーン保護**: コーディングエージェントがインストールする各パッケージを [Supply Chain Firewall][2] でチェックし、悪意のあるパッケージをブロックできます。
- **機密データスキャン**: コーディングエージェントのセッション内で、API キーやパスワードなどのシークレットを検出します。AI Guard はシークレットを報告しますが、ブロックやマスキングは行いません。

ガードレールとサプライチェーン保護は、[ブロックを有効](#turn-on-blocking) にした後にのみアクションをブロックします。

## 前提条件{#prerequisites}

コーディングエージェント向け AI Guard は、Datadog Agent や Datadog SDK を使用しません。Trajectory は、各開発者のコンピューターから直接 Datadog に評価を送信します。

1. AI Guard の [権限][4] を持っていることを確認します。
1. [API キーとアプリケーションキーを作成します][5]。`ai_guard_evaluate` スコープに加えて、アプリケーションキーに `appsec_vm_read` スコープを追加します。このスコープがない場合、AI Guard はサプライチェーン保護をスキップします。

## コーディングエージェント向け AI Guard のインストールと有効化 {#install}

{{< tabs >}}
{{% tab "個々の開発者" %}}

1. API キーとアプリケーションキーを環境変数に設定します:

   ```bash
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_APP_KEY=<YOUR_APPLICATION_KEY>
   ```

1. Trajectory インストーラーを観察モードで実行します。このコマンドは、[プライバシーモード](#privacy-mode) を `unredacted` に設定し、プロンプトとツールの内容をすべて Datadog に保存します:

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh) --security --security-mode observe --security-privacy unredacted
   ```

   プロンプトが表示されたら、Datadog サイトを選択します。インストーラーは両方のキーをオペレーティングシステムのキーチェーンに保存します。その後、検出されたサポート対象の各コーディングエージェントに対して AI Guard を有効にします。

1. コーディングエージェントを再起動します。

すでに Trajectory を使用している場合は、同じコマンドを実行します。インストーラーは Trajectory の構成を保持し、コーディングエージェント向け AI Guard を追加します。

インストール時に他のオプションを設定するには、[設定オプション](#configuration-options)のセクションを参照します。

{{% /tab %}}
{{% tab "管理対象フリート (MDM (モバイルデバイス管理))" %}}

Jamf Pro や Microsoft Intune などの MDM または UEM (統合エンドポイント管理) 製品を使用して AI Guard をデプロイするには、[Managed Endpoint Administrator Guide][1] に従います。

[1]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
{{% /tab %}}
{{< /tabs >}}

### インストーラーなしで AI Guard を有効にする {#enable-ai-guard-without-the-installer}

シークレットボルトなどの独自のツールを使用して AI Guard を有効にするには、両方のキーをキーチェーンに保存し、セットアップコマンドを実行します:

```bash
<COMMAND_THAT_PRINTS_YOUR_API_KEY> | trajectory config set-secret dd_api_key --stdin
<COMMAND_THAT_PRINTS_YOUR_APPLICATION_KEY> | trajectory config set-secret dd_app_key --stdin
trajectory plugins security setup --mode observe --clients cc,codex,cursor
```

`--clients` の値を、保護するコーディングエージェントのクライアント ID に置き換えます:

| コーディングエージェント       | クライアント ID |
|--------------------|-----------|
| Claude Code        | `cc`      |
| Codex              | `codex`   |
| Cursor             | `cursor`  |
| GitHub Copilot CLI | `copilot` |
| Kiro CLI           | `kiro`    |

## 設定オプション {#configuration-options}

インストーラーの実行時に以下のオプションを設定するか、後で Trajectory CLI を使用して変更できます。管理対象フリートの場合は、管理構成で設定します。[Managed Endpoint Administrator Guide][6] を参照します。

### モード {#mode}

モードは、AI Guard がコーディングエージェントのアクションをブロックできるかどうかを制御します:
- `observe` (デフォルト): AI Guard は各アクションを評価して結果を記録しますが、何もブロックしません。このモードを使用して、ブロックを有効にする前に結果を確認し、ポリシーを調整します。
- `enforce`: AI Guard はアクションをブロックできます。ブロックには、ポリシー適用モードが {{< ui >}}Block unsafe{{< /ui >}} であることも必要です。[ブロックの有効化](#turn-on-blocking)のセクションを参照します。

| 使用する場面               | フラグまたはコマンド                     |
|--------------------|-------------------------------------|
| インストール時    | `--security-mode <MODE>`            |
| インストール後 | `trajectory plugins security setup` |

インストール後にモードを変更するには、次のコマンドを実行します。`<CLIENT_IDS>` を保護対象のコーディングエージェントの [クライアント ID](#enable-ai-guard-without-the-installer) に置き換え、`--yes` を追加して `enforce` を確認します:

```bash
trajectory plugins security setup --mode <MODE> --clients <CLIENT_IDS>
```

### プライバシーモード {#privacy-mode}

プライバシーモードは、各評価結果とともに Trajectory が Datadog に保存するコンテンツを制御します:
- `coding_agent` (デフォルト): Trajectory はメッセージコンテンツを削除し、アクション、理由、攻撃カテゴリなどのメタデータのみを保持します。
- `unredacted`: Trajectory はプロンプトとツールの内容をすべて保存します。

| タイミング               | フラグまたはコマンド                                  |
|--------------------|--------------------------------------------------|
| インストール時    | `--security-privacy <PRIVACY_MODE>`              |
| インストール後 | `trajectory plugins modules evaluator configure` |

インストール後にプライバシーモードを変更するには、次を実行します:

```bash
trajectory plugins modules evaluator configure agent-security ai_guard --privacy-mode <PRIVACY_MODE>
```

## インストールの確認 {#verify}

1. `trajectory plugins security status` を実行して、AI Guard が有効かどうか、またどのモードで動作しているかを確認します。
1. `trajectory doctor` を実行して、キーを含む Trajectory のインストールを確認します。Trajectory がキーを読み取れない場合、評価は失敗し、コーディングエージェントは保護されないまま動作を続けます。
1. 保護されたコーディングエージェントでセッションを開始し、その評価が AI Guard の [{{< ui >}}Investigate{{< /ui >}}] タブに表示されることを確認します。

## ポリシーの設定 {#configure-policies}

コーディングエージェントには、カスタムエージェントのポリシーとは別に、独自の AI Guard ポリシーがあります。コーディングエージェントのポリシーには、カスタムエージェントのポリシーと同じ[ポリシー設定][8]があります。そのスコープは、サービスや環境ではなく、Claude Code や Codex などのコーディングエージェントです。

コーディングエージェントのポリシーを管理するには、AI Guard の [{{< ui >}}Policies{{< /ui >}}] タブで [{{< ui >}}Coding Agents{{< /ui >}}] を選択し、[ポリシーを編集または作成][9]します。ポリシーは、適用範囲が広いものから限定的なものへと、次の順に並びます: 

1. すべてのコーディングエージェントに適用されるデフォルトポリシー
1. 特定のコーディングエージェントのポリシー

複数のポリシーがリクエストに一致する場合、AI Guard は最も具体的なポリシーを適用します。継承は、カスタムエージェントポリシーの場合と同じように機能します。[ポリシーのスコープと継承][10]を参照してください。

[ツールポリシー][11]では、コーディングエージェントが使用するツール名を指定します。たとえば、Claude Code のシェルツールには `Bash` を指定します。[機密データスキャン][12]は監視のみです。AI Guard は検出結果を報告しますが、Trajectory はコーディングエージェントがモデルに送信するデータをマスキングしません。

## ブロックの有効化 {#turn-on-blocking}

オブザーブモードで結果を確認し、ポリシーを調整した後、次を行います: 

1. コーディングエージェントのポリシーで、{{< ui >}}Enforcement mode{{< /ui >}} を {{< ui >}}Block unsafe{{< /ui >}} に設定します。[ポリシーの編集または作成][9]を参照してください。
1. 各開発者のコンピューターで、[モード](#mode)を `enforce` に設定します。`<CLIENT_IDS>` を、保護対象のコーディングエージェントの [クライアント ID](#enable-ai-guard-without-the-installer) に置き換えます: 

   ```bash
   trajectory plugins security setup --mode enforce --clients <CLIENT_IDS> --yes
   ```

Trajectory は各コーディングエージェントでブロックされたリクエストを処理するため、ブロックするためにコーディングエージェントを変更する必要はありません。

## 結果の表示 {#view-results}

コーディングエージェントの評価を表示するには、AI Guard の [{{< ui >}}Investigate{{< /ui >}}] タブで `@ai_guard.coding_agent:*` を指定して絞り込みます。すべての評価を保持するには、[AI Guard スパンの保持フィルターを作成][13]します。評価を表示できるユーザーを制限するには、[AI Guard スパンへのアクセスを制限][14]を参照してください。

## コーディングエージェントの AI Guard の無効化 {#disable}

AI Guard を無効にしてそのフックを削除するには、保護対象のコーディングエージェントの [クライアント ID](#enable-ai-guard-without-the-installer) を指定して、次のコマンドを実行します。Trajectory のオブザーバビリティは引き続き機能します。

```bash
trajectory plugins security disable --clients cc,codex,cursor --remove-hooks
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/datadog-labs/trajectory
[2]: /ja/security/code_security/software_composition_analysis/supply_chain_firewall/
[3]: https://github.com/datadog-labs/trajectory/blob/main/docs/SUPPORTED-CLIENTS.md
[4]: /ja/security/ai_guard/setup/#permissions
[5]: /ja/security/ai_guard/setup/#create-keys
[6]: https://github.com/datadog-labs/trajectory/blob/main/docs/MANAGED-ENDPOINTS.md
[8]: /ja/security/ai_guard/policies/#policy-settings
[9]: /ja/security/ai_guard/policies/#edit-or-create-a-policy
[10]: /ja/security/ai_guard/policies/#policy-scope-and-inheritance
[11]: /ja/security/ai_guard/policies/#tools-policies
[12]: /ja/security/ai_guard/policies/#sensitive-data-scanning
[13]: /ja/security/ai_guard/setup/#retention-filter
[14]: /ja/security/ai_guard/setup/#limit-access