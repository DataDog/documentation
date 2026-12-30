---
description: Bits が実行可能な修復アクション、その適用範囲、および承認者を定義します。
further_reading:
- link: https://www.datadoghq.com/blog/bits-autonomous-operations-infrastructure/
  tag: ブログ
  text: Bits Autonomous Operations でインフラストラクチャの問題を自動的に修正
site_support_id: bits_remediation
title: Bits Guardrails
---
ガードレールを使用すると、管理者は Bits が実行可能な修復アクション、その適用範囲、および承認者を定義できます。例えば、チェックアウトサービスのデプロイを Bits がロールバックする前に、`service:checkout` を対象とする `rollbackDeployment` 用の {{< ui >}}Ask{{< /ui >}} ガードレールが、事前に指定された承認者に通知します。

Bits は、ガードレールがアクションとその対象リソースの両方をカバーしている場合にのみ、修復アクションを実行できます。アクションをカバーするガードレールがない場合、Bits はそのアクションを推奨することはできますが、実行することはできません。Bits がインフラストラクチャに対してアクションを実行できるようにする方法の詳細については、[Infrastructure Actions][5] を参照してください。

ガードレールは、[Execution Policies][2] を通じてアクションの実行を許可します。{{< ui >}}Ask{{< /ui >}} ガードレールを作成すると、Datadog は自動的に対応する `[Bits Guardrail]` 実行ポリシーを作成します。

## 要件{#requirements}

- ガードレールの作成には、`guardrails_read` および `guardrails_write` 権限が必要です。[{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Roles{{< /ui >}}][3] で有効にします。
- ガードレールでカバーされるアクションを承認するには、承認者のロールに `bits_investigations_write` および `guardrails_read` 権限が必要です。承認者は、ユーザーとして、またはチームやロールを通じて、{{< ui >}}Ask{{< /ui >}} ガードレールに指定されている必要があります。

## ガードレールの作成{#create-a-guardrail}

ガードレールを作成するには: 

1. [{{< ui >}}Bits Guardrails{{< /ui >}}][1] に移動し、{{< ui >}}Create Guardrail{{< /ui >}} をクリックします。
1. 対象とするインフラストラクチャのタイプを選択します。
1. ガードレールが対象とする利用可能なアクションを 1 つ以上選択します。例えば、Kubernetes インテグレーションの場合、デプロイのロールバックや、Kubernetes オブジェクトへのパッチ適用またはその削除といったアクションを選択できます。
1. ガードレールが適用されるリソースを識別するタグを追加します(例: `service:checkout`)。複数のタグの組み合わせについては、[タグによるリソースのターゲット設定について](#about-targeting-resources-with-tags) のセクションを参照してください。
1. 選択したアクションとスコープについて、Bits がいつアクションを実行できるかを決定します: 
   - {{< ui >}}Allow{{< /ui >}}: Bits は承認なしでアクションを実行できます。
   - {{< ui >}}Ask{{< /ui >}}: Bits がアクションを実行する前に、ユーザーの承認が必要です。承認可能なチーム、ロール、または個人を少なくとも 1 つ選択します。
   - {{< ui >}}Deny{{< /ui >}}: Bits はアクションを推奨できますが、実行はできません。
1. (任意) Slack ワークスペースとチャンネルを選択して、Bits がメッセージを投稿する場所を指定します。これには [Slack インテグレーション][4] が必要です。プライベートチャンネルの場合は、先に Datadog アプリをチャンネルに招待します。

   Bits がチャンネルをどのように使用するかは、ガードレールのタイプによって異なります: 
   - {{< ui >}}Ask{{< /ui >}} ガードレールの場合は、{{< ui >}}Notify when approval is needed{{< /ui >}} をオンにします。Bits は承認リクエストをチャンネルに投稿します。Slack から承認するには、各承認者が自分の Slack アカウントを Datadog にリンクする必要があります。
   - {{< ui >}}Allow{{< /ui >}} ガードレールの場合は、Bits が承認なしでアクションを実行したときに、通知をチャンネルに投稿します。
1. 確認ステップで、ガードレールの名前を入力し、保存します。

## タグによるリソースのターゲット設定について {#about-targeting-resources-with-tags}

ガードレールに追加するタグによって、そのスコープが定義されます。

ガードレールのタグには、以下の要件があります: 

- タグは、Datadog 内のリソースのタグと完全に一致している必要があります。タグが完全に一致しない場合、そのターゲットリソースはガードレールの対象外となります。
- ワイルドカードはサポートされていません。

2 つ以上のタグを追加する場合、Bits は以下のロジックを使用してリソースをターゲットにします: 

- タグのキーが同じで値が異なる場合、そのガードレールは _いずれか_ の値を持つリソースに適用されます。例えば、`env:staging` と `env:prod` のタグを含めた場合、ガードレールは `staging` または `prod` に属するリソースに適用されます。
- タグのキーが異なる場合、そのガードレールは _すべて_ のタグを持つリソースにのみ適用されます。例えば、`service:checkout` と `kube_deployment:checkout` のタグを含めた場合、ガードレールは両方のタグを持つリソースにのみ適用されます。

## 重複するガードレールについて {#about-overlapping-guardrails}

同じアクションとリソースを対象とするガードレールが複数ある場合は、より制限の厳しいガードレールが適用されます。{{< ui >}}Deny{{< /ui >}} は {{< ui >}}Ask{{< /ui >}} よりも優先され、{{< ui >}}Ask{{< /ui >}} は {{< ui >}}Allow{{< /ui >}} よりも優先されます。同じアクションとリソースを対象とする {{< ui >}}Ask{{< /ui >}} ガードレールが複数ある場合、それらのガードレールのいずれかに指定された承認者がアクションを承認できます。

例えば、ある {{< ui >}}Deny{{< /ui >}} ガードレールのスコープが `env:prod` で、別の {{< ui >}}Ask{{< /ui >}} ガードレールのスコープが `service:checkout` と `env:prod` であるとします。`prod` 内の `checkout` リソースには、{{< ui >}}Deny{{< /ui >}} ガードレールが適用されます。

[1]: https://app.datadoghq.com/bits/settings/guardrails
[2]: /ja/actions/execution_policies/
[3]: https://app.datadoghq.com/organization-settings/roles
[4]: /ja/integrations/slack/
[5]: /ja/bits_ai/bits_remediation/infrastructure_actions/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}