---
description: アップグレード手順を使って、チームがどのようにアップグレードを行うかを Bits Maintenance に教え、回答に基づいて Bits
  Maintenance が記録するメモリを管理します。
further_reading:
- link: /bits_ai/bits_maintenance/
  tag: ドキュメント
  text: Bits Maintenance
- link: /bits_ai/bits_maintenance/setup/
  tag: ドキュメント
  text: Bits Maintenance のセットアップ
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: ドキュメント
  text: Bits Maintenanceのキャンペーンとプラン
- link: /containers/monitoring/
  tag: ドキュメント
  text: コンテナ監視
title: アップグレード手順とメモリ
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="プレビューに参加" >}}
Bits Maintenance はプレビュー版です。このフォームを使用してアクセスをリクエストします。
{{< /callout >}}

アップグレード手順とメモリを使用して、チームの作業方法を [Bits Maintenance][1] に教えます。Bits は、チーム向けの [キャンペーンとプラン][2] を開発する際にこの情報を使用します。

## アップグレード手順 {#upgrade-instructions}

誰が何を、どのような順序で行うか、どのリポジトリやワークフローを使用するかなど、チームがどのようにアップグレードを行うかを Bits Maintenance に教えるために、アップグレード手順を提供します。

Bits Maintenance にはデフォルトのアップグレード手順があり、提供された手順と組み合わせてアップグレードキャンペーンを作成します。デフォルトの手順は、{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}} > {{< ui >}}View Default Instructions{{< /ui >}} で確認できます。

### アップグレード手順を追加 {#add-upgrade-instructions}

アップグレード手順を追加するには: 
1. {{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Upgrade Instructions{{< /ui >}} に移動します。
1. {{< ui >}}Create Instructions{{< /ui>}} をクリックします。
1. フィールドに入力します: 
    - {{< ui >}}Instructions name{{< /ui>}}: これらのアップグレード手順の識別子を入力します。
    - {{< ui >}}Match upgrades by tags (optional){{< /ui>}}: これらのアップグレード手順を適用するクラスター、プロジェクト、名前空間、または環境の範囲を指定するには、1 つ以上のタグを選択します。すべてのアップグレードに適用する場合は、空欄のままにします。
    - {{< ui >}}Your runbook{{< /ui>}}: 誰が何を、どのような順序で行うか、またどのリポジトリやワークフローを使用するかなど、アップグレードプロセスについて説明します。
1. {{< ui >}}Create Draft for Review{{< /ui >}} をクリックします。
    - Bits Maintenance は、入力された手順を解析してプランテンプレートに変換します。

{{< img src="bits_ai/maintenance/upgrade_instructions.png" alt="Platform Component Upgrades という名前のアップグレード手順セット。組み込みステップとカスタムステップが [Before the upgrade] セクションと [Upgrade changes and merge gates] セクションにまとめられた状態" style="width:100%;" >}}

## メモリ {#memories}

Bits Maintenance は、プランの作成または実行中に、質問をするために一時停止することがあります。回答時に {{< ui >}}Remember this answer{{< /ui >}} を選択すると、Bits は回答をメモリとして記録するため、同じ質問に再度回答する必要はありません。

Bits が収集したメモリを表示したり、メモリを削除したりするには、{{< ui >}}Bits Maintenance{{< /ui>}} > {{< ui >}}Settings{{< /ui>}} > {{< ui >}}Memories{{< /ui>}} に移動します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_maintenance/
[2]: /ja/bits_ai/bits_maintenance/campaigns_plans/