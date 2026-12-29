Datadog は、コードおよびライブラリのスキャン結果を Datadog サービスやチームと関連付け、検出結果を適切な担当者に自動的にルーティングします。これにより、サービスレベルの可視性、担当者に基づくワークフロー、および迅速な修復が可能になります。静的コード解析、Software Composition Analysis、シークレットスキャン、および IaC(Infrastructure as Code) セキュリティの検出結果については、マッピングされたサービスから [ランタイムコンテキスト](/security/code_security/runtime_context/)も得られます。

検出結果がどのサービスに属しているかを判断するために、Datadog は複数のマッピングソースの結果を組み合わせます。各ソースは検出結果を 1 つ以上のサービスにマッピングでき、Datadog は単一のソースやサービスを選択するのではなく、すべての有効なマッピングを保持します:

- **Software Catalog のコードロケーション (推奨)**: サービス定義内の `codeLocations` フィールド。[Software Catalog を使用したマッピング](#mapping-using-the-software-catalog-recommended)を参照します。
- **サービスからのランタイムデータ**: [Dynamic Instrumentation autocomplete and search](/tracing/trace_collection/dynamic_instrumentation/symdb/) が有効な場合に Datadog トレーサーが報告する、サービスがコードを読み込むディレクトリ。Java、Python、および .NET サービスで利用可能です。
- **リポジトリ分析**: Datadog は、サービスにリンクされたリポジトリを分析し、各サービスのエントリポイントと依存関係を検出します。Datadog は、Dockerfile や YAML マニフェストなど、サービスを参照するデプロイファイルも読み取ります。
- **Error Tracking**: Error Tracking が過去 30 日間にサービスから収集したスタックトレース内のファイルパスです。スタックトレース内のファイルと同じディレクトリにあるファイルは、エラーを報告したサービスにマッピングされます。
- **ファイルパスまたはリポジトリ名からのサービス推論**: 他のソースでマッピングが返されない場合にのみ使用されます。[ファイルパスまたはリポジトリ名からのサービス推論](#service-inference-from-file-paths-or-repository-names)を参照します。

マッピングとは、検出結果のファイルがそのサービスに関連していることを意味します。これは、そのファイルがサービスのデプロイ済みバージョンの一部であることを確認するものではありません。マッピングはディレクトリレベルで適用されるため、同じディレクトリ内のファイルは同じサービスにマッピングされます。Datadog がフォークと識別したリポジトリについては、Datadog は Software Catalog のコードロケーションのみを使用します。

<div class="alert alert-danger">
Software Catalog でコードロケーションを含むサービス定義を使用することが、検出結果とサービスの対応付けを明示的に制御する唯一の方法です。コードロケーションはマッピングを追加しますが、他のソースによるマッピングを削除することはありません。他のソースはユーザーが構成することはできず、APM (Application Performance Monitoring) や Source Code Integration など、他の Datadog 製品からのデータに依存します。
</div>

### Software Catalog を使用したマッピング (推奨) {#mapping-using-the-software-catalog-recommended}

Software Catalog 内のサービスは、`codeLocations` フィールドを使用してコードベースのコンテンツを識別します。このフィールドは **Software Catalog [スキーマバージョン `v3`][101]** で使用でき、サービスで以下を指定できます:

* リポジトリ URL

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
```

* そのリポジトリ内の 1 つ以上のコードパス

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
```

リポジトリ内のすべてのファイルをサービスに関連付けたい場合は、次のようにグロブ `**` を使用できます:

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

このフィールドのスキーマについては、[Software Catalog エンティティモデル][102]で説明されています。

Datadog はすべての Software Catalog 定義を確認し、検出結果のファイルパスが一致するかどうかをチェックします。検出結果が `codeLocations` を通じてサービスにマッピングされるには、ファイルパスが含まれている必要があります。

ファイルパスが含まれていない検出結果もあります。そのような場合、Datadog はその検出結果に対して `codeLocations` を評価できないため、この方法は使用されません。

<div class="alert alert-danger">
Software Catalog スキーマ v2.x で定義されたサービスは、codeLocations をサポートしていません。既存の定義は、Software Catalog で v3 スキーマにアップグレードできます。移行完了後、変更が検出結果に適用されるまで最大 24 時間かかる場合があります。v3 にアップグレードできない場合、Datadog はこのセクションで説明されている他のソースを使用して検出結果をマッピングします。これらは精度の低いヒューリスティックに依存しているため、Code Security 製品や他の Datadog 機能の使用状況によって精度が異なる場合があります。
</div>

#### 例 (v3 スキーマ) {#example-v3-schema}

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

#### SAST (Static Application Security Testing) 検出結果 {#sast-finding}

`/src/billing/models/payment.py` にある `github.com/org/myrepo` で脆弱性が見つかった場合、Datadog は `billing-service` の `codeLocations` を使用して、`billing-service` を所有サービスとして追加します。サービスが `owner` を定義している場合 (上記参照)、Datadog はそのチームも検出結果にリンクします。この場合、検出結果は `billing-team` にリンクされます。

#### SCA (Software Composition Analysis) 検出結果{#sca-finding}

ライブラリが `github.com/org/myrepo` の `/go.mod` で宣言されている場合、Datadog はコードロケーションに基づいてそれを `billing-service` と照合しません。

一方、`github.com/org/billing-service` の `/go.mod` で宣言されている場合、Datadog は `“**”` のキャッチオールグロブにより、それを `billing-service` と照合します。その結果、Datadog は検出結果を `billing-team` にリンクします。

<div class="alert alert-info">
Datadog は、コードロケーションが検出結果のファイルパスと一致するすべてのサービスに、検出結果をマッピングします。
</div>

### ファイルパスまたはリポジトリ名からのサービス推論 {#service-inference-from-file-paths-or-repository-names}

他のマッピングソースがいずれもサービスを返さない場合、Datadog はリポジトリとファイルパス内の命名パターンを調査します。

Datadog は以下の点を確認します:

  - ファイルパスに、既知のサービスと一致する識別子が含まれている。
  - リポジトリ名がサービス名と一致する。

検出結果のファイルパスを使用する場合、Datadog は一致するサービスが見つかるか、すべてのパスセグメントを調べ終えるまで、各パスセグメントを末尾から順に検索します。

例えば、`github.com/org/checkout-service` の `/foo/bar/baz/main.go` で検出結果が発生した場合、Datadog は最後のパスセグメントである `main` を取得し、Software Catalog のサービスでその名前を使用しているものがあるかを確認します。一致するものがある場合、その検出結果はそのサービスに帰属します。一致しない場合は、`baz`、次に `bar` というように検索を続けます。

すべての候補を試した後、Datadog はリポジトリ名 `checkout-service` が Software Catalog のサービス名と一致するかどうかを確認します。一致するものが見つからない場合、Datadog は Software Catalog を使用して検出結果をリンクできません。

この仕組みにより、他のマッピングソースが適用されない場合でも、検出結果をサービスに帰属させることができます。

### Code Owners を通じた検出結果とチームのリンク {#link-findings-to-teams-through-code-owners}

Datadog が検出結果をサービスにリンクした場合、そのサービスを所有するチーム (定義されている場合) がその検出結果に自動的に関連付けられます。

Datadog が検出結果をサービス (および Datadog チーム) にリンクできたかどうかにかかわらず、Datadog は検出結果のリポジトリにある `CODEOWNERS` 情報を使用して、Datadog チームと GitHub チームを検出結果にリンクします。

<div class="alert alert-info">
チームへの帰属判定が正しく機能するように、Git プロバイダーのチームを <a href="https://docs.datadoghq.com/account_management/teams/">Datadog Teams</a> に正確にマッピングする必要があります。
</div>

