---
description: Datadog Code Security 構成のリファレンス。スキーマ、構成場所、優先順位を含みます。
disable_toc: false
further_reading:
- link: /security/code_security/static_analysis/configuration/
  tag: ドキュメント
  text: Static Code Analysis (SAST) 構成
- link: /security/code_security/software_composition_analysis/configuration/
  tag: ドキュメント
  text: Software Composition Analysis (SCA) 構成
- link: /security/code_security/iac_security/configuration/
  tag: ドキュメント
  text: Infrastructure as Code (IaC) Security 構成
- link: /security/code_security/secret_scanning/configuration/
  tag: ドキュメント
  text: Secret Scanning 構成
title: Code Security 構成リファレンス
---
Datadog Code Security は、Datadog 内、リポジトリのルートにあるファイル内、またはその両方の場所で構成できます。

## 構成スキーマ {#configuration-schema}

構成ファイルは `schema-version` キーで始まり、その後に構成する各製品のトップレベルキーが続く必要があります。構成する製品と一致するスキーマバージョンを使用してください。

| スキーマバージョン | サポートされている製品 | このバージョンで追加済み |
|---|---|---|
| `v1.0` | SAST | SAST 構成 |
| `v1.1` | SAST、SCA | SCA パスの除外 |
| `v1.2` | SAST、SCA、IaC Security | IaC Security 構成 |
| `v1.3` | SAST、SCA、IaC Security | パスの適用範囲指定と重大度の上書きを含む IaC のルールごとの構成、およびプラットフォームフィルター |
| `v1.4` | SAST、SCA、IaC Security | IaC ルールのルールごとの `arguments` |
| `v1.5` | SAST、SCA、IaC Security、Secret Scanning | Secret Scanning ファイル構成|
| `v1.6` | SAST、SCA、IaC Security、Secret Scanning | Secret Scanning の実験的な AST ベースのフィルタリング |
| `v1.7` | SAST、SCA、IaC Security、Secret Scanning | SCA エコシステムおよびパッケージの除外 |

`schema-version:{{< version key="code_security_schema_version" >}}` for all new configurations. Each field also has its own minimum `schema-version` を使用します。構成するフィールドで必要な最も高いバージョンを使用します。各フィールドの最小バージョンは、次の製品構成ページに記載されています。[SAST][1]、[SCA][2]、[IaC Security][3]、[Secret Scanning][4]。

次の例は、トップレベルの構造を示しています。

```yaml
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  # Static Code Analysis (SAST) configuration
sca:
  # Software Composition Analysis (SCA) configuration
iac:
  # Infrastructure as Code (IaC) Security configuration
secrets:
  # Secret Scanning configuration
```

`sast`、`sca`、`iac`、および `secrets` のセクションはオプションです。組織レベル、リポジトリレベル、リポジトリファイルなど、どの構成場所にも 1 つ以上のセクションを含めることができます。`sast` セクションは、Datadog ホスト型スキャンの AI ネイティブ SAST ルールセットも制御します。`secrets` セクションは、シークレットのスキャン対象となるファイルを制御します。ルール自体は Datadog で設定されます。各セクションの完全なスキーマについては、[Static Code Analysis (SAST) 構成][1]、[Software Composition Analysis (SCA) 構成][2]、[IaC Security 構成][3]、および [Secret Scanning 構成][4]を参照してください。SAST ページには、AI ネイティブ SAST ルールセット名も一覧表示されています。

## 構成の定義場所 {#where-to-define-configurations}

構成には 3 つのレベルがあります。

* 組織レベルの構成 (Datadog)
* リポジトリレベルの構成 (Datadog)
* リポジトリレベルの構成 (リポジトリファイル)

これら 3 つの場所すべてで同じ YAML スキーマが使用され、順番にマージされます ([構成のマージ方法](#how-configurations-merge)を参照してください)。

### 組織レベルの構成 {#org-level-configuration}

{{< img src="/security/code_security/org-level-configuration.png" alt="Datadog Code Security の組織レベル構成エディター。" style="width:100%;" >}}

組織レベルの構成は、組織内のすべてのリポジトリに適用されます。組織レベルの構成を使用して、組織全体のルールを定義し、無視するグローバルなパスやファイルを指定します。

### リポジトリレベルの構成 {#repository-level-configuration}

{{< img src="/security/code_security/repo-level-configuration.png" alt="Datadog Code Security のリポジトリレベル構成エディター。" style="width:100%;" >}}

リポジトリレベルの構成は、選択したリポジトリにのみ適用され、組織レベルの構成よりも優先されます。これらは組織の構成とマージされ、リポジトリ設定が組織のデフォルト設定を上書きします。リポジトリレベルの構成を使用して、リポジトリ固有のオーバーライドを定義したり、そのリポジトリにのみ適用されるルールを追加したりします。

### リポジトリレベルの構成 (ファイル) {#repository-level-configuration-file}

`code-security.datadog.yaml` ファイルは、リポジトリのルートに構成を保存します。これは、Datadog で定義された組織レベルおよびリポジトリレベルの構成よりも優先されます。

## 構成のマージ方法 {#how-configurations-merge}

構成は、優先順位が低い順から高い順に、次の順序でマージされます。

1. **組織レベル**
1. **リポジトリレベル**
1. **リポジトリレベルのファイル** (`code-security.datadog.yaml`)

構成の各フィールドについて、マージの動作はフィールドタイプによって異なります。

| フィールドタイプ | マージの動作 | フィールドの例 |
|---|---|---|
| リスト | 重複を除外して連結 | `use-rulesets`、`ignore-rulesets`、`ignore-rules`、`ignore-paths`、`only-paths`、`ignore-platforms`、`only-platforms` |
| スカラー値 (文字列、数値、ブール値) | 優先順位が最も高い構成の値を使用 | `use-default-rulesets`、`use-gitignore`、`max-file-size-kb`、`category` |
| マップ | 再帰的にマージ | `ruleset-configs`、`rule-configs`、`arguments` |

フィールドの全リストについては、[Static Code Analysis (SAST) 構成][1]、[Software Composition Analysis (SCA) 構成][2]、および [Infrastructure as Code (IaC) 構成][3]を参照してください。

次の例は、構成がどのようにマージされるかを示しています。

#### 組織レベル {#org-level}

```yaml
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: false
  use-rulesets:
    - A
  ruleset-configs:
    A:
      rule-configs:
        foo:
          ignore-paths:
            - "path/to/ignore"
          arguments:
            maxCount: 10
sca:
  ignore-paths:
    - "vendor/"
iac:
  ignore-rules:
    - A
  global-config:
    ignore-paths:
      - "examples/"
```

#### リポジトリレベル {#repo-level}

```yaml
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-rulesets:
    - B
  ignore-rulesets:
    - C
  ruleset-configs:
    A:
      rule-configs:
        foo:
          arguments:
            maxCount: 22
        bar:
          only-paths:
            - "src"
sca:
  ignore-paths:
    - "third_party/"
iac:
  ignore-rules:
    - B
  global-config:
    ignore-paths:
      - "generated/"
```

#### マージ結果 {#merged-result}

```yaml
schema-version: {{< version key="code_security_schema_version" >}}
sast:
  use-default-rulesets: false
  use-rulesets:
    - A
    - B
  ignore-rulesets:
    - C
  ruleset-configs:
    A:
      rule-configs:
        foo:
          ignore-paths:
            - "path/to/ignore"
          arguments:
            maxCount: 22
        bar:
          only-paths:
            - "src"
sca:
  ignore-paths:
    - "vendor/"
    - "third_party/"
iac:
  ignore-rules:
    - A
    - B
  global-config:
    ignore-paths:
      - "examples/"
      - "generated/"
```

この例は、上の表に示されている各マージルールを示しています。

- **リストの連結**: `use-rulesets` は `[A, B]` にマージされ、SCA `ignore-paths` は `["vendor/", "third_party/"]` にマージされ、IaC `ignore-rules` は `[A, B]` にマージされます。
- **スカラーは優先順位が最も高い値を使用**: `maxCount: 22` (リポジトリレベル) が `maxCount: 10` (組織レベル) を上書きします。
- **マップの再帰的なマージ**: `foo`ルール設定は、組織レベルの `ignore-paths` を保持しつつ、リポジトリレベルの `maxCount: 22` を適用します。`bar` のような新しいエントリは、リポジトリレベルから追加されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/code_security/static_analysis/configuration/
[2]: /ja/security/code_security/software_composition_analysis/configuration/
[3]: /ja/security/code_security/iac_security/configuration/
[4]: /ja/security/code_security/secret_scanning/configuration/