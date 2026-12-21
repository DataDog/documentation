---
description: Bits Security Analyst に、組織の背景情報、特定の状況、チームの調査方法を伝えます。
further_reading:
- link: /bits_ai/bits_security_analyst/investigate_signals
  tag: ドキュメント
  text: Bits Security Analystで調査する
title: Bits Security Analystのナレッジソース
---
## 概要{#overview}

ナレッジソースは、認可ルール、ポリシー、環境、チームが従う手順など、ログからは推測できない背景情報を Bits Security Analyst に提供します。Bits は調査中にこの背景情報を適用するため、その判断は組織の運用方法を反映します。

## ナレッジソースを追加する{#add-knowledge-sources}

ナレッジソースを管理するには、[**Security**](セキュリティ) > [**Settings**](設定) > [**Bits Security Analyst**] > [[**Knowledge Sources**](ナレッジソース)][1] に移動します。組織の一般的な背景情報と状況コンテキストは [**Context**](コンテキスト) タブに、スキルは [**Skills**](スキル) タブにあります。

### ナレッジの種類{#types-of-knowledge}

| 種類| 適用対象| 用途| 例|
| ---- | ---------- | ---------- | ------- |
| [組織の一般的な背景情報 (bits.md)](#general-org-context-bitsmd) | すべての調査| 組織に関する継続的に適用される事実やルール| 「Datadog は、ニューヨークとパリにオフィスを構える SaaS (サービスとしてのソフトウェア) のオブザーバビリティ企業であり、セキュリティ企業でもあります。エンジニアは企業の VPN (仮想プライベートネットワーク) 経由で本番環境にアクセスします。」|
| [状況コンテキスト](#situational-context) | その事実が関連する調査| 特定の、多くの場合一時的な事実| 「レッドチームは 3 月 31 日まで、ステージング用の AWS (Amazon Web Services) アカウントに対してペネトレーションテストを実施しています。」|
| [スキル](#skills) | その手順が関連する調査（必要に応じてシグナルタグで制限可能）| チームによる特定の種類のシグナルの調査方法| 報告されたフィッシングメールをトリアージするためのチームの手順。|

### 組織の一般的な背景情報 (bits.md){#general-org-context-bitsmd}

組織の一般的な背景情報とは、Bitsがすべての調査に適用する組織レベルの指示です。組織の一般的な背景情報は最大10,000文字まで入力できます。SOPs (標準作業手順) やプレイブックから調査手順を追加していて文字数の上限に近づいている場合は、代わりに [スキル](#skills)として追加します。

1. [[**Knowledge Sources**]][1] ページの [**Context**] タブに移動し、[**General Org Context (Bits.md)**](組織の一般的な背景情報) を見つけます。
1. [**Edit**](編集) をクリックしてフィールドを編集可能にし、変更を加えます。
1. [**Save**](保存) をクリックします。

### 状況コンテキスト{#situational-context}

状況コンテキストとは、Bits が特定の状況で適用する、調査固有の事実です。各エントリは最大1,000文字まで入力できます。

1. [[**Knowledge Sources**]][1] ページの [**Context**] タブに移動し、[**Create Context Entry**](コンテキストエントリの作成) をクリックします。開いたウィンドウで、以下を入力します。
   [- **Title**](タイトル): エントリの短いタイトルを入力します。
   [- **Context description**](コンテキストの説明): Bits に考慮させたい情報を入力します。
   [- **Status**](ステータス): このコンテキストを有効にするか、有効にせずに保存するかを選択します。
   [- **Expiration date**](有効期限) (任意): Bits がこのコンテキストの考慮を停止する日付を指定します。
1. [**Create Entry**](エントリの作成) をクリックします。

### スキル{#skills}

スキルは、アナリストがすでに従っている標準作業手順 (SOPs) やプレイブックなど、チームが特定の種類のシグナルをどのように調査するかを Bits に伝えます。Bits は調査中に、何をチェックすべきかを判断するために関連するスキルを考慮します。各スキルは最大30,000文字まで入力できます。

#### スキルの追加{#add-a-skill}

1. [[**Knowledge Sources**]][1] ページの [**Skills**] タブに移動し、[**New Skill**](新しいスキル) をクリックします。
1. 以下を入力します。
   [- **Name**](名前): スキルの短い名前を入力します。
   [- **Procedure**](手順): この種類のシグナルを調査する方法を入力します。テキストボックスに貼り付けるか、ファイルからインポートできます。
1. (任意) [**Signal tags**](シグナルタグ) でキーと値のタグを追加し、Bits がこのスキルを検討する対象を制限します。[**Key**](キー) を選択し、[**Value**](値) を選択してから、[**Add Tag**](タグの追加) をクリックします。たとえば、`source:cloudtrail` はスキルを CloudTrail シグナルに制限します。
   - `*` を値として使用すると、キーのすべての値と一致します。
   - 最大20個のタグを追加できます。
   - タグがない場合、Bits はあらゆるシグナルに対してスキルを検討できます。
1. [**Add Skill**](スキルの追加) をクリックします。

[**Import File**](ファイルのインポート) は、Markdown、PDF、DOCX ファイルをサポートします。

スキルを削除せずにオフにするには、[**Enabled**](有効) 列のトグルを使用します。スキル名またはタグでテーブルを検索できます。

## Bits が調査でナレッジを使用するタイミング{#view-when-bits-uses-knowledge-in-an-investigation}

Bits が状況コンテキストやスキルを調査に適用すると、それらは調査の [**Investigative steps**](調査ステップ) の上部にある [**Organization context**](組織のコンテキスト) セクションに表示されます。

エントリの [**See Details**](詳細を表示) をクリックすると、その内容、最終編集者と編集日時、および以下へのリンクが表示されます:

[- **Edit Context Entry**](コンテキストエントリの編集): 調査から直接エントリを更新します。
[- **View in Knowledge Sources**](Knowledge Sources で表示): [Knowledge Sources] ページを新しいタブで開きます。

{{< img src="bits_ai/bits_security_analyst_knowledge_applied.png" alt="調査の [Organization context] セクション。調査中に適用された 1 つの状況コンテキストエントリと 3 つのスキルが一覧表示されています" style="width:100%;" >}}

Bits が判断に使用したナレッジも、調査の [**Conclusion**](結論) に重要な証拠として表示されます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/knowledge-sources