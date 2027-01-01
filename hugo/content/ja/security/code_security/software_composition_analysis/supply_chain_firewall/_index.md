---
description: Datadog の Supply Chain Firewall を使用して、悪意のあるオープンソースパッケージや最近公開されたオープンソースパッケージをインストール時にブロックします。
disable_toc: false
further_reading:
- link: https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/
  tag: ブログ
  text: 'Supply-Chain Firewall の紹介: 悪意のあるオープンソースパッケージから開発者を保護'
title: Supply Chain Firewall
---
{{< callout url=https://docs.google.com/forms/d/1Xqh5h1n3-jC7au2t30fdTq732dkTJqt_cb7C7T-AkPc/viewform?edit_requested=true
 btn_hidden="false" header="プレビューへの参加">}}
Supply Chain Firewall はプレビュー版です。SCFW CLI、エクスプローラー、および組織ポリシーを使用するには、プレビューアクセスが必要です。
{{< /callout >}}

Supply Chain Firewall (SCFW) は、悪意のあるオープンソースパッケージがリポジトリや CI/CD パイプラインに到達する前のインストール時点で、開発環境に侵入するのを防ぎます。

SCFW は、サポートされているパッケージマネージャーのコマンド (`npm`、`pip`、`poetry`) をラップします。SCFW は、インストールコマンド内の各パッケージを以下の順序で評価します。

1. 組織用に構成した[カスタム許可およびブロックポリシー](#organization-policies)。
1. 既知の悪意のある、または侵害されたオープンソースパッケージに関する Datadog Security Research の[脅威インテリジェンスフィード][1]。
1. GitHub セキュリティアドバイザリなどの脆弱性アドバイザリ。脆弱性アドバイザリは警告のみを生成します。

これらのチェックに基づき、SCFW はコマンドに対して次の 3 つの結果のいずれかを生成します。

- **許可**: 問題は見つからず、インストールは通常通り進行します。
- **警告**: 重要度の低い検出結果を報告し、続行するかどうかの確認を求めます。
- **ブロック**: 通常はパッケージが悪意のあるものとして知られていることを示す深刻な検出結果を報告し、理由と対処方法を示すメッセージを表示してインストールをブロックします。

## CLI のインストール{#install-the-cli}

パッケージがインストールされる前にパッケージマネージャーのコマンドを検査できるように、SCFW CLI をローカルにインストールします。

SCFW はランタイム依存関係のない単一の Go バイナリとして配布されており、macOS および一般的な Linux ディストリビューションで動作します。Windows はサポートされていません。

SCFW 4.0.0 以降は、Go または GitHub リリースを使用してインストールできます。

ローカルではなく CI でパッケージマネージャーのコマンドを検査するには、[Supply Chain Firewall GitHub Action][3] を参照します。

### Go でのインストール{#install-with-go}

Go 1.26 を使用しており、CLI を最も素早く動作させたい場合は、`go install` を使用します。

```bash
go install github.com/DataDog/supply-chain-firewall/v4/scfw@latest
```

これにより、`scfw` バイナリが `$(go env GOPATH)/bin` にインストールされます。そのディレクトリがまだ追加されていない場合は、`PATH` に追加します。

### GitHub リリースでのインストール{#install-with-a-github-release}

Go がインストールされていない場合、または特定のリリースを固定して検証したい場合は、GitHub リリースからインストールします。

[最新の GitHub リリース][2]から、お使いのオペレーティングシステムおよびアーキテクチャ用のバイナリをダウンロードします。これらのコマンドを実行する前に、`scfw_expected_checksum` の値を、リリースページでそのバイナリに対して公開されているチェックサムに置き換えます。

```bash
# Replace this placeholder with the checksum from the release page.
scfw_expected_checksum="<expected-sha256-checksum>"

# Detect the operating system used in the release artifact name.
case "$(uname -s)" in
    Darwin) scfw_os=darwin ;;
    Linux)  scfw_os=linux ;;
    *) echo "Unsupported operating system: $(uname -s)" >&2; exit 1 ;;
esac

# Detect the CPU architecture used in the release artifact name.
case "$(uname -m)" in
    x86_64)        scfw_arch=amd64 ;;
    arm64|aarch64) scfw_arch=arm64 ;;
    *) echo "Unsupported architecture: $(uname -m)" >&2; exit 1 ;;
esac

# Download the binary for the detected platform.
scfw_binary="scfw-${scfw_os}-${scfw_arch}"
curl -fLO "https://github.com/DataDog/supply-chain-firewall/releases/latest/download/${scfw_binary}"

# Calculate the downloaded binary's checksum and compare it against the published value.
scfw_actual_checksum=$(sha256sum "${scfw_binary}" | awk '{print $1}')
if [ "${scfw_actual_checksum}" != "${scfw_expected_checksum}" ]; then
    echo "Checksum verification failed" >&2
    exit 1
fi

# Install the verified binary in a directory on PATH.
chmod +x "${scfw_binary}"
sudo install "${scfw_binary}" /usr/local/bin/scfw
```

## 環境の設定{#configure-your-environment}

Datadog の認証情報を保存し、サポートされているパッケージマネージャーのコマンドが自動的に SCFW を経由するようにシェルエイリアスを設定して、SCFW を構成します。

```bash
scfw configure \
    --dd-api-key=<DD_API_KEY> \
    --dd-app-key=<DD_APP_KEY> \
    --dd-site=<DD_SITE> \
    --alias-npm \
    --alias-pip \
    --alias-poetry
```

構成コマンドは、いくつかの異なるステップを実行します。

- API キーとアプリケーションキーをシステムのキーチェーンに安全に保存します。

   <div class="alert alert-tip">Datadog の認証情報とサイトは、 <code>DD_API_KEY</code>,<code>DD_APP_KEY</code>、および <code>DD_SITE</code> の環境変数を使って、フラグとして渡す代わりに指定できます。環境変数は、システムキーチェーンに保存されている認証情報よりも優先されます。</div>

- SCFW のエイリアス設定をシェルの rc ファイル (`.bashrc`、`.bash_profile`、`.zshrc`、`.zprofile` のうち既に存在するファイル) に追加します。エイリアスを有効にするには、シェルを再起動するか、該当する rc ファイルを読み込みます。

   <div class="alert alert-tip">エイリアスオプションは累積されます。以前の実行で追加されたエイリアスは、対応する <code>--remove-alias-*</code> オプションを指定しない限り、そのまま残ります。このコマンドは、シェルの rc ファイル内の明確に区切られた SCFW 管理ブロックを管理し、それらのファイル内の他の箇所には一切触れません。</div>

- Datadog へのログ転送を有効にします。詳細については、[Supply Chain Firewall integration][4] を参照します。

構成コマンドは以下のオプションを受け付けます。

| オプション | 説明 |
| --- | --- |
| `--dd-api-key` | Datadog API キー。ポリシーの評価とレポートに使用します。|
| `--dd-app-key` | ポリシーの評価とレポートに使用する Datadog アプリケーションキー。|
| `--dd-site` | ポリシーの評価とレポートに使用する Datadog サイトパラメータ (デフォルト: `datadoghq.com`)。|
| `--alias-npm` | すべての npm コマンドを SCFW 経由で実行するためのシェルエイリアスを追加します。|
| `--remove-alias-npm` | SCFW によって管理されている npm シェルエイリアスを削除します。|
| `--alias-pip` | すべての pip/pip3 コマンドを SCFW 経由で実行するためのシェルエイリアスを追加します。|
| `--remove-alias-pip` | SCFW によって管理されている pip/pip3 シェルエイリアスを削除します。|
| `--alias-poetry` | すべての poetry コマンドを SCFW 経由で実行するためのシェルエイリアスを追加します。|
| `--remove-alias-poetry` | SCFW によって管理されている poetry シェルエイリアスを削除します。|
| `--scfw-home` | SCFW がローカルキャッシュとして使用できるディレクトリ。|
| `--remove` | SCFW で管理されているすべての構成を削除します。|

認証情報とエイリアスが正しく構成されているかを確認するには、以下を実行します。

```bash
scfw doctor
```

## 組織ポリシー {#organization-policies}

組織ポリシーは、SCFW をセキュリティ要件に適応させます。たとえば、ポリシーを使用してチームが信頼していないパッケージバージョンをブロックしたり、チームが精査したパッケージを許可したりできます。

各 Datadog 組織には 1 つの組織ポリシーがあり、SCFW API キーとアプリケーションキーと同じ組織で定義されます。組織ポリシーの編集は任意であり、通常は管理者が組織全体に対してポリシーを一度設定します。

組織ポリシーにより、Datadog が各パッケージに対して実行するチェックに追加のチェックが加わります。組織ポリシーと Datadog のチェックでパッケージに関する判断が異なる場合、組織ポリシーが優先されます。たとえば、Datadog のチェックでパッケージが悪意のあるものとして検出されても、組織ポリシーにはそのパッケージを許可するルールがある場合があります。その場合、SCFW はインストールを許可します。

パッケージが組織ポリシー内の許可ルールとブロックルールの両方に一致する場合、SCFW はインストールをブロックします。

組織ポリシーでは、次の2種類の設定を制御します。

- **動作**: 非対話型環境で警告レベルの検出結果を SCFW がどう処理するか、および最近公開されたパッケージを SCFW がどう扱うか。
- **ルール**: npm および PyPI パッケージについて SCFW がブロックまたは許可するパッケージバージョン。

### 組織ポリシーの編集{#edit-the-organization-policy}

組織ポリシーを編集して、特定のパッケージバージョンをブロックまたは許可したり、警告や最近公開されたパッケージに対する SCFW の処理方法を変更したりします。

組織ポリシーを編集するには、{{< ui >}}Vulnerability Management Write{{< /ui >}} 権限 `appsec_vm_write` が必要です。詳細については、[Datadog のロール権限][6]を参照します。

1. SCFW API キーとアプリケーションキーがある組織で、{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Supply Chain Firewall Settings{{< /ui >}} を開きます。
1. {{< ui >}}Policy Configuration{{< /ui >}} エディタで、ポリシー YAML を編集します。利用可能なフィールドの詳細については、[ポリシーのスキーマ](#policy-schema) セクションを参照します。

   編集内容を破棄してデフォルトのポリシーに戻すには、[{{< ui >}}Reset to Default{{< /ui >}}] をクリックします。

1. [{{< ui >}}Save Configuration{{< /ui >}}] をクリックします。

### ポリシーのスキーマ {#policy-schema}

組織のポリシーは、公開されている [SCFW ポリシーのスキーマ][5] に従います。

`behaviours` キーと `recent_packages_behaviour` キーは、イギリス英語の綴りを使用します。

| フィールド | 説明 |
| --- | --- |
| `schema-version` | 必須です。スキーマのバージョンです。`1`である必要があります。|
| `behaviours.non_interactive_block_on_warning` | (デフォルト: `true`) CI パイプラインなどの非対話型環境で、警告レベルの検出結果のみを含むコマンドを SCFW がブロックするかどうかを指定します。それらのコマンドを許可するには、`false` に設定します。非対話型環境では、この設定が `--allow-on-warning` および `--block-on-warning` オプション、ならびに `SCFW_ON_WARNING` 環境変数よりも優先されます。|
| `behaviours.recent_packages_behaviour` | (デフォルト: `block`) 公開から `recent_package_timeout` s 未満のパッケージに対して SCFW が行う処理です。`block`、`warn`、または `allow` を指定できます。|
| `behaviours.recent_package_timeout` | (デフォルト: `86400`) 公開後、SCFW がパッケージを新しいものとして扱う期間 (秒) です。デフォルトは 24 h です。|
| `policies.block` | SCFW がブロックするパッケージバージョンのルール一覧です。|
| `policies.allow` | SCFW が許可するパッケージバージョンのルール一覧です。|

`policies.block` または `policies.allow` の各ルールでは、以下のフィールドを使用できます: 

| フィールド | 説明 |
| --- | --- |
| `ecosystem` | 必須。パッケージエコシステム。`npm` または `pypi` を指定できます。|
| `package_name` | 必須。パッケージ名。|
| `package_version` | 必須。ルールが適用されるパッケージバージョンに一致するグロブで、すべてのバージョンに一致させる場合は `*` などを指定します。|

### ポリシーの例 {#example-policy}

ポリシーの例は、組織のポリシー内で動作とルールがどのように組み合わされるかを示しています。空のエディタからではなく、この例を出発点とし、プレースホルダーのパッケージ名を自分のパッケージ名に置き換えます。

このポリシーの例では、過去 48 h 以内に公開されたパッケージについて警告します。この例では、ある npm パッケージのすべてのバージョンをブロックし、ある PyPI パッケージの特定のバージョン範囲を許可しています: 

```yaml
schema-version: 1
behaviours:
  non_interactive_block_on_warning: true
  recent_packages_behaviour: warn
  # 48 hours, in seconds
  recent_package_timeout: 172800
policies:
  block:
    - ecosystem: npm
      package_name: <NPM_PACKAGE_NAME>
      package_version: "*"
  allow:
    - ecosystem: pypi
      package_name: <PYPI_PACKAGE_NAME>
      package_version: "2.31.*"
```

## インストール中のパッケージの検査 {#inspect-a-package-during-install}

SCFW をインストールして設定すると、`npm`、`pip`、および `poetry` コマンドは自動的に SCFW を経由します。

代わりに手動でコマンドを検査するには、先頭に `scfw run --` を付けます: 

```bash
scfw run -- npm install react
scfw run -- pip install -r requirements.txt
```

`scfw run` コマンドは以下のオプションをサポートしています: 

| オプション | 説明 |
| --- | --- |
| `--executable` | コマンドの実行に使用するパッケージマネージャーの実行ファイル (デフォルト: 環境に応じて決定)。|
| `--error-on-block` | ブロックされたコマンドをエラーとして扱い、ゼロ以外の終了コードを返します。スクリプト作成や CI に役立ちます。|
| `--allow-on-warning` | 警告レベルの検出結果のみを含むコマンドを非対話形式で許可します。|
| `--block-on-warning` | 警告レベルの検出結果のみを含むコマンドを非対話形式でブロックします。|

`SCFW_ON_WARNING` 環境変数 (`allow` または `block`) は `--allow-on-warning` または `--block-on-warning` と同じ効果を持ち、設定されている場合は優先されます。環境変数は、すべての呼び出しを変更することなく、CI環境全体で一貫したポリシーを強制するのに役立ちます。端末のない非対話型環境では、SCFW は確認を求められないため、`--allow-on-warning`、`--block-on-warning`、または `SCFW_ON_WARNING` が設定されていない限り、デフォルトで警告レベルの検出結果をブロックします。

Datadog に接続された SCFW CLI では、非対話型環境において、組織ポリシーの設定 `behaviours.non_interactive_block_on_warning` がこれらのオプションよりも優先されます。[ポリシーのスキーマ](#policy-schema) セクションを参照します。

## インストールの結果を調査する {#investigate-installation-outcomes}

SCFWは、チームが必要とするパッケージをブロックしたり、SCFWがブロックすると予想していたパッケージを許可したりする場合があります。SCFW Explorer には、どの Datadog チェックと組織ポリシーのルールが各結果を決定したかが表示されます。

SCFW Explorer には、Datadog の認証情報を設定した SCFW CLI が検査したすべてのインストールコマンドが含まれます。

1. [{{< ui >}}Code Security{{< /ui >}}] > [{{< ui >}}Supply Chain Firewall{{< /ui >}}] を開きます。

   各行には、結果、時刻、パッケージ名とバージョン、ホスト、およびリポジトリが表示されます。

1. (オプション) [{{< ui >}}Outcome{{< /ui >}}]、[{{< ui >}}Ecosystem{{< /ui >}}]、[{{< ui >}}Library name{{< /ui >}}]、または [{{< ui >}}Host name{{< /ui >}}] でインストールをフィルタリングします。
1. インストールをクリックして詳細を開きます。
1. [{{< ui >}}Triggered policies{{< /ui >}}] で、SCFW がパッケージに対して実行した各チェックの結果を確認します。結果は 2 つのソースから得られます: 
   - **Datadog チェック**: Datadog がそのパッケージにフラグを立てたかどうか、およびそのフラグの根拠となったアドバイザリを表示します。警告には独自の結果はありません。Datadogチェックがパッケージについて警告を発する場合、その結果はSCFWがインストールを許可したかブロックしたかを示します。
   - **組織ポリシー**: `policies.block: pypi/pygame@2.6.1` や `behaviours.non_interactive_block_on_warning: false` など、一致したルールまたは動作を表示します。

## 互換性{#compatibility}

SCFW は、以下のパッケージマネージャーのバージョンとサブコマンドをサポートしています: 

| パッケージマネージャー| サポートされているバージョン| 検査対象のサブコマンド|
|------------------|--------------------|-------------------------|
| npm | 7.0 以降 | `install`(エイリアスを含む) |
| pip | 22.2 以降 | `install` |
| poetry | 1.7 以降 | `add`、`install`、`sync`、`update` |

指定されたもの以外のサブコマンドは、常に検査なしで実行されます。

パッケージマネージャーのバージョンが最小サポートバージョンを下回っている場合、SCFWは検査対象のサブコマンドの実行を許可せず、検査なしで実行されることを防ぎます。このフェイルクローズの動作は、既知の悪意のあるインストールをブロックすることを目的としています。コマンドを通常どおり検査するには、サポートされているバージョンにアップグレードします。

## SCFWをアンインストールする{#uninstall-scfw}

SCFWをアンインストールすると、CLIおよびそれが管理する構成が環境から削除されます。

バイナリを削除する前に、`scfw configure --remove` を実行して SCFW が管理する構成を環境から削除します: 

```bash
scfw configure --remove
```

次に、`scfw` バイナリを、たとえば `/usr/local/bin` から、または `go install` を使用してインストールした場合は `$(go env GOPATH)/bin` から削除します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/malicious-software-packages-dataset
[2]: https://github.com/DataDog/supply-chain-firewall/releases/latest
[3]: /ja/security/code_security/dev_tool_int/scfw_github_action/
[4]: /ja/integrations/supply-chain-firewall/
[5]: https://raw.githubusercontent.com/DataDog/schema/main/code-security/scfw/v1.0/schema.json
[6]: /ja/account_management/rbac/permissions/