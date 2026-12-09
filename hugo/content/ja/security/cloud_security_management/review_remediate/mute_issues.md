---
aliases:
- /ja/security/cloud_security_management/mute_issues
further_reading:
- link: security/default_rules
  tag: ドキュメント
  text: すぐに使えるセキュリティ検出ルールの詳細
products:
- icon: cloud-security-management
  name: Cloud Security の誤構成
  url: /security/cloud_security_management/misconfigurations/
- icon: cloud-security-management
  name: Cloud Security アイデンティティリスク
  url: /security/cloud_security_management/identity_risks/
- icon: cloud-security-management
  name: Cloud Security Vulnerabilities
  url: /security/cloud_security_management/vulnerabilities/
title: Cloud Security での問題のミュート
---
{{< product-availability >}}

場合によっては、誤構成、問題、またはアイデンティティリスクが自社のユースケースに合わないことや、それらを既知のリスクとして受け入れることがあります。これらを無視するには、影響を受けるリソースの原因となっている誤構成、問題、アイデンティティリスクをミュートします。

たとえば、Cloud Security の誤構成ルール「[S3 buckets should have 'Block Public Access' enabled][1]」(S3 バケットでは [Block Public Access] (パブリックアクセスをブロック) が有効になっている必要がある) は、S3 バケットがパブリックにアクセス可能かどうかを評価します。パブリックに共有することを目的とした静的アセットを持つ S3 バケットがある場合、その S3 バケットに対してこの誤構成をミュートできます。

**注**: ミュートした誤構成は、ポスチャスコアの計算から除外されます。

{{< img src="security/csm/mute_issue-3.png" alt="ミュートの理由と期間を指定するためのフィールドが含まれている、[Mute Issue] (問題をミュート) ダイアログボックス" style="width:70%;">}}

1. リソースのトリアージステータスのドロップダウンを見つけます。
   - 誤構成、アイデンティティリスク、または脆弱性エクスプローラーでは、ドロップダウンは各リソースの [**Triage**] (トリアージ) 列にあります。または、1 つ以上のリソースを選択すると表示される [**Set State**] (ステータスを設定) ドロップダウンをクリックすると、選択したリソースすべてを一度にミュートできます。
   - サイドパネルの [**Next Steps**] (次のステップ) の下でリソースを表示している場合、ドロップダウンは [**Triage**] の下に表示されます。
2. 現在のトリアージステータスが表示されているドロップダウンを開き、[**Muted**] (ミュート済み) をクリックします。[**Mute issue**] ウィンドウが開きます。
3. ミュートの理由を選択します (例: 誤検知、受け入れ済みのリスク、修正待ち)。
4. 必要に応じて [**Description**] (説明) を入力します。
5. ミュートの期間を選択します。
6. [**Mute**] (ミュート) をクリックします。[**Mute issue**] ウィンドウが閉じます。

特定の条件を満たす問題を自動的にミュートするには、「[ミュートルール][2]」を参照してください。

## 問題のミュートを解除する {#unmute-an-issue}

ミュートされた問題は、指定されたミュート期間が経過すると自動的にミュートが解除されます。手動で問題のミュートを解除することもできます。

1. リソースのトリアージステータスのドロップダウンを見つけます。
   - 誤構成、アイデンティティリスク、または脆弱性エクスプローラーでは、ドロップダウンは各リソースの [**Triage**] 列にあります。または、1 つ以上のリソースを選択すると表示される [**Set State**] ドロップダウンをクリックすると、選択したすべてのリソースのミュートを一度に解除できます。
   - サイドパネルの [**Next Steps**] の下でリソースを表示している場合、ドロップダウンは [**Triage**] の下に表示されます。
2. [**Muted**] をクリックしてドロップダウンを開き、新しいトリアージステータスを選択します。選択したリソースのトリアージステータスが直ちに更新されます。

## ミュートされた問題を監査する {#audit-your-muted-issues}

組織のミュートされた問題を表示するには、次のようにします。

1. デフォルトでは、すべての問題エクスプローラーでミュートされた問題は非表示になります。誤構成およびアイデンティティリスク問題エクスプローラーでミュートされた問題を表示するには、検索バーの `@workflow.triage.status:(open OR in-progress)` フィルターを解除します。
1. 使用している問題エクスプローラーに応じて、問題を並べ替えるか、フィルタリングします。
   - 誤構成問題エクスプローラーのでは、[**Muted**] 列で並べ替えます。
   - 誤構成またはアイデンティティリスク問題エクスプローラーでは、[**Muted**] ファセットを使用して問題をフィルタリングします。
   - 脆弱性問題エクスプローラーでは、[**Muted**] タブをクリックします。

誤構成に対するミュート履歴を監査するには、次のようにします。

1. 誤構成サイドパネルを開きます。
2. ミュートされた誤構成があるリソースを選択します。
3. [**Timeline**] (タイムライン) タブをクリックして、誤構成の履歴を時系列順に表示します。ミュートまたはミュート解除のアクションにカーソルを合わせると、ミュートの理由、予定されているミュート期間、ミュートを実行したユーザーなどの詳細情報を確認できます。

{{< img src="security/csm/muted_finding_timeline-2.png" alt="[Timeline] タブには、誤構成がいつミュートされたかなどの詳細を含む、誤構成の履歴が時系列順に表示されます。" style="width:90%;">}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/default_rules/hkp-p6b-f7w/
[2]: /ja/security/automation_pipelines/mute