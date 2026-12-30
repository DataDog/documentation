---
description: Catalog を完全かつ最新の状態に保つため、推奨されるサービスオーナーとコードの場所を確認します。
further_reading:
- link: /internal_developer_portal/catalog/set_up/
  tag: ドキュメント
  text: Catalog のセットアップ
- link: /internal_developer_portal/catalog/set_up/ownership/
  tag: ドキュメント
  text: Catalog エンティティの所有権を定義する
title: Catalog Manager
---
{{< callout url="https://www.datadoghq.com/product-preview/catalog-manager-preview/" btn_hidden="false" header="プレビューに参加" >}}
Catalog Manager はプレビュー版です。このフォームを使用してアクセスをリクエストしてください。
{{< /callout >}}

Catalog Manager は、コードの場所を検出してサービスオーナーを推奨することで、Catalog を完全かつ最新の状態に保つための手作業を削減します。ワンクリックで、エンティティ定義を手動で編集する代わりに、不足しているメタデータを入力できます。

正確なサービスオーナー情報とコードの場所は、チームが次のことを行うのに役立ちます: 

- **問題を特定して解決する**: 本番環境で発生した問題から、その原因となるコードを特定します。
- **インシデントにより迅速に対応する**: アラートやインシデントを、影響を受けるサービスの担当チームにルーティングします。
- **所有権を明確にする**: すべてのサービスに、その健全性と基準に責任を持つチームを割り当てます。

{{< img src="/internal_developer_portal/manager/catalog-manager.png" alt="Datadog の Catalog Manager ページ。" style="width:60%;">}}

## 前提条件 {#prerequisites}

- [GitHub][1] または [GitLab][2] のソースコード統合(読み取り権限を有効にして設定済み)。
- 組織用に設定された [Datadog Teams][3](推奨事項を既存のチームに対応付けるため)。

## 推奨事項の確認 {#review-recommendations}

1. Datadog で、{{< ui >}}IDP{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}} > [{{< ui >}}Catalog Manager{{< /ui >}}][4] の順に移動します。
1. (任意) リストを切り替えて、Datadog のチームに関連する推奨事項を表示します: 
   - チームがすでに所有しているエンティティ
   - Datadog がこのチームの所有を推奨するエンティティ
1. アクションを選択します: 
   - {{< ui >}}Accept{{< /ui >}}: 値を Catalog のエンティティに保存します。
   - {{< ui >}}Dismiss{{< /ui >}}: 不適切な推奨事項を拒否します。

推奨事項は、Catalog のテーブルと各サービスのサイドパネルにも表示されます。

### コードとして管理されているエンティティを更新 {#update-entities-managed-as-code}

推奨事項を承認すると、その値が Catalog に保存されます。エンティティを YAML (YAML Ain't Markup Language) ファイルで管理している場合、Datadog はそのファイルに値を追加するプルリクエストも自動的に作成します。プルリクエストをマージして、その後の同期によって承認された値が上書きされないようにしてください。

プルリクエストを自動的に作成するには、Datadog に次のものが必要です: 
  - 組織用に設定された [GitHub インテグレーション][1]
  - 変更を行うユーザーが Datadog に接続した GitHub アカウント
  - YAML ファイルがあるリポジトリに対する、そのユーザーの書き込みアクセス権

自動プルリクエストは[設定][5]でオフにできます。オフにした場合は、推奨事項を承認した後、YAML ファイルを手動で更新します。

## 推奨事項の仕組み {#how-recommendations-work}

### サービスオーナーの推奨事項 {#service-owner-recommendations}

Datadog は、次のシグナルを使用してサービスオーナーを推奨します: 

| シグナル | 説明 |
|---|---|
| **GitHub CODEOWNERS** | このサービスのコードは、GitHub の `CODEOWNERS` ファイルがこのチームに割り当てているパスに存在します。|
| **GitLab CODEOWNERS** | このサービスのコードは、GitLab の `CODEOWNERS` ファイルがこのチームに割り当てているパスに存在します。|
| **モニター通知のルーティング** | このサービスのモニター通知は、このオンコールチームにルーティングされます。|
| **モニタータグ** | このサービスのモニターには、このチームを示す`team`タグが付いています。|

### コードの場所に関する推奨事項 {#code-location-recommendations}

Datadog は、サービスのコードが存在する場所を特定するために、次のシグナルを使用します。各推奨事項には、その根拠となるシグナルが表示されます: 

| シグナル | 説明 |
|---|---|
| **手動リンク** | このサービスは、[ソースコード統合設定][6]でこのリポジトリに手動でリンクされています。|
| **APM (アプリケーションパフォーマンスモニタリング) SDK (ソフトウェア開発キット) による報告** | このサービスの APM SDK が [このリポジトリを報告][7] しています。|
| **コミットの一致** | このサービスの APM スパンには、このリポジトリのコミット ID が含まれています(例: `version` タグ内)。|
| **コンテナイメージの一致** | このサービスは、CI (継続的インテグレーション) がこのリポジトリからビルドしたコンテナイメージを実行しています。|
| **サービスのエントリポイント** | Datadog は、このサービスの起動元となるファイルをリポジトリ内で見つけました。|
| **名前の一致** | リポジトリの名前がサービス名と類似しています。承認する前に確認してください。|

ほとんどのシグナルはリポジトリのみを検出します。**サービスのエントリポイント**は、ファイルパスも検出できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/github/configuration
[2]: https://app.datadoghq.com/integrations/gitlab-source-code?subPath=configuration
[3]: /ja/account_management/teams/
[4]: https://app.datadoghq.com/software?selectedComponent=suggestionsTable
[5]: https://app.datadoghq.com/software/settings/code-sync
[6]: https://app.datadoghq.com/source-code/setup/apm
[7]: /ja/source_code/service-mapping/