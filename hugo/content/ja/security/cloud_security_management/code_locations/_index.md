---
description: Cloud Security の誤設定に関する検出結果を、影響を受けるリソースを定義する Infrastructure as Code (IaC)
  に関連付け、ソースで修正します。
further_reading:
- link: /security/cloud_security_management/misconfigurations/
  tag: ドキュメント
  text: Cloud Security の誤設定
- link: /source_code/
  tag: ドキュメント
  text: Source Code Integration のセットアップ
- link: /security/cloud_security_management/review_remediate/workflows/
  tag: ドキュメント
  text: Workflow Automation による修正の自動化
products:
- icon: cloud-security-management
  name: Cloud Security の誤設定
  url: /security/cloud_security_management/misconfigurations/
title: コードの場所
---
{{< product-availability >}}

## 概要 {#overview}

Cloud Security の誤設定に関する検出結果は、S3 バケットなど、稼働中のクラウドリソースから始まります。次に問題となるのは、そのバケットがコードベースのどこで定義されているかであり、そこを特定すればソースで修正できます。コードの場所は、検出結果をリソースを作成した Infrastructure as Code (IaC) に関連付けることでこの疑問に答え、次に IaC が適用されたときに修正が元に戻されず、維持されるようにします。

コードの場所は、IaC で定義されたリソースにのみ適用されます。実行時に CLI、クラウドコンソール、または SDK を通じて作成されたリソースには、リンク先となるコードがありません。

### サポートされている IaC 形式 {#supported-iac-formats}

- Terraform

### コードの場所に表示される内容 {#what-a-code-location-shows}

Datadog が検出結果のコードの場所を特定すると、検出結果のサイドパネルに、リソースを定義するリポジトリ、ファイル、行、それらの行へのソース管理サービス上のリンク、およびそのファイルを担当するコード所有者が表示されます。

{{< img src="security/csm/code_location_misconfiguration.png" alt="リソースを定義するリポジトリ、ファイル、行と、コード所有者を表示する誤設定の検出結果のサイドパネル" style="width:100%;" >}}

## 前提条件 {#prerequisites}

誤設定の検出結果でコードの場所を確認するには、以下が必要です。

- スキャン対象のクラウドアカウントで [Cloud Security Misconfigurations][1] が有効になっており、検出結果が生成されていること。
- IaC を含むリポジトリに [Source Code Integration][2] が接続されていること。Datadog は、接続されたリポジトリ内のサポートされている IaC ファイルをインデックス化し、各リソースがどこで定義されているかを判断します。

両方の設定が完了すると、Datadog はサポートされているリソースのコードの場所を自動的に特定します。クラウドインフラストラクチャを管理するリポジトリをさらに接続することで、カバレッジが向上します。

## コードの場所のカバレッジの向上 {#improve-code-location-coverage}

Datadog は、IaC ツールが保持する状態を読み取れる場合に、最も確実にコードの場所を特定します。状態はクラウドアカウント内の各リソースを、それを宣言するコードブロックに対応付けるため、Datadog はリソースとコードを確実に照合できます。それがない場合、Datadog はリソース名と属性から一致を推測するため、コードの場所を特定できる検出結果は少なくなります。

### Terraform の状態ファイル {#terraform-state-files}

Terraform の状態を Amazon S3 に保存している場合は、[Agentless Scanning][9] を有効にします。Agentless Scanning には、S3 バケット内の状態ファイルを特定するために必要な読み取りアクセス権が既に付与されているため、追加の設定は不要です。Datadog は、各状態ファイルからコードの場所を特定するために必要なフィールドのみを読み取ります。

## 検出結果のコードの場所の表示 {#view-the-code-location-for-a-finding}

1. [Misconfigurations findings](誤設定の検出結果) ページに移動します。
2. 検出結果を選択して、サイドパネルを開きます。
3. [**Where (IAC)**](場所 (IAC)) セクションで、リソースが定義されているリポジトリ、ファイル、行を確認します。
4. ファイルをクリックしてソース管理プロバイダーで該当する行を開くか、リストされているコード所有者を確認して、そのファイルを所有するチームを特定します。

## コードの場所による検出結果のフィルタリング {#filter-findings-by-code-location}

Datadog がソースコードまで追跡できる検出結果に絞り込むには、[Misconfigurations findings] ページで `@code_location.filename:*` を検索します。これにより、コードの場所が特定されたすべての設定ミスが返され、コードで修正できるものを事実上一覧できます。

結果をさらに絞り込むことができます。例: 

- `@code_location.filename:*.tf` は、コードの場所が Terraform ファイル内にある検出結果を返します。
- `@code_location.filename:*network*`ネットワークモジュールで定義されたリソースに関する検出結果を返します。

## ソースコードでの修復 {#remediate-in-source-code}

設定ミスのあるリソースを定義しているコードを見つけたら、いくつかの方法で修復できます。

- **AI による修復**: 検出結果の [**Remediate with AI**](AI による修復) をクリックして、[Bits Code][7] に修正を任せるか、既に使用しているコーディングエージェントに修正用プロンプトをコピーします。[AI による修復][8] を参照します。
- **適切なチームへの割り当て**: 検出結果に表示されているコード所有者を確認して、そのファイルを所有するチームに修正を割り当てるか、チケット管理ツールで [チケットを作成][4] します。
- **修復の自動化**: [Workflow Automation][5] を使用して、人の承認の有無にかかわらず、自動化された修復ワークフローを構築します。

設定ミスが環境に該当しない場合や、そのリスクを受け入れている場合は、代わりに [ミュート][6] できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/misconfigurations/
[2]: /ja/source_code/
[3]: https://app.datadoghq.com/security/csm/misconfigurations-and-attack-paths
[4]: /ja/security/ticketing_integrations/
[5]: /ja/security/cloud_security_management/review_remediate/workflows/
[6]: /ja/security/cloud_security_management/review_remediate/mute_issues/
[7]: /ja/bits_ai/bits_code/
[8]: /ja/security/cloud_security_management/review_remediate/remediate_with_ai/
[9]: /ja/security/cloud_security_management/setup/agentless_scanning/