---
aliases:
- /ja/tests/guides/validate_optimizations/
description: Early Flake Detection、Auto Test Retries、Flaky Test Management を含む Test
  Optimization の機能が、リポジトリで正しく動作していることを確認します。
further_reading:
- link: /tests/guides/setup_new_flaky_pr_gate
  tag: ドキュメント
  text: 新しい Flaky Test PR Gate を設定する
- link: /tests/flaky_tests/early_flake_detection
  tag: ドキュメント
  text: Early Flake Detection について学ぶ
- link: /tests/flaky_tests/auto_test_retries
  tag: ドキュメント
  text: Auto Test Retries について学ぶ
- link: /tests/flaky_management
  tag: ドキュメント
  text: Flaky Test Management について学ぶ
title: 最適化を検証する
---
このページでは、[Test Optimization][12] が提供する最適化が、**単一のリポジトリ**で意図したとおりに機能しているかを確認する方法を説明します。ローカル検証を使用してライブラリの互換性とサポートされている機能を確認するか、Test Optimization を設定した後に Datadog でワークフロー全体を検証します。

<div class="alert alert-warning">これらの検証はフィーチャーブランチで実行します。オプション 2 の一時的なテストや専用のサービス設定を、デフォルトブランチやメインブランチにマージしないでください。</div>

## 前提条件 {#prerequisites}

これらの最適化には、[サポートされているネイティブライブラリ][12]が必要です。JUnit XML のアップロードはサポートされていません。

## オプション 1: ddtest を使用したローカル検証 {#option-1-validate-locally-with-ddtest}

{{< callout url="#" btn_hidden="true" header="プレビューに参加しましょう！" >}}
  ddtest を使用したローカル検証はプレビュー版です。
{{< /callout >}}

[ddtest][15] を使用して、Test Optimization をローカルで確認します。インストルメンテーションの有無によるテスト結果を比較します。その後、一時的なテストを使用して、Early Flake Detection、Auto Test Retries、Test Management を含むサポートされている機能を確認します。検証にはローカルのインテークを使用し、Datadog アカウント、API キー、Datadog Agent は必要ありません。検証結果を Datadog に送信したり、Datadog の設定を変更したりすることはありません。

Datadog は、[ローカルコーディングエージェントの使用](#use-a-local-coding-agent-recommended)セクションで説明されているように、オンボーディングとローカル検証にローカルコーディングエージェントを使用することを推奨しています。エージェントは ddtest の指示に従い、インストルメンテーションの設定、検証の実行、障害の解消、結果の説明を行います。コマンドを自分で実行するには、[ddtest を自分で実行する](#run-ddtest-yourself)セクションを参照します。

ローカル検証は、以下の言語とフレームワークをサポートしています。

| 言語 | テストフレームワーク |
| --- | --- |
| JavaScript および TypeScript | Jest、Vitest、Mocha、Playwright、Cypress、Cucumber、WebdriverIO |
| Python | pytest |
| Ruby | RSpec、Minitest |
| Java (Maven または Gradle) | JUnit 4、JUnit 5、TestNG、Spock、Cucumber JVM、Karate、ScalaTest、MUnit |

ランタイム要件、フレームワーク固有のセットアップ、機能の制限については、[ddtest のドキュメント][15] を参照します。

### ローカルコーディングエージェントの使用 (推奨) {#use-a-local-coding-agent-recommended}

ファイルを確認してコマンドを実行できるコーディングエージェントで、リポジトリのローカル Git チェックアウトを開きます。以下のプロンプトを入力します。

```text
Install the latest ddtest release from https://github.com/DataDog/ddtest/releases/latest, then use it to onboard this repository to Test Optimization.
```

提案された変更を確認し、エージェントから要求された環境の詳細を提供します。エージェントがローカル検証を実行し、HTML レポートへのリンクや、失敗または未検証のチェックを含む結果を報告します。

### ddtest を自分で実行する {#run-ddtest-yourself}

#### ddtest をインストールする {#install-ddtest}

ローカル検証には [ddtest v1.16.0][18] 以降が必要です。ddtest が既にインストールされている場合は、`ddtest --version` でバージョンを確認し、インストーラーを再実行してアップグレードします。

macOS または Linux に最新リリースをインストールします。

```bash
curl -fsSL https://github.com/DataDog/ddtest/releases/latest/download/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
```

Windows では、PowerShell でインストーラーを実行します。

```powershell
irm https://github.com/DataDog/ddtest/releases/latest/download/install.ps1 | iex
```

インストーラーは、リリースのチェックサムと照合してダウンロードを検証します。バージョンの選択とカスタムインストールディレクトリについては、[ddtest のインストール][17] を参照します。

#### ステップ 1: テストのセットアップを確認する {#step-1-inspect-the-test-setup}

リポジトリのローカル Git チェックアウトから開始します。プロジェクトのテスト依存関係をインストールし、テストに必要なブラウザ、データベース、その他のサービスを準備します。次に、以下を実行します。

```bash
ddtest onboard
```

このコマンドは、言語、テストフレームワーク、CI プロバイダーを検出し、次のセットアップまたは検証アクションを返します。

サポートされている JavaScript のセットアップでは、`--apply` を使用してセットアップに加える具体的な変更をプレビューします。例：

```bash
ddtest onboard --framework jest --apply
```

変更内容を確認した後、`--yes` を追加して変更を適用し、ローカル検証を実行します:

```bash
ddtest onboard --framework jest --apply --yes
```

検証が成功した場合は、[結果を確認する](#step-3-review-the-results)に進みます。

自動編集に対応していないセットアップの場合は、`ddtest onboard` が返すセットアップ手順に従います。詳細な手動セットアップ手順を表示するには、`ddtest onboard --instructions` を実行します。

リポジトリに複数のフレームワークや CI プロバイダーが含まれている場合は、1 つを明示的に選択します。例：

```bash
ddtest onboard --framework jest --ci-provider github
```

その後の検証コマンドには、同じ選択を使用します。確認したい各フレームワークおよび CI プロバイダーに対して、個別に検証を実行します。

#### ステップ 2: ローカル検証を実行する {#step-2-run-local-validation}

Datadog SDK をインストールしたりテストを実行したりせずに、検出されたすべての CI テスト構成を確認するには、以下を実行します:

```bash
ddtest testdrive --all --check-only
```

構成チェックだけでは、機能の動作は検証されません。完全なローカル検証を実行します:

```bash
ddtest testdrive --all
```

コマンドと変更のプレビューを確認してから、実行を承認します。非対話型ターミナルでは、プレビューを確認した後に `--yes` を追加します。

特定のテストコマンドを検証するには、`--all` の代わりに `--command` を使用します。例：

```bash
ddtest testdrive --framework jest --command "npm test"
```

1 つのコマンドのチェックが成功しても、他の CI 構成が検証されるわけではありません。ddtest が報告した不足している依存関係、サポートされていない構成、その他の障害を解消してから、検証を再実行します。

#### ステップ 3: 結果を確認する {#step-3-review-the-results}

コマンド出力にリンクされている HTML レポート (通常は `.testoptimization/report.html`) を開きます。対応する`.testoptimization/testdrive.json`には、機械可読な結果が含まれています。ベースラインの比較、機能のチェック、未検証の構成を確認します。機能のサポート状況はフレームワークや Datadog SDK によって異なります。サポートされていない機能はレポートに記載されています。

レポートは確認用に保管し、ソースファイル、依存関係、またはランタイムを変更した後に、完全な検証を再実行します。ローカルレポートをコミットに含めないようにするには、`.testoptimization/` を `.gitignore` に追加します。

ローカル検証では、ライブラリの動作と CI 構成をチェックします。Datadog の処理、PR Gates、および [防止](#step-2-prevention)、[緩和](#step-3-mitigation)、[修復](#step-4-remediation)のワークフロー全体を検証する場合、またはサポートされていない言語やフレームワークを検証する場合は、[オプション 2](#option-2-validate-the-full-workflow)を使用します。

## オプション 2: ワークフロー全体を検証する {#option-2-validate-the-full-workflow}

この検証ワークフローは、Datadog における Test Optimization のワークフロー全体をチェックします。これらの検証 ([防止](#step-2-prevention)、[緩和](#step-3-mitigation)、[修復](#step-4-remediation)) は、同じブランチとテストを使用するため、順番に実行します。

### ステップ 1: 検証をセットアップする {#step-1-set-up-validation}

このガイドでは、ローカルで変更を加え、CI で実行されるようにコミットする手順を説明します。リポジトリ内の他の開発者への検証ワークフローの影響を最小限に抑えるため、専用のテストサービスとブランチを使用します。

1. テストコマンドを実行する前に `DD_SERVICE` を設定するように CI テストジョブを構成します。

   ```bash
   export DD_SERVICE=validate-test-optimization
   ```

2. 検証ブランチを作成します。

   ```bash
   git checkout -b validate-test-optimization
   ```

3. `DD_SERVICE` を設定する CI 構成の変更をコミットし、検証ブランチをプッシュしてテスト実行をトリガーします。

   ```bash
   git add -A
   git commit -m "Configure Test Optimization validation service"
   git push -u origin validate-test-optimization
   ```

   Datadog は、テストがその名前で報告されると、`validate-test-optimization` サービスを検出します。

4. CIが完了したら、[CI/CD Repositories settings][3]に移動し、検証対象のリポジトリを選択します。

   {{< img src="pr_gates/setup/ci_cd_repositories_settings.png" alt="検証対象のリポジトリに絞り込んだ [CI/CD Repositories settings]" style="width:100%" >}}

5. スライドアウトパネルの右上隅にある{{< ui >}}Test Service{{< /ui >}}をクリックします。

   {{< img src="pr_gates/setup/repository_settings_test_services.png" alt="右上隅に [Test Service] ボタンがあるリポジトリ設定" style="width:100%" >}}

6. {{< ui >}}Test service overrides{{< /ui >}}で、`validate-test-optimization`サービスを選択します。

   {{< img src="pr_gates/setup/test_service_overrides.png" alt="リポジトリで検出されたテストサービスを表示するテストサービスオーバーライド" style="width:100%" >}}

7. 以下のサービスオーバーライドを設定します。
   - [Early Flake Detection][1]を有効にします。
   - [Auto Test Retries][4]を有効にします。
   - [Test Impact Analysis][13]を無効にします（検証テストがスキップされないようにするため）。
8. リポジトリ設定に戻ります。[Flaky Test Policies][6]は、個々のテストサービスではなく、リポジトリ内のすべてのテストサービスに適用されます。検証ポリシーの影響を制限するには、`validate-test-optimization`ブランチに対してのみ設定してください。{{< ui >}}Flaky Test Policies{{< /ui >}}の下にある{{< ui >}}Quarantine{{< /ui >}}タイルで、{{< ui >}}Configure{{< /ui >}}をクリックします。

   {{< img src="pr_gates/setup/flaky_test_policies_quarantine.png" alt="[Quarantine] の不安定なテストポリシーの [Configure] ボタンを表示しているリポジトリ設定" style="width:100%" >}}

9. 2 番目の自動ルールを有効にします: **Active flaky test が `validate-test-optimization` ブランチで不安定になった場合、Quarantined に移動します**。

   {{< img src="pr_gates/setup/quarantine_branch_policy.png" alt="validate-test-optimizationブランチ上のアクティブな不安定テスト用に構成されたQuarantineポリシー" style="width:100%" >}}

10. {{< ui >}}Save{{< /ui >}}をクリックします。
11. [New Flaky Test PR Gate][11]を作成し、検証対象のリポジトリにスコープを設定します。

   {{< img src="pr_gates/setup/pr_gate_scope.png" alt="新しい不安定なテスト用PRゲートのスコープ" style="width:100%" >}}

### ステップ 2: 防止 {#step-2-prevention}

[Early Flake Detection][1]は、新しい不安定なテストを検出します。[New Flaky Test PR Gates][2]は、それらがデフォルトブランチに到達するのをブロックします。

1. 最初の試行で失敗し、再試行で成功するテストを追加します(必要に応じて、以下のコードを使用します)。Datadogで識別できるように、テスト名には`flaky`と`validation`の両方を含める必要があります。

   {{< tabs >}}
   {{% tab "JavaScript" %}}

   ```javascript
   const fs = require('node:fs');
   const os = require('node:os');
   const path = require('node:path');

   test('flaky validation test', () => {
       const marker = path.join(os.tmpdir(), 'dd-validation-flaky');
       if (!fs.existsSync(marker)) {
           fs.writeFileSync(marker, '1');
           throw new Error('first attempt fails so Datadog can retry it');
       }
   });
   ```

   {{% /tab %}}
   {{% tab "Python" %}}

   ```python
   from pathlib import Path
   from tempfile import gettempdir


   def test_flaky_validation_test():
       marker = Path(gettempdir()) / "dd-validation-flaky"
       if not marker.exists():
           marker.write_text("1")
           raise AssertionError("first attempt fails so Datadog can retry it")
   ```

   {{% /tab %}}
   {{% tab "Java" %}}

   ```java
   import static org.junit.jupiter.api.Assertions.fail;

   import java.io.IOException;
   import java.nio.file.Files;
   import java.nio.file.Path;
   import java.nio.file.Paths;
   import org.junit.jupiter.api.Test;

   class ValidationFlakyTest {
       @Test
       void flakyValidationTest() throws IOException {
           Path marker = Paths.get(
               System.getProperty("java.io.tmpdir"),
               "dd-validation-flaky"
           );
           if (Files.notExists(marker)) {
               Files.write(marker, new byte[] { '1' });
               fail("first attempt fails so Datadog can retry it");
           }
       }
   }
   ```

   {{% /tab %}}
   {{% tab "Ruby" %}}

   ```ruby
   require 'tmpdir'

   RSpec.describe 'validation flaky tests' do
     it 'flaky validation test' do
       marker = File.join(Dir.tmpdir, 'dd-validation-flaky')
       unless File.exist?(marker)
         File.write(marker, '1')
         raise 'first attempt fails so Datadog can retry it'
       end
     end
   end
   ```

   {{% /tab %}}
   {{% tab ".NET" %}}

   ```csharp
   using System.IO;
   using Xunit;

   public class ValidationFlakyTests
   {
       [Fact]
       public void FlakyValidationTest()
       {
           var marker = Path.Combine(Path.GetTempPath(), "dd-validation-flaky");
           if (!File.Exists(marker))
           {
               File.WriteAllText(marker, "1");
               throw new System.Exception("first attempt fails so Datadog can retry it");
           }
       }
   }
   ```

   {{% /tab %}}
   {{% tab "Go" %}}

   ```go
   package validation

   import (
       "errors"
       "os"
       "path/filepath"
       "testing"
   )

   func TestFlakyValidationTest(t *testing.T) {
       marker := filepath.Join(os.TempDir(), "dd-validation-flaky")
       if _, err := os.Stat(marker); errors.Is(err, os.ErrNotExist) {
           if writeErr := os.WriteFile(marker, []byte("1"), 0600); writeErr != nil {
               t.Fatal(writeErr)
           }
           t.Fatal("first attempt fails so Datadog can retry it")
       }
   }
   ```

   {{% /tab %}}
   {{% tab "Swift" %}}

   ```swift
   import XCTest

   final class ValidationFlakyTests: XCTestCase {
       func testFlakyValidationTest() throws {
           let marker = FileManager.default.temporaryDirectory
               .appendingPathComponent("dd-validation-flaky")
           if !FileManager.default.fileExists(atPath: marker.path) {
               try "1".write(to: marker, atomically: true, encoding: .utf8)
               XCTFail("first attempt fails so Datadog can retry it")
           }
       }
   }
   ```

   {{% /tab %}}
   {{< /tabs >}}

2. テストをコミットしてプッシュし、検証ブランチからプルリクエストを開きます: 

   ```bash
   git add -A
   git commit -m "Validate Test Optimization prevention"
   git push origin validate-test-optimization
   ```

3. CIが実行されるのを待ちます。Early Flake Detectionが新しいテストを再試行し、New Flaky Test PR Gateがその結果を評価します。プルリクエストの GitHub チェックで、New Flaky Test PR Gate が失敗することを確認します: 

   {{< img src="pr_gates/setup/failed_pr_gate.png" alt="新しい不安定なテストが検出されたため失敗しているGitHubプルリクエストのチェック" style="width:100%" >}}

4. 失敗した GitHub チェックをクリックし、そのテストが新しい不安定なテストのリストに含まれていることを確認します: 

   {{< img src="pr_gates/setup/pr_gate_detail.png" alt="Datadog PRゲートの詳細ビュー" style="width:100%" >}}

5. [Test Runs][7] で、以下のフィルターを使用する [こちらのクエリ][7] を使い、Early Flake Detection がテストを再試行して新しい不安定なテストとして検出したことを確認します: 

   - `@test.name:*flaky*validation*`
   - `@git.branch:validate-test-optimization`
   - `@test.retry_reason:early_flake_detection`
   - `@test.test_management.is_new_flaky:true`

### ステップ 3: 緩和策 {#step-3-mitigation}

緩和策は、[Auto Test Retries][4]、[Flaky Test Management][5]、および[Flaky Test Policies][6]を通じて実現されます。これらの機能は、不安定なテストを再試行し、既知の不安定な失敗を隔離することで、CIをブロックしないようにします。

1. [Prevention](#step-2-prevention) のために追加した同じテストで、マーカーのファイル名を `dd-validation-flaky` から `dd-validation-flaky-mitigation` に変更します。テスト関数やテストケースの名前は変更しないでください。新しいマーカーにより、最初の試行で再び意図的に失敗します。テスト名を変更しないことで、Datadogは実行結果を[Prevention](#step-2-prevention)中に検出された不安定なテストと関連付けることができます。Datadog の追加設定は不要で、この実行中のテストは Auto Test Retries と Flaky Test Management が処理します。使用する言語に合わせてテストを更新します: 

   {{< tabs >}}
   {{% tab "JavaScript" %}}

   ```javascript
   const fs = require('node:fs');
   const os = require('node:os');
   const path = require('node:path');

   test('flaky validation test', () => {
       // Changed from dd-validation-flaky.
       const marker = path.join(os.tmpdir(), 'dd-validation-flaky-mitigation');
       if (!fs.existsSync(marker)) {
           fs.writeFileSync(marker, '1');
           throw new Error('first attempt fails so Datadog can retry it');
       }
   });
   ```

   {{% /tab %}}
   {{% tab "Python" %}}

   ```python
   from pathlib import Path
   from tempfile import gettempdir


   def test_flaky_validation_test():
       # Changed from dd-validation-flaky.
       marker = Path(gettempdir()) / "dd-validation-flaky-mitigation"
       if not marker.exists():
           marker.write_text("1")
           raise AssertionError("first attempt fails so Datadog can retry it")
   ```

   {{% /tab %}}
   {{% tab "Java" %}}

   ```java
   import static org.junit.jupiter.api.Assertions.fail;

   import java.io.IOException;
   import java.nio.file.Files;
   import java.nio.file.Path;
   import java.nio.file.Paths;
   import org.junit.jupiter.api.Test;

   class ValidationFlakyTest {
       @Test
       void flakyValidationTest() throws IOException {
           // Changed from dd-validation-flaky.
           Path marker = Paths.get(
               System.getProperty("java.io.tmpdir"),
               "dd-validation-flaky-mitigation"
           );
           if (Files.notExists(marker)) {
               Files.write(marker, new byte[] { '1' });
               fail("first attempt fails so Datadog can retry it");
           }
       }
   }
   ```

   {{% /tab %}}
   {{% tab "Ruby" %}}

   ```ruby
   require 'tmpdir'

   RSpec.describe 'validation flaky tests' do
     it 'flaky validation test' do
       # Changed from dd-validation-flaky.
       marker = File.join(Dir.tmpdir, 'dd-validation-flaky-mitigation')
       unless File.exist?(marker)
         File.write(marker, '1')
         raise 'first attempt fails so Datadog can retry it'
       end
     end
   end
   ```

   {{% /tab %}}
   {{% tab ".NET" %}}

   ```csharp
   using System.IO;
   using Xunit;

   public class ValidationFlakyTests
   {
       [Fact]
       public void FlakyValidationTest()
       {
           // Changed from dd-validation-flaky.
           var marker = Path.Combine(Path.GetTempPath(), "dd-validation-flaky-mitigation");
           if (!File.Exists(marker))
           {
               File.WriteAllText(marker, "1");
               throw new System.Exception("first attempt fails so Datadog can retry it");
           }
       }
   }
   ```

   {{% /tab %}}
   {{% tab "Go" %}}

   ```go
   package validation

   import (
       "errors"
       "os"
       "path/filepath"
       "testing"
   )

   func TestFlakyValidationTest(t *testing.T) {
       // Changed from dd-validation-flaky.
       marker := filepath.Join(os.TempDir(), "dd-validation-flaky-mitigation")
       if _, err := os.Stat(marker); errors.Is(err, os.ErrNotExist) {
           if writeErr := os.WriteFile(marker, []byte("1"), 0600); writeErr != nil {
               t.Fatal(writeErr)
           }
           t.Fatal("first attempt fails so Datadog can retry it")
       }
   }
   ```

   {{% /tab %}}
   {{% tab "Swift" %}}

   ```swift
   import XCTest

   final class ValidationFlakyTests: XCTestCase {
       func testFlakyValidationTest() throws {
           // Changed from dd-validation-flaky.
           let marker = FileManager.default.temporaryDirectory
               .appendingPathComponent("dd-validation-flaky-mitigation")
           if !FileManager.default.fileExists(atPath: marker.path) {
               try "1".write(to: marker, atomically: true, encoding: .utf8)
               XCTFail("first attempt fails so Datadog can retry it")
           }
       }
   }
   ```

   {{% /tab %}}
   {{< /tabs >}}

2. 同じブランチで変更をコミットしてプッシュします: 

   ```bash
   git add -A
   git commit -m "Validate Test Optimization mitigation"
   git push origin validate-test-optimization
   ```

3. CI の実行を待ち、以下の結果を確認します: 

   - [Test Runs][8]において、Auto Test Retriesが初回失敗後にテストを再実行し、再試行でテストが成功します。以下のフィルターを使用して [こちらのクエリ][8] を実行します: 
     - `@test.name:*flaky*validation*`
     - `@git.branch:validate-test-optimization`
     - `@test.retry_reason:auto_test_retry`
   - [Flaky Test Management][9]において、テストが{{< ui >}}QUARANTINED{{< /ui >}}として表示されます。その失敗は、テストジョブをブロックしなくなります。以下のフィルターを使用して [こちらのクエリ][9] を実行します: 
     - `@test.name:*flaky*validation*`
     - `first_flaked_branch:validate-test-optimization`
     - `flaky_test_state:quarantined`

### ステップ 4: 修復 {#step-4-remediation}

Test Optimization は、Attempt to Fix と [Bits AI-powered flaky test fixes][16] を通じて、不安定なテストの修復を支援します。このセクションでは、[Prevention](#step-2-prevention) と [Mitigation](#step-3-mitigation) で使用したのと同じテストを修正し、Attempt to Fix ワークフローを検証します。

1. [Flaky Test Management][9] で、隔離された検証テストを開きます。
2. {{< ui >}}Actions{{< /ui >}} をクリックし、{{< ui >}}Link commit to fix{{< /ui >}} を選択して、生成されたキー(`DD_` で始まります)をコピーします。

   {{< img src="pr_gates/setup/attempt_to_fix_modal.png" alt="Attempt to Fixモーダル" style="width:50%" >}}

3. 不安定なテストを、使用する言語で成功するバージョンに置き換えます: 

   {{< tabs >}}
   {{% tab "JavaScript" %}}

   ```javascript
   test('flaky validation test', () => {
       expect(true).toBe(true);
   });
   ```

   {{% /tab %}}
   {{% tab "Python" %}}

   ```python
   def test_flaky_validation_test():
       assert True
   ```

   {{% /tab %}}
   {{% tab "Java" %}}

   ```java
   @Test
   void flakyValidationTest() {
       // intentionally empty - the test passes
   }
   ```

   {{% /tab %}}
   {{% tab "Ruby" %}}

   ```ruby
   it 'flaky validation test' do
     expect(true).to be(true)
   end
   ```

   {{% /tab %}}
   {{% tab ".NET" %}}

   ```csharp
   [Fact]
   public void FlakyValidationTest()
   {
       Assert.True(true);
   }
   ```

   {{% /tab %}}
   {{% tab "Go" %}}

   ```go
   func TestFlakyValidationTest(t *testing.T) {
   }
   ```

   {{% /tab %}}
   {{% tab "Swift" %}}

   ```swift
   func testFlakyValidationTest() {
       XCTAssertTrue(true)
   }
   ```

   {{% /tab %}}
   {{< /tabs >}}

4. 生成されたキーをコミット本文に含めて、修正をコミットします。`<YOUR_DD_KEY>` をコピーしたキーに置き換えます: 

   ```bash
   git add -A
   git commit -m "Fix flaky validation test" -m "<YOUR_DD_KEY>"
   git push origin validate-test-optimization
   ```

5. CI の完了を待ち、以下の結果を確認します: 

   - [Test Runs][10]において、Attempt to Fixが修正候補を再試行し、すべての試行が成功しました。以下のフィルターを使用して [こちらのクエリ][10] を実行します: 
     - `@test.name:*flaky*validation*`
     - `@git.branch:validate-test-optimization`
     - `@test.test_management.is_attempt_to_fix:true`
   - [Flaky Test Management][14]において、そのテストは{{< ui >}}Fix in progress{{< /ui >}}とマークされています。以下のフィルターを使用して [こちらのクエリ][14] を実行します: 
     - `@test.name:*flaky*validation*`
     - `first_flaked_branch:validate-test-optimization`
     - `fix_in_progress:true`

### ステップ 5: 検証後のクリーンアップ {#step-5-post-validation-cleanup}

1. プルリクエストをマージせずにクローズします。
2. `validate-test-optimization` ブランチを削除します。ブランチが削除されると、そのブランチ固有の隔離自動ルールは適用されなくなり、専用の検証サービスはテスト実行を受け取らなくなります。
3. [New Flaky Test PR Gate][2] がリポジトリ全体で有効なままであることを、リポジトリの担当チームに通知します。ゲートはデフォルトでノンブロッキングです。
4. 必要に応じて、`validate-test-optimization` サービス用に構成された Test Optimization の機能をリポジトリレベルで有効にします。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/flaky_tests/early_flake_detection
[2]: /ja/tests/guides/setup_new_flaky_pr_gate
[3]: https://app.datadoghq.com/ci/settings/ci-cd/repositories?tab=repository
[4]: /ja/tests/flaky_tests/auto_test_retries
[5]: /ja/tests/flaky_management
[6]: /ja/tests/flaky_management/#configure-policies-to-automate-the-flaky-test-lifecycle
[7]: https://app.datadoghq.com/ci/test/runs?query=test_level%3Atest%20%40test.name%3A%2Aflaky%2Avalidation%2A%20%40git.branch%3Avalidate-test-optimization%20%40test.retry_reason%3Aearly_flake_detection%20%40test.test_management.is_new_flaky%3Atrue
[8]: https://app.datadoghq.com/ci/test/runs?query=test_level%3Atest%20%40test.name%3A%2Aflaky%2Avalidation%2A%20%40git.branch%3Avalidate-test-optimization%20%40test.retry_reason%3Aauto_test_retry
[9]: https://app.datadoghq.com/ci/test/flaky/explorer?query=%40test.name%3A%2Aflaky%2Avalidation%2A%20first_flaked_branch%3Avalidate-test-optimization%20flaky_test_state%3Aquarantined
[10]: https://app.datadoghq.com/ci/test/runs?query=test_level%3Atest%20%40test.name%3A%2Aflaky%2Avalidation%2A%20%40git.branch%3Avalidate-test-optimization%20%40test.test_management.is_attempt_to_fix%3Atrue
[11]: https://app.datadoghq.com/ci/pr-gates/rule/create?dataSource=test_optimization
[12]: /ja/tests/
[13]: /ja/tests/test_impact_analysis/
[14]: https://app.datadoghq.com/ci/test/flaky/explorer?query=%40test.name%3A%2Aflaky%2Avalidation%2A%20first_flaked_branch%3Avalidate-test-optimization%20fix_in_progress%3Atrue
[15]: https://github.com/DataDog/ddtest#try-test-optimization-locally
[16]: /ja/tests/flaky_management/#bits-ai-powered-flaky-test-fixes
[17]: https://github.com/DataDog/ddtest#installation
[18]: https://github.com/DataDog/ddtest/releases/tag/v1.16.0