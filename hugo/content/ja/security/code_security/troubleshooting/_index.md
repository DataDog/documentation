---
aliases:
- /ja/code_analysis/troubleshooting/
disable_toc: false
title: トラブルシューティング
---
Datadog Code Security のセットアップや構成で問題が発生した場合は、このページでトラブルシューティングを開始します。それでも問題が解決しない場合は、[Datadog Support にお問い合わせください][1]。

## 静的コード解析 (SAST) {#static-code-analysis-sast}

Datadog の静的アナライザーに関する問題については、Datadog Support へのバグ報告に以下の情報を含めます。

- 使用している `code-security.datadog.yaml` (または従来の `static-analysis.datadog.yml`) ファイル
- ローカルまたは CI/CD パイプラインで実行する静的解析ツール(CLI など)の出力
- 生成された SARIF ファイル(利用可能な場合)
- リポジトリの URL(公開または非公開)
- 解析を実行したブランチ名
- Datadog Static Analyzer の実行に使用した正確なコマンドライン

### パフォーマンスの問題 {#performance-issues}

パフォーマンスの問題が発生している場合は、コマンドラインから静的解析ツールを実行する際に `--performance-statistics` フラグを有効にできます。

パフォーマンスの問題については、以下の情報を含めます: 

- 使用している `code-security.datadog.yaml` (または従来の `static-analysis.datadog.yml`) ファイル
- ローカルまたは CI/CD パイプラインで実行する静的解析ツール(CLI など)の出力
- リポジトリの URL(公開または非公開)

**注:** [Static Analysis and GitHub Actions][2] を使用している場合は、[`enable_performance_statistics`][3] パラメーターを true に設定します。

### ブロッキングの問題 {#blocking-issues}

パフォーマンスに関連しない問題が発生している場合、またはDatadog Static Analyzerが終了しない場合は、`--debug true --performance-statistics` フラグを付けてDatadog Static Analyzerを実行してください。

### アナライザー実行時の 403 エラー {#getting-a-403-error-when-running-the-analyzer}

アナライザーと `datadog-ci` を実行する際は、以下の変数が正しく指定されていることを確認します: `DD_APP_KEY`、`DD_API_KEY`、`DD_SITE`。

### SARIF アップロードに関する問題 {#issues-with-sarif-uploads}

<div class="alert alert-info">
  SARIF のインポートは、Snyk、CodeQL、Semgrep、Checkov、Gitleaks、Sysdig でテスト済みです。他の SARIF 準拠ツールで問題が発生した場合は、<a href="/help">Datadog Support</a> にお問い合わせください。
</div>

サードパーティの静的解析ツールから Datadog に結果をアップロードする際は、結果が相互運用可能な [Static Analysis Results Interchange Format (SARIF) Format][5] 形式であることを確認します。Node.js バージョン 14 以降が必要です。

SARIF レポートをアップロードするには、以下の手順に従います: 

1. [`DD_API_KEY` と `DD_APP_KEY` の変数が定義されていること][4]を確認します。
2. 必要に応じて、[`DD_SITE` 変数][24]を設定します(デフォルトは `datadoghq.com` です)。
3. `datadog-ci` ユーティリティをインストールします: 

   ```bash
   npm install -g @datadog/datadog-ci
   ```

4. サードパーティの静的解析ツールをコードに対して実行し、結果を SARIF 形式で出力します。
5. 結果を Datadog にアップロードします: 

   ```bash
   datadog-ci sarif upload $OUTPUT_LOCATION
   ```

Datadog でレポートが見つからない場合は、datadog-ci を実行する前に以下の環境変数を定義します: 
- `DD_GIT_REPOSITORY_URL`: リポジトリの URL
- `DD_GIT_BRANCH`: コミット先のブランチ
- `DD_GIT_COMMIT_SHA`: コミットSHA

### SARIF ファイルのサイズ超過 {#sarif-file-too-large}

サイズが大きすぎる SARIF ファイルをフィルタリングしています。SARIF ファイルが大きすぎるためにコードがスキャンされない場合は、
以下の方法を検討します: 

 - 特定のディレクトリのみをスキャンするように設定を更新します。
 - コードベースに必要なルールセットのみを実行するようにアナライザーを設定します。

Datadog アプリケーションから、または `code-security.datadog.yaml` ファイルを編集して設定を更新します。

### サードパーティの SARIF アップロードでは PR コメントと PR ゲートを利用不可 {#no-pr-comments-or-pr-gates-for-third-party-sarif-uploads}

[PR コメント][25]と [PR ゲート][26]は、Datadog の公式静的解析ツールによって生成された結果に対してのみサポートされています: 

- [`datadog-static-analyzer`](https://github.com/DataDog/datadog-static-analyzer)
- [`datadog-saist`](https://github.com/DataDog/datadog-saist)

サードパーティ製ツールから SARIF 結果をアップロードした場合、検出結果は Datadog UI に表示されますが、PR コメントや PR ゲートの評価はトリガーされません。

### `GLIBC_X.YY not found`エラーメッセージ {#glibc-xyy-not-found-error-message}

CI パイプラインで静的アナライザーを実行し、以下のようなエラーメッセージが表示された場合: 

```
version `GLIBC_X.YY' not found
```

以下のいずれかに該当します: 

- 古いバージョンの glibc を含む Linux ディストリビューションで CI パイプラインを実行している。この場合、Datadogでは最新バージョンへのアップグレードを推奨しています。アナライザーは、Ubuntu/Debian ベースのシステムの最新版では常に動作します。
- glibc に依存しない Linux ディストリビューション(Alpine Linux など)で CI パイプラインを実行している。その代わりに、
  最新バージョンの glibc をサポートするディストリビューション(Ubuntu の安定版など)で CI パイプラインを実行します。

### SAST エクスプローラーまたはリポジトリビューのサービスやチームが更新されない {#services-or-teams-in-the-sast-explorer-or-repositories-view-are-not-updating}

静的コード解析(SAST)におけるサービスとチームの結果は、リポジトリのデフォルトブランチにある `entity.datadog.yml` または `CODEOWNERS` ファイルに基づいています。
フィーチャーブランチでこれらのファイルに変更を加えた場合、その更新内容は当該ブランチの脆弱性には反映されません。

デフォルトブランチでいずれかのファイルを更新した後、変更がその後のスキャン結果に反映されるまで最大 6 時間かかる場合があります。

### Datadog UI に結果が表示されない {#results-are-not-being-surfaced-in-the-datadog-ui}

**GitHub 以外のリポジトリで Code Security を実行している場合**、最初のスキャンをデフォルトブランチで実行します。デフォルトブランチが `master`、`main`、`default`、`stable`、`source`、`prod`、または `develop` のいずれでもない場合は、リポジトリに対して SARIF アップロードを試行し、アプリ内の [{{< ui >}}Repository Settings{{< /ui >}}][4] でデフォルトブランチを手動で上書きします。その後、デフォルトブランチ以外のブランチからのアップロードが成功するようになります。

Datadog のアナライザーを使用している場合、[diff-aware スキャン][21]はデフォルトで有効になっています。CIパイプライン内でツールを実行している場合は、`datadog-ci`が解析対象リポジトリの**ルートで**実行されていることを確認してください。

### Diff-aware が機能しない {#diff-aware-is-not-working}

Static Analyzer で diff-aware が機能しない場合は、以下を確認します: 
 1. デフォルトブランチがリポジトリ固有のものであること。
 2. 同じ設定(同じルールセット、同じ引数、または only/ignore フラグなど)を使用した少なくとも 1 つのリビジョンが、リポジトリのデフォルトブランチにプッシュされていること。
 3. 現在のユーザーはリポジトリのメタデータを読み取れます。適切な権限がない場合は、次のコマンドを実行します: `git config --global --add safe.directory <repo-path>`。

また、`--debug` オプションを指定して datadog-static-analyzer を実行すると、詳細情報を取得できます。

**注**: Diff-aware はフィーチャーブランチでのみ機能します。詳細については、[Diff-awareの実装詳細][13]をご覧ください。

## Software Composition Analysis (SCA) {#software-composition-analysis-sca}

Datadog Software Composition Analysis (SCA) に関する問題については、Datadog Support へのバグ報告に以下の情報を含めます。

- ローカルまたは CI/CD パイプラインで実行する SCA ツール(CLI など)の出力
- 生成された SBOM ファイル(利用可能な場合)
- リポジトリの URL (パブリックまたはプライベート)
- 分析を実行したブランチの名前
- リポジトリ内の依存関係ファイルのリスト(`package-lock.json`、`requirements.txt`、`pom.xml` など)

### Java JAR ディレクトリのスキャン {#scan-java-jar-directories}

一部の Java プロジェクトは、完全な Maven や Gradle のマニフェストではなく、リポジトリにチェックインされたサードパーティの JAR ファイル(例: `lib/` ディレクトリ内)に依存しています。ビルドがこれらの JAR から直接依存関係を取得する場合、または依存関係マニフェストが不完全か、ビルドで実際に使用されるものと一致しない場合は、JAR ファイルを直接スキャンし、信頼できる情報源として扱うことができます。

Datadog SBOM generator には、各 JAR に埋め込まれた Maven メタデータを抽出し、検出された各アーティファクトを生成される SBOM 内の Maven コンポーネントとして報告するオプトインのパーサーが含まれています。ディスク上の JAR がビルドの依存関係を示す最も信頼できる記録である場合に、この方法を使用します。標準の Maven または Gradle マニフェストを使用するプロジェクトでは、代わりにサポート対象のマニフェストをスキャンします。これにより、JAR パーサーでは得られない推移的依存関係とソースファイルの照合が得られます。

#### 要件 {#requirements}

- `datadog-sbom-generator` バージョン `1.10.2` 以降。[GitHub のリリースページ][27]を参照します。
- 各 JAR には、`META-INF/maven/<groupId>/<artifactId>/pom.properties` に Maven メタデータが含まれている必要があります。このメタデータがない JAR は警告とともにスキップされ、スキャンは続行されます。

インストール済みのバージョンで JAR パーサーが利用できることを確認するには、以下を実行します: 

```shell
datadog-sbom-generator parsers list
```

出力に `jar` があることを確認します。

#### JAR パーサーの有効化 {#enable-the-jar-parser}

JAR パーサーはデフォルトのパーサーセットには含まれていません。`--enable-parsers jar` を使用して明示的に有効にします: 

```shell
datadog-sbom-generator scan --enable-parsers jar /path/to/lib
```

`/path/to/lib` を JAR ファイルが含まれるディレクトリに置き換えます。スキャナーはディレクトリを走査し、拡張子が `.jar` のすべてのファイルからメタデータを読み取ります。

<div class="alert alert-warning"><code>--enable-parsers</code> デフォルトのパーサーセットを置き換えます。JAR と標準マニフェストを同じ実行でスキャンするには、必要なパーサーをすべて列挙します。それ以外の場合は、個別にスキャンを実行します。</div>

JAR ファイルと Maven マニフェストを一緒にスキャンするには: 

```shell
datadog-sbom-generator scan --enable-parsers jar,maven /path/to/repository
```

#### SBOM の Datadog へのアップロード {#upload-the-sbom-to-datadog}

SBOM をファイルに保存し、`datadog-ci` を使用してアップロードします: 

```shell
datadog-sbom-generator scan \
    --enable-parsers jar \
    --output sbom.json \
    /path/to/lib

datadog-ci sbom upload sbom.json
```

アップロードを実行する前に、CI 環境で `DD_API_KEY`、`DD_APP_KEY`、`DD_SITE` を設定します。

#### JAR パーサーがコンポーネントを識別する方法 {#how-the-jar-parser-identifies-components}

Maven が JAR をパッケージ化する際、次の場所に `pom.properties` ファイルを埋め込みます: 

```text
META-INF/maven/<groupId>/<artifactId>/pom.properties
```

パーサーはそのファイルから `groupId`、`artifactId`、`version` を読み取り、検出されたエントリごとに 1 つの Maven コンポーネントを出力します。1 つの JAR に複数の `pom.properties` エントリが含まれる場合、パーサーはそれぞれについて 1 つのコンポーネントを出力します。

この方法で検出されたコンポーネントには、2 つの SBOM プロパティが付与されます: 

| プロパティ | 値 | 意味 |
|---|---|---|
| `datadog:opaque` | `true` | コンポーネントはソースマニフェストではなく、バイナリから検出されました。|
| `datadog:is-direct` | `true` | ディスク上に存在するすべての JAR は、直接の依存関係として扱われます。|

#### 制限事項 {#limitations}

JAR パーサーは意図的に対象範囲を限定しています。以下の制約を考慮して使用します: 

- 拡張子が `.jar` のファイルのみがスキャンされます。`.war` や `.ear` を含む他の ZIP ベースのアーカイブはスキャンされません。
- `META-INF/maven/.../pom.properties` のない JAR はスキップされます。埋め込まれた Maven メタデータのないコンポーネントは報告されません。
- 推移的依存関係は解決されません。検出された各 JAR は、直接の依存関係として報告されます。
- JAR パーサーを通じて検出されたコンポーネントでは、ソースファイルの照合は利用できません。

推移的依存関係の解決、ソースファイルの照合、またはより詳細な依存関係の情報が必要な場合は、代わりに標準の Maven または Gradle マニフェストをスキャンします。JAR パーサーは、ビルドにスキャン可能な信頼できるマニフェストがない場合に適したツールです。

### SBOM アップロードに関する問題 {#issues-with-sbom-uploads}
[Datadog SBOM generator][7] が推奨されますが、Datadog はあらゆる SBOM ファイルの取り込みをサポートしています。ファイルが Cyclone-DX 1.4 または Cyclone-DX 1.5 のいずれかの形式に準拠していることを確認してください。

SBOM ファイルの取り込みは、以下のサードパーティツールで検証されています: 
- [trivy][8]

SBOM ファイルを Datadog に取り込むには、以下の手順に従います: 

1. `datadog-ci` CLI をインストールします(Node.js のインストールが必要です)。
2. `DD_SITE`、`DD_API_KEY`、`DD_APP_KEY` の環境変数が設定されていることを確認します。
3. ツールを呼び出して、ファイルを Datadog にアップロードします。
ツールのインストールと呼び出しは、次の2つのコマンドを使用して実行できます。

```bash
# Install datadog-ci
npm install -g @datadog/datadog-ci

# Upload SBOM file
datadog-ci sbom upload /path/to/sbom-file.json
```

### SCA ライブラリのサービスまたはチームが更新されていない {#services-or-teams-in-sca-libraries-are-not-updating}

SCA におけるサービスとチームの結果は、リポジトリのデフォルトブランチにある `entity.datadog.yml` または `CODEOWNERS` ファイルに基づいています。
フィーチャーブランチでこれらのファイルに変更を加えた場合、その更新は、そのブランチの脆弱性データやライブラリデータには反映されません。

デフォルトブランチでいずれかのファイルを更新した後、変更がその後のスキャン結果に反映されるまで最大 6 時間かかる場合があります。

### Datadog UI に結果が表示されない {#results-are-not-being-surfaced-in-the-datadog-ui-1}

**GitHub 以外のリポジトリで Code Security を実行している場合**、最初のスキャンをデフォルトブランチで実行してください。デフォルトブランチが `master`、`main`、`default`、`stable`、`source`、`prod`、`develop` のいずれでもない場合は、リポジトリの SBOM アップロードを試行してから、アプリ内の [{{< ui >}}Repository Settings{{< /ui >}}][4] でデフォルトブランチを手動で上書きする必要があります。その後、デフォルトブランチ以外のブランチからのアップロードが成功するようになります。

### C# プロジェクトでパッケージが検出されない {#no-package-detected-for-c-projects}

Datadog SBOM generator ([`datadog-sbom-generator`][7])は、`packages.lock.json` ファイルから依存関係を抽出します。もし
このファイルがない場合は、プロジェクト定義を更新して生成できます。[プロジェクト定義を更新するための手順][9]に従って、`packages.lock.json` ファイルを生成します。

生成されたロックファイルは、[`datadog-sbom-generator`][7] によって依存関係の抽出と SBOM の生成に使用されます。

### Datadog ホスト型スキャンで結果が得られない {#no-results-from-datadog-hosted-scans}

Datadog ホスト型 SCA スキャンは、以下のリポジトリをサポートして**いません**: 

- [Git Large File Storage][18] を使用している(`git-lfs`)
- 無効または予約済みのファイルパスが含まれている(`/` や `\\` など)
- 親ディレクトリへの移動を含むファイルパス (`..`)
- 255 文字を超えるファイル名

これらの条件のいずれかがリポジトリに該当し、制約に対応するようリポジトリを更新できない場合は、[CI パイプラインで分析をセットアップ][32]して SCA を実行し、結果を Datadog にアップロードします。

### 見つからないライブラリ {#missing-libraries}

データの品質を確保するため、Datadog は SBOM 処理中に検証ルールを適用します。以下の基準のいずれかを満たすライブラリは除外されます。

- **バージョンなし**: ライブラリにバージョンが指定されていません。
- **非 ASCII 文字を含む名前**: ライブラリ名に ASCII 文字セット以外の文字が含まれています。
- **空の purl**: パッケージ URL (purl) フィールドが欠落しているか、空白です。
- **無効な purl**: パッケージ URL は存在しますが、有効な purl 形式ではありません。
- **サポートされていない言語**: ライブラリは、Datadog がサポートしていないプログラミング言語に関連付けられています。

### Software Composition Analysis で検出された脆弱性なし {#no-vulnerabilities-detected-by-software-composition-analysis}

脆弱性情報が [Catalog](カタログ)[16] {{< ui >}}Security{{< /ui >}} ビューまたは [Vulnerabilities explorer](脆弱性エクスプローラー)[12] に表示されるには、一連のステップが正常に実行される必要があります。この問題を調査する際は、各ステップを確認することが重要です。

#### ランタイム検出が有効かどうかの確認 {#confirming-runtime-detection-is-enabled}

サービスで Runtime Software Composition Analysis (SCA) を有効にしている場合は、メトリクス `datadog.appsec.risk_management.sca.host_instance` を使用して実行中かどうかを確認できます。

1. Datadog の {{< ui >}}Metrics Catalog{{< /ui >}} ページに移動します。
2. メトリクス `datadog.appsec.risk_management.sca.host_instance` を検索します。メトリクスが存在しない場合、Runtime Software Composition Analysis (SCA) を実行しているサービスはありません。メトリクスが存在する場合、サービスはメトリクスタグ `host` と `service` で報告されます。
3. メトリクスを選択し、{{< ui >}}Tags{{< /ui >}} セクションで `service` を検索して、どのサービスが AAP を実行しているかを確認します。

`datadog.appsec.risk_management.sca.host_instance` が表示されない場合は、[アプリ内手順][3]を確認し、初期設定のすべての手順が完了しているかを確認します。

ランタイムアプリケーションセキュリティデータは、APM トレースとともに送信されます。[APM のトラブルシューティング][22]を参照して [APM 設定を確認][23]し、[接続エラー][6]がないか確認します。

#### トレーサーのバージョン更新の確認 {#confirm-tracer-versions-are-updated}

Application Security 製品のセットアップドキュメントを参照して、適切なバージョンの SDK を使用しているか確認します。ライブラリ情報を含むテレメトリデータの送信を開始するには、これらの最小バージョンが必要です。

#### テレメトリデータの送信の確認 {#ensure-the-communication-of-telemetry-data}

`DD_INSTRUMENTATION_TELEMETRY_ENABLED` 環境変数 (Node.js の場合は `DD_TRACE_TELEMETRY_ENABLED`) が `true` に設定されているか、使用する言語に対応するシステムプロパティが有効になっているかを確認します。Java の例: `-Ddd.instrumentation.telemetry.enabled=true`。

### Bits Code による修正の失敗または不完全な修正の生成 {#bits-code-remediation-fails-or-produces-incomplete-fixes}

Bits Code が SCA の検出結果を修正する際にライブラリのアップグレードを適用するには、インターネットアクセスが必要です。Bits Code が修正の生成に失敗したり、不完全なパッチを生成したりする場合は、インターネットアクセスポリシーで、Bits Code が使用する言語に必要なパッケージレジストリ (JavaScript の場合は `registry.npmjs.org`、Python の場合は `pypi.org` など) へのアクセスが許可されているか確認します。詳細については、[インターネットアクセスの構成][30]を参照します。

## Runtime Code Analysis (IAST) {#runtime-code-analysis-iast}

### IAST の有効化の確認 {#confirm-iast-is-enabled}
`DD_IAST_ENABLED` 環境変数が `true` に設定されているか、使用する言語に対応するシステムプロパティが有効になっているかを確認します。

サービスで Runtime Code Analysis (IAST) を有効にしている場合は、メトリクス `datadog.appsec.risk_management.iast.host_instance` を使用して実行中かどうかを確認できます。

1. Datadog の {{< ui >}}Metrics Catalog{{< /ui >}} ページに移動します。
2. メトリクス `datadog.appsec.risk_management.iast.host_instance` を検索します。メトリクスが存在しない場合、Runtime Code Analysis (IAST) を実行しているサービスはありません。メトリクスが存在する場合、サービスはメトリクスタグ `host` と `service` で報告されます。
3. メトリクスを選択し、{{< ui >}}Tags{{< /ui >}} セクションで `service` を検索して、どのサービスが AAP を実行しているかを確認します。

`datadog.appsec.risk_management.iast.host_instance` が表示されない場合は、[アプリ内手順][20]を確認し、初期設定のすべての手順が完了しているかを確認します。

ランタイムアプリケーションセキュリティデータは、APM トレースとともに送信されます。[APM のトラブルシューティング][22]を参照して [APM 設定を確認][23]し、[接続エラー][6]がないか確認します。

### Python および Flask のインスツルメンテーションに関する問題 {#issues-with-python-and-flask-instrumentation}
Flask アプリケーションを実行している場合は、モジュールのトップレベルで、かつ `app.run()` を呼び出す前に `ddtrace_iast_flask_patch()` 関数を呼び出しているか確認します。詳細については、[Flask インテグレーションのドキュメント][19]を参照します。

## シークレットスキャン{#secret-scanning}

### シークレットを削除した後も Git 履歴の検出結果がオープン状態のままになる {#a-git-history-finding-is-still-open-after-i-removed-the-secret}

最初の Git 履歴スキャン後、スキャンは最新のコミットのみを分析し、履歴のみの検出結果をクローズしません。Git 履歴を書き換えても、これらの検出結果はクローズされません。漏えいした認証情報をプロバイダー側でローテーションまたは取り消し、その後[検出結果をミュート][31]します。

## Code Security のコミッターの計算方法 {#how-committers-are-calculated-for-code-security}
**コミッター**とは、Git コミットメタデータの `author_email` フィールドで識別される、アクティブな Git コントリビューターのことです。

コミッターは、Code Security が有効になっているすべてのリポジトリ全体で、**暦月に 3 回以上コミット**した場合に、課金対象としてカウントされます。例えば、あるリポジトリで 2 回、別のリポジトリで 1 回コミットした場合、合計 3 回のコミットとしてカウントされます。コミットは、コミット日ではなく、プッシュされた月でカウントされます。

各 Code Security 製品 (SAST、SCA、Secret Scanning、IaC Security) は、その製品が有効になっているリポジトリ内のコミットのみを使用して、コミッターを個別にカウントします。例えば、ある開発者が SAST と SCA が有効なリポジトリで 2 回、SAST のみが有効なリポジトリで 1 回コミットしたとします。その開発者は SAST のコミッターとしてカウントされますが、SCA のコミッターとしてはカウントされません。

同じ `author_email` を持つ複数のコミットは、1 人のコミッターとしてカウントされます。デフォルトでは、異なるメールアドレスを持つコミットは個別にカウントされます。[メールアドレス間でのコミッターの重複排除](#deduplicating-committers-across-email-addresses)の要件を満たす GitHub リポジトリの場合、同じ GitHub ユーザーに属する複数のメールアドレスは 1 人のコミッターとしてカウントされます。

### メールアドレスによるコミッターのカウント方法 {#how-email-addresses-are-counted-as-committers}
コミッターは、Git コミットメタデータの正規化された `author_email` 値に基づいて識別されます。

作成者のメールアドレスが `@users.noreply.github.com` で終わるコミットは、GitHub システムアカウント `noreply@github.com` または `actions@github.com` によって確定された場合、カウントされません。例えば、メールアドレスを非公開にしている開発者が GitHub の Web UI で行ったコミットはカウントされません。

`@users.noreply.github.com` を使用する他のコミットもカウントされます。これらのアドレスは、GitHub で公開メールアドレスを非表示にすることを選択した開発者によって一般的に使用されます。

作成者のメールアドレスが `@users.noreply.gitlab.com` のような GitHub 以外の Git プロバイダーの noreply アドレスであるコミットはカウントされません。

環境内でのコミッターのカウント方法に関する詳細については、[Datadog サポート][1]までお問い合わせください。

### メールアドレス間でのコミッターの重複排除{#deduplicating-committers-across-email-addresses}
場合によっては、1 人の開発者のコミットが複数の Git 作成者メールアドレスに分散することがあります。例えば、開発者がリポジトリごとに `git config user.email` を使用して異なるメールアドレスを設定している場合があります。それらのメールアドレスのうち 2 つ以上が 3 コミットの課金しきい値に達した場合、それぞれが個別のコミッターとしてカウントされます。

GitHub でホストされているリポジトリの場合、Datadog は各 Git 作成者のメールアドレスを対応する GitHub ユーザーにマッピングできるため、開発者が異なるメールアドレスでプッシュした場合でも 1 人としてカウントされます。これには、対象のリポジトリに `Contents: Read` 権限を持つ Datadog [GitHub App][28] がインストールされている必要があります。

このマッピングは GitHub リポジトリでのみ利用可能です。GitLab、Azure DevOps、または Bitbucket でホストされているリポジトリは重複排除されません。

GitHub リポジトリのコミッター数が予想より多い場合は、`Contents: Read` 権限を持つ Datadog GitHub App がそれらのリポジトリにインストールされていることを確認してください。インストール状況は [GitHub インテグレーションタイル][29] から確認できます。

### Code Security を有効にする前のコミッター数の見積もり{#estimating-committers-before-enabling-code-security}

コミッター単位の課金に備え、Code Security を有効にする前にコミッター数を見積もります。見積もりコマンドは、過去 30 日間にすべてのブランチおよびリポジトリで 3 回以上のコミットがある Git 作成者のメールアドレスをカウントします。

このコマンドは、[メールアドレスがコミッターとしてカウントされる仕組み](#how-email-addresses-are-counted-as-committers)で説明されているメールアドレスの除外条件を適用します。コマンドのコメントに記載されているように、一部の除外条件は GitHub にのみ適用されます。見積もりはローカルクローンから取得されるため、このコマンドは GitHub、GitLab、Azure DevOps、Bitbucket を含むあらゆる Git プロバイダーで機能します。

このコマンドには、macOS や Linux のデフォルトシェルなど、Bash 互換のシェルが必要です。Windows では、Windows Subsystem for Linux、または Git for Windows に含まれる Git Bash を使用します。このコマンドは、PowerShell やコマンドプロンプトでは実行できません。

1. スキャンする予定の各リポジトリを同じ親ディレクトリにクローンします。クローンにかかる時間とディスク使用量を減らすには、`git clone --bare --filter=tree:0 <REPOSITORY_URL>` を使用します。フィルタリングされたベアクローンは、ファイルの内容を含めずにコミット履歴をダウンロードします。
2. 既存のクローンを使用する場合は、コマンドがすべてのブランチの最近のコミットを読み取れるように、それらを更新します。
   - 標準的なクローンの場合は、`git fetch --all` を実行します。
   - ベアクローンの場合は、`git fetch origin '+refs/heads/*:refs/heads/*'` を実行します。`git fetch --all`を実行しても、ベアクローン内のブランチは更新されません。
3. 親ディレクトリから、次のコマンドを実行します。

    ```bash
    SINCE=$(( $(date +%s) - 30*86400 ))
    for repo in */; do
      git -C "$repo" log --all --format='%ct%x09%ae%x09%ce'
    done | awk -F'\t' -v since="$SINCE" '
      $1 < since { next }
      { a = tolower($2); c = tolower($3) }
      # GitHub only: skip web UI commits by developers who hide their email
      a ~ /@users\.noreply\.github\.com$/ && (c == "noreply@github.com" || c == "actions@github.com") { next }
      # Other Git providers: skip noreply addresses, such as @users.noreply.gitlab.com
      a ~ /@users\.noreply\./ && a !~ /@users\.noreply\.github\.com$/ { next }
      { print a }' | sort | uniq -c | awk '$1 >= 3' | wc -l
    ```

    The command prints the estimated number of committers.

コマンドの結果は推定値です。課金とは以下の点で異なります。

- このコマンドは、過去 30 日間の移動期間とコミット日を使用します。課金では暦月を使用し、各コミットをプッシュされた月にカウントします。
- このコマンドは、各メールアドレスを個別にカウントします。Datadog GitHub App がインストールされている GitHub リポジトリの場合、課金では同じ開発者に属する複数のメールアドレスを 1 つとしてカウントするため、請求対象の人数が推定値より少なくなることがあります。
- このコマンドは、ディレクトリ内のすべてのリポジトリにわたってコミットをカウントします。課金では、各 Code Security 製品のコミッターを個別にカウントします。1 つの製品のコミッター数を見積もるには、その製品を有効にする予定のリポジトリだけを含むディレクトリでコマンドを実行します。

Code Security を有効にすると、[推定使用量メトリクス][33]で各製品の当月コミッター数を追跡できます。

## Code Security 機能を無効にする{#disabling-code-security-capabilities}
### 静的リポジトリスキャンを無効にする{#disabling-static-repository-scanning}
静的コード解析 (SAST) または静的ソフトウェア構成解析のスキャンを無効にするには: 
- Datadog ホスト型スキャンでリポジトリをスキャンしている場合は、Code Security [{{< ui >}}Setup{{< /ui >}}][17] に移動し、{{< ui >}}Enable scanning for your repositories{{< /ui >}} をクリックして、接続済みのすべてのリポジトリまたは各リポジトリのスキャン用に有効にしたトグルを無効にします。
- CI パイプラインでソースコードリポジトリをスキャンしている場合は、CI パイプラインから該当するジョブを削除します。

### サービスでのランタイム SCA の無効化{#disabling-runtime-sca-on-your-services}

SCA は、次の 2 つの方法のいずれかで、実行中のサービスに対して有効にできます。
- Datadog UI から。
- 環境変数 `DD_APPSEC_SCA_ENABLED` を使用して手動で行う。

SCA を無効にするには、有効にしたときと *同じ方法*を使用する必要があります。

{{< tabs >}}
{{% tab "UI で有効化した場合" %}}
<div class="alert alert-danger">
SCA を <code>DD_APPSEC_SCA_ENABLED</code> 環境変数を使用して有効にした場合、UI から無効にすることはできません。
</div>

UI から SCA を無効にするには、次のいずれかの方法を使用します。

* [Code Security Setup page][1] に移動し、{{< ui >}}Activate runtime detection of library vulnerabilities{{< /ui >}} を選択します。この表では、以前に有効化されたサービスを無効にできます。

または

* [Services][2] に移動し、{{< ui >}}Software Composition Analysis (SCA){{< /ui >}} を選択します。{{< ui >}}Coverage{{< /ui >}} の下で、サービスの SCA アイコンにカーソルを合わせ、{{< ui >}}Deactivate{{< /ui >}} をクリックします。
* サービスのソフトウェア構成解析 (SCA) を一括で無効にするには、リストのヘッダーにあるチェックボックスをクリックし、{{< ui >}}Bulk Actions{{< /ui >}} の下で {{< ui >}}Deactivate Software Composition Analysis (SCA) on x services{{< /ui >}} を選択します。

[1]: https://app.datadoghq.com/security/configuration/code-security/setup
[2]: https://app.datadoghq.com/security/code-security/inventory/services
{{% /tab %}}
{{% tab "環境変数を使用して有効化した場合" %}}
<div class="alert alert-danger">
UI から SCA を有効にした場合、 <code>DD_APPSEC_SCA_ENABLED</code> 環境変数を削除しても無効にすることはできません。
</div>

* アプリケーション構成から `DD_APPSEC_SCA_ENABLED=true` 環境変数を削除し、サービスを再起動します。これは PHP アプリケーションには適用されません。

{{% /tab %}}

{{< /tabs >}}

### ランタイムコード解析 (IAST) の無効化{#disabling-runtime-code-analysis-iast}

IAST を無効にするには、アプリケーション構成から `DD_IAST_ENABLED=true` 環境変数を削除するか、`DD_IAST_ENABLED=false` のように `false` に設定し、サービスを再起動します。

[1]: /ja/help/
[2]: /ja/security/code_security/static_analysis/github_actions
[3]: /ja/security/code_security/static_analysis/github_actions#inputs
[4]: https://app.datadoghq.com/source-code/repositories
[5]: https://www.oasis-open.org/committees/tc_home.php?wg_abbrev=sarif
[6]: /ja/tracing/troubleshooting/connection_errors/
[7]: https://github.com/DataDog/datadog-sbom-generator
[8]: https://github.com/aquasecurity/trivy
[9]: https://learn.microsoft.com/en-us/nuget/consume-packages/package-references-in-project-files#enabling-the-lock-file
[12]: https://app.datadoghq.com/security/appsec/vm/library
[13]: https://github.com/DataDog/datadog-static-analyzer/blob/main/doc/diff-aware.md
[17]: https://app.datadoghq.com/security/configuration/code-security/setup
[16]: https://app.datadoghq.com/services?&lens=Security
[18]: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage
[19]: /ja/tracing/trace_collection/dd_libraries/python/
[20]: /ja/security/configuration/code-security/setup?steps=iast
[21]: /ja/security/code_security/static_analysis/setup/#diff-aware-scanning
[22]: /ja/tracing/troubleshooting/
[23]: /ja/tracing/troubleshooting/#confirm-apm-setup-and-agent-status
[24]: /ja/getting_started/site/
[25]: /ja/security/code_security/dev_tool_int/pull_request_comments/
[26]: /ja/pr_gates/
[27]: https://github.com/DataDog/datadog-sbom-generator/releases
[28]: /ja/integrations/github/
[29]: https://app.datadoghq.com/integrations/github/
[30]: /ja/bits_ai/bits_code/setup/#configure-internet-access
[31]: /ja/security/code_security/secret_scanning/#mute-findings
[32]: /ja/security/code_security/software_composition_analysis/setup_static/?tab=github#scan-in-ci-pipelines
[33]: /ja/account_management/billing/usage_metrics/