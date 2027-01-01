---
description: ルールセットの選択、ルールのカスタマイズ、重大度、パスを扱う Datadog Static Code Analysis (SAST) 設定のリファレンスドキュメント。
title: Static Code Analysis (SAST) の設定
---
デフォルトでは、Datadog Static Code Analysis (SAST) は、各プログラミング言語に対応する [Datadog のデフォルトルールセット][6] を使用してリポジトリをスキャンします。実行するルールセットやルール、重大度、パス、その他のパラメータをカスタマイズできます。これらの設定は、Datadog または `code-security.datadog.yaml` ファイルの Code Security 設定にある `sast` キーの下で構成します。

設定場所、優先順位、マージについては、[Code Security 設定リファレンス][26]を参照します。

## デフォルトルールセット {#default-rulesets}

デフォルトでは、Datadog はリポジトリで使用されているプログラミング言語 (`use-default-rulesets: true`) のデフォルトルールセットを有効にします。有効なルールセットを変更するには: 

- **ルールセットの追加**: `use-rulesets` の下に列挙します。
- **特定のルールセットの無効化**: `ignore-rulesets` の下に列挙します。
- **すべてのデフォルトルールセットの無効化**: `use-default-rulesets: false` を設定し、実行するルールセットを `use-rulesets` の下に列挙します。

デフォルトルールセットの全一覧については、[Static Code Analysis (SAST) ルール][6]を参照します。

## AI-native SAST の設定 {#configure-ai-native-sast}

AI-native SAST は、他の Static Code Analysis ルールと同じ `sast` 設定を使用し、Datadog-hosted スキャンでのみ利用できます。`sast` 設定は実行する AI-native SAST ルールセットを制御しますが、Datadog-hosted スキャンを有効にしたり、AI-native SAST へのアクセス権を付与したりするものではありません。

AI-native SAST が有効な場合、リポジトリで検出されたサポート対象の言語に対して、AI-native SAST のデフォルトルールセットが実行されます。AI-native SAST のルールセット名には、`<language>-ai_sast` の形式を使用します: 

| 言語 | ルールセット |
| --- | --- |
| C# | `csharp-ai_sast` |
| C++ | `cpp-ai_sast` |
| Dart | `dart-ai_sast` |
| Elixir | `elixir-ai_sast` |
| Go | `go-ai_sast` |
| Java | `java-ai_sast` |
| JavaScript | `javascript-ai_sast` |
| Kotlin | `kotlin-ai_sast` |
| PHP | `php-ai_sast` |
| Python | `python-ai_sast` |
| Ruby | `ruby-ai_sast` |
| Rust | `rust-ai_sast` |
| Swift | `swift-ai_sast` |
| TypeScript | `typescript-ai_sast` |

AI-native SAST のルール ID には、`datadog/<rule-name>` の形式を使用します (例: `datadog/typescript-promptinjection`)。`rule-configs` または `no-dd-sa` コメントで特定の AI-native SAST ルールを指定するには、`datadog/` プレフィックスを含む完全なルール ID を使用します。

`use-default-rulesets` 設定は、従来の SAST ルールセットと AI-native SAST ルールセットの両方に適用されます。`use-default-rulesets: false` を設定する場合は、実行する従来の SAST ルールセットと AI-native SAST ルールセットをすべて含めます。例えば、次の設定では Ruby のセキュリティルールセットと AI-native SAST ルールセットが実行されます: 

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: false
  use-rulesets:
    - ruby-security
    - ruby-ai_sast
{{< /code-block >}}

特定の AI-native SAST ルールセットを無効にし、他のデフォルトルールセットを維持するには、そのルールセットを `ignore-rulesets` に追加します: 

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: true
  ignore-rulesets:
    - ruby-ai_sast
{{< /code-block >}}

## 設定フォーマット {#configuration-format}

次の設定形式は、組織レベル、リポジトリレベル、リポジトリレベル (ファイル) のすべての設定場所に適用されます。

設定ファイルは `schema-version` キーで始め、その後に分析設定を含む `sast` キーを記述する必要があります。設定は以下のように構成されています。

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: true
  use-rulesets:
    - ruleset-name
  ignore-rulesets:
    # Always ignore these rulesets (even if it is a default ruleset or listed in `use-rulesets`)
    - ignored-ruleset-name
  ruleset-configs:
    ruleset-name:
      # Only apply this ruleset to the following paths/files
      only-paths:
        - "path/example"
        - "**/*.file"
      # Do not apply this ruleset in the following paths/files
      ignore-paths:
        - "path/example/directory"
        - "**/config.file"
      rule-configs:
        rule-name:
          # Only apply this rule to the following paths/files
          only-paths:
            - "path/example"
            - "**/*.file"
          # Do not apply this rule to the following paths/files
          ignore-paths:
            - "path/example/directory"
            - "**/config.file"
          arguments:
            # Set the rule's argument to value.
            argument-name: value
          severity: ERROR
          category: CODE_STYLE
        rule-name:
          arguments:
            # Set different argument values in different subtrees
            argument-name:
              # Set the rule's argument to value_1 by default (root path of the repo)
              /: value_1
              # Set the rule's argument to value_2 for specific paths
              path/example: value_2
  global-config:
    # Only analyze the following paths/files
    only-paths:
      - "path/example"
      - "**/*.file"
    # Do not analyze the following paths/files
    ignore-paths:
      - "path/example/directory"
      - "**/config.file"
    use-gitignore: true
    ignore-generated-files: true
    max-file-size-kb: 200
{{< /code-block >}}

`sast` キーは `schema-version: v1.0` で導入され、次のフィールドをサポートします。

| **プロパティ** | **型** | **説明** | **デフォルト** | **最小値 `schema-version`** |
| --- | --- | --- | --- | --- |
| `use-default-rulesets` | ブール値 | Datadog のデフォルトルールセットを有効にするかどうか。| `true` | `v1.0` |
| `use-rulesets` | 配列| 有効にするルールセット名のリスト。| なし| `v1.0` |
| `ignore-rulesets` | 配列| 無効にするルールセット名のリスト。`use-rulesets` および `use-default-rulesets` よりも優先されます。| なし| `v1.0` |
| `ruleset-configs` | オブジェクト| ルールセット名からその設定へのマップ。| なし| `v1.0` |
| `global-config` | オブジェクト| リポジトリのグローバル設定。| なし| `v1.0` |

## ルールセット設定{#ruleset-configuration}

`ruleset-configs`マップ内の各エントリは、特定のルールセットを設定します。設定を適用するためにルールセットを `use-rulesets` に列挙する必要はなく、`use-default-rulesets` によって有効になった場合も含め、ルールセットが有効なときは常に設定が使用されます。

| **プロパティ** | **型** | **説明** | **デフォルト** | **最小値`schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | 配列| ファイルパスまたはグロブパターン。これらのパターンに一致するファイルのみが、このルールセットの処理対象となります。| なし| `v1.0` |
| `ignore-paths` | 配列| このルールセットの分析から除外するファイルパスまたはグロブパターン。| なし| `v1.0` |
| `rule-configs` | オブジェクト| ルール名からその設定へのマップ。| なし| `v1.0` |

## ルール設定{#rule-configuration}

ルールセットの `rule-configs` マップ内の各エントリは、特定のルールを設定します: 

| **プロパティ** | **型** | **説明** | **デフォルト** | **最小値`schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | 配列| ファイルパスまたはグロブパターン。このルールは、これらのパターンに一致するファイルにのみ適用されます。| なし| `v1.0` |
| `ignore-paths` | 配列| 除外するファイルパスまたはグロブパターン。このルールは、これらのパターンに一致するファイルには適用されません。| なし| `v1.0` |
| `arguments` | オブジェクト| ルールのパラメータと値。値にはスカラー値を指定するか、パスごとに値を定義できます。| なし| `v1.0` |
| `severity` | 文字列またはオブジェクト| ルールの重大度。有効な値: `ERROR`、`WARNING`、`NOTICE`、`NONE`。単一の値を指定するか、パスごとに値を定義できます。| なし| `v1.0` |
| `category` | 文字列| ルールのカテゴリ。有効な値: `BEST_PRACTICES`、`CODE_STYLE`、`ERROR_PRONE`、`PERFORMANCE`、`SECURITY`。| なし| `v1.0` |

## 引数と重大度の設定{#argument-and-severity-configuration}

引数と重大度は、次の 2 つの形式のいずれかで定義できます。

1. **単一値:** リポジトリ全体に適用されます。

   {{< code-block lang="yaml" >}}
   arguments:
     argument-name: value
   severity: ERROR
   {{< /code-block >}}

2. **パスごとのマッピング:** サブツリーごとに異なる値を適用します。最も長く一致するパスプレフィックスが適用されます。`/` を包括的なデフォルトとして使用します。

   {{< code-block lang="yaml" >}}
   arguments:
     argument-name:
       /: value_default
       path/example: value_specific
   severity:
     /: WARNING
     path/example: ERROR
   {{< /code-block >}}

   | **キー** | **型** | **説明** | **デフォルト** |
   | --- | --- | --- | --- |
   | `/` | 任意| 特定のパスが一致しない場合のデフォルト値です。| なし|
   | `specific path` | 任意| 指定されたパスまたはグロブパターンに一致するファイルの値です。| なし|

`category`フィールドは、リポジトリ全体に対して単一の文字列値をとります。

## グローバル設定{#global-configuration}

`global-config`オブジェクトは、リポジトリ全体の設定を制御します。

| **プロパティ** | **型** | **説明** | **デフォルト** | **最小値`schema-version`** |
| --- | --- | --- | --- | --- |
| `only-paths` | 配列| ファイルパスまたはグロブパターン。一致するファイルのみが解析されます。| なし| `v1.0` |
| `ignore-paths` | 配列| 除外するファイルパスまたはグロブパターン。一致するファイルは解析されません。| なし| `v1.0` |
| `use-gitignore` | ブール値| `.gitignore`ファイルのエントリを`ignore-paths`に含めるかどうか。| `true` | `v1.0` |
| `ignore-generated-files` | ブール値| 一般的な生成ファイルのパターンを`ignore-paths`に含めるかどうか。| `true` | `v1.0` |
| `max-file-size-kb` | 数値| 解析するファイルの最大サイズ (kB 単位)。より大きなファイルは無視されます。| `200` | `v1.0` |

設定例: 

この例ではデフォルトのルールセットを無効にしているため、Python 向けの AI-native SAST(静的アプリケーションセキュリティテスト) を維持するために `python-ai_sast` を明示的に含めています: 

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: false
  use-rulesets:
    - python-best-practices
    - python-security
    - python-code-style
    - python-inclusive
    - python-django
    - python-ai_sast
    - custom-python-ruleset
  ruleset-configs:
    python-code-style:
      rule-configs:
        max-function-lines:
          # Do not apply the rule max-function-lines to the following files
          ignore-paths:
            - "src/main/util/process.py"
            - "src/main/util/datetime.py"
          arguments:
            # Set the max-function-lines rule's threshold to 150 lines
            max-lines: 150
          # Override this rule's severity
          severity: NOTICE
        max-class-lines:
          arguments:
            # Set different thresholds for the max-class-lines rule in different subtrees
            max-lines:
              # Set the rule's threshold to 200 lines by default (root path of the repo)
              /: 200
              # Set the rule's threshold to 100 lines in src/main/backend
              src/main/backend: 100
          # Override this rule's severity with different values in different subtrees
          severity:
            # Set the rule's severity to NOTICE by default
            /: NOTICE
            # Set the rule's severity to NONE in tests/
            tests: NONE
    python-django:
      # Only apply the python-django ruleset to the following paths
      only-paths:
        - "src/main/backend"
        - "src/main/django"
      # Do not apply the python-django ruleset in files matching the following pattern
      ignore-paths:
        - "src/main/backend/util/*.py"
  global-config:
    # Only analyze source files
    only-paths:
      - "src/main"
      - "src/tests"
      - "**/*.py"
    # Do not analyze third-party files
    ignore-paths:
      - "lib/third_party"
{{< /code-block >}}

## レガシー設定{#legacy-configuration}

Datadog Static Code Analysis (SAST) では、以前は別の設定ファイル (`static-analysis.datadog.yml`) とスキーマを使用していました。このスキーマは非推奨で、新しい更新は提供されませんが、`datadog-static-analyzer` リポジトリの[ドキュメント][25]に記載されています。

両方のファイルが存在する場合、`code-security.datadog.yaml`が`static-analysis.datadog.yml`よりも優先されます。

### 違反の無視 {#ignoring-violations}

#### リポジトリ単位での無視 {#ignore-for-a-repository}

`code-security.datadog.yaml`ファイルにルール設定を追加します。次の例では、すべてのディレクトリに対してルール`javascript-express/reduce-server-fingerprinting`を無視します。

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  ruleset-configs:
    javascript-express:
      rule-configs:
        reduce-server-fingerprinting:
          ignore-paths:
            - "**"
{{< /code-block >}}

#### ファイルまたはディレクトリでの違反の無視 {#ignore-for-a-file-or-directory}

`code-security.datadog.yaml`ファイルにルール設定を追加します。以下の例では、特定のファイルに対してルール`javascript-express/reduce-server-fingerprinting`を無視しています。パスによる無視の方法の詳細については、[設定のカスタマイズ](#customize-your-configuration)を参照してください。

{{< code-block lang="yaml" >}}
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  ruleset-configs:
    javascript-express:
      rule-configs:
        reduce-server-fingerprinting:
          ignore-paths:
            - "ad-server/src/app.js"
{{< /code-block >}}

#### 違反の特定の発生箇所を無視 {#ignore-for-a-specific-instance}

違反の特定のインスタンスを無視するには、該当するコード行の上にコメントとして`no-dd-sa`を記述します。`no-dd-sa` で抑制された違反は、完全に省略されるのではなく、[**suppressed**](抑制済み) として表示されるため、検索や監査ができます。

[[Repositories page](リポジトリページ)][1]では、抑制された違反は `is_suppressed: true` とともに表示されます。[[Vulnerabilities explorer](脆弱性エクスプローラー)][2]では、抑制された違反は `status: muted` および `workflow.mute.reason: muted_in_code` とともに表示されます。

例えば、以下の Python コードスニペットでは、`foo = 1` の行が Static Code Analysis のスキャンで抑制されます。

{{< code-block lang="python" >}}
#no-dd-sa
foo = 1
bar = 2
{{< /code-block >}}

`no-dd-sa`を使用して、すべてのルールを抑制するのではなく、特定のルールのみを抑制することもできます。その場合は、このテンプレートを使用して、`<rule-name>` の代わりに抑制するルール名を指定します: 

`no-dd-sa:<rule-name>`

例えば、以下の JavaScript コードスニペットでは、`my_foo = 1` の行は `javascript-code-style/assignment-name` ルールに対してのみ抑制されますが、他のすべてのルールでは引き続きその行が解析されます。

{{< code-block lang="javascript" >}}
// no-dd-sa:javascript-code-style/assignment-name
my_foo = 1
myBar = 2
{{< /code-block >}}

[1]: https://app.datadoghq.com/security/code-security/repositories
[2]: https://app.datadoghq.com/security/code-security/sca
[6]: /ja/security/code_security/static_analysis/static_analysis_rules
[25]: https://github.com/DataDog/datadog-static-analyzer/blob/main/doc/legacy_config.md
[26]: /ja/security/code_security/guides/configuration/