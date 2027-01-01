---
aliases:
- /ja/security/cloud_siem/open_cybersecurity_schema_framework
disable_toc: false
further_reading:
- link: logs/processing/pipelines
  tag: ドキュメント
  text: ログ処理パイプライン
- link: https://www.datadoghq.com/blog/cloud-siem-ocsf-processor
  tag: ブログ
  text: Datadog の OCSF プロセッサによる Cloud SIEM 向けログの正規化
- link: https://www.datadoghq.com/blog/cloud-siem-enterprise-security
  tag: ブログ
  text: 'Datadog Cloud SIEM: セキュリティ運用におけるイノベーションの推進'
- link: https://www.datadoghq.com/blog/ocsf-common-data-model/
  tag: ブログ
  text: Datadog Cloud SIEM での OCSF 共通データモデルによるデータの正規化
- link: https://www.datadoghq.com/blog/cloud-siem-claude-compliance-api-integration/
  tag: ブログ
  text: Datadog Cloud SIEM による Claude Enterprise のアクティビティの監視
title: DatadogにおけるOpen Cybersecurity Schema Framework (OCSF) 共通データモデル
---
## 概要 {#overview}

Cloud SIEMは、クラウドサービス、ファイアウォール、ネットワーク、アプリケーション、ITシステムなど、幅広いソースからデータを収集および分析します。これらのサービスは異なる形式でデータを出力するため、有意義な脅威分析を行う前にログを正規化して準備するには、多大な労力を要することがよくあります。

Open Cybersecurity Schema Framework (OCSF) は、セキュリティイベントデータを整理および分類するための、オープンソースでベンダーニュートラルな標準です。OCSFは、プラットフォームや製品をまたいでセキュリティログの構造を簡素化・統一し、一貫した脅威検知と迅速な調査を可能にするよう設計されています。

Datadogでは、OCSFサポートがDatadog Cloud SIEMに直接統合されているため、手動設定なしで標準化および正規化されたログデータを取得できます。受信したセキュリティログは、すぐに使える (OOTB) パイプラインを通じて、取り込み時にOCSF準拠の属性で自動的にエンリッチメントされます。すべての OCSF 値は専用の `OCSF` 属性に格納され、ログの変換やエンリッチメントを行う他の処理に加えて付与されます。OCSF をサポートする Log Management インテグレーションの一覧については、[サポートされている標準の OCSF パイプライン](#supported-out-of-the-box-ocsf-pipelines)を参照します。

Datadog Cloud SIEMにおけるOCSF統合により、以下が可能になります。

* **検知ルールの簡素化**: 属性構造が統一されているため、検知ロジックを一度記述すれば、複数のソースに適用できます。
* **調査の効率化**: 1つのスキーマを使えば、単一のクエリで複数のプロバイダーを横断してトリアージできるため、アナリストはソース固有の形式を覚える必要がなくなります。
* **複数のソース間での相関**: 検知ロジックでは、異なるサービスのイベント (フィッシングや権限昇格など) を関連付けられます。
* **拡張可能なインテグレーションの保守**: OCSF により、新しいデータソースを追加しても、スキーマに対する一貫した想定を維持できます。

## OCSFモデル {#ocsf-model}

セキュリティデータを正規化するために、OCSFは以下のコンポーネントに基づいてデータを再マッピングします。

1. [データ型、属性、オブジェクト、および配列](#data-types-attributes-objects-and-arrays)
1. [イベントクラスとカテゴリ](#event-categories-and-classes)
1. [プロファイル](#profiles)
1. [拡張](#extensions)

### データ型、属性、オブジェクト、および配列 {#data-types-attributes-objects-and-arrays}

データ型、属性、オブジェクト、および配列は、OCSFモデルの主要な構成要素です。

| 名前 | 説明 |
| ---- | ----------- |
| データ型 | データ型は、データ要素を整数、文字列、浮動小数点数、およびブール値として定義します。 |
| 属性 | 属性は、フレームワークの構成要素です。これらは、ソースに関係なく、データに共通言語を提供するために使用されます。すべての属性のリストについては、[属性辞書][1]を参照してください。 |
| オブジェクト | オブジェクトは、プロセス、デバイス、ユーザー、マルウェア、ファイルなどのエンティティを表す、関連する属性の集合です。 |
| 配列 | 配列は、複合型を含むあらゆるデータ型をサポートします。 |

### イベントカテゴリとクラス {#event-categories-and-classes}

OCSF モデル内のセキュリティイベントは、データ型に基づいてイベントをまとめる上位のグループであるカテゴリに分類されます。詳細および利用可能なカテゴリのリストについては、[OCSFカテゴリ][2]を参照してください。カテゴリは、さらにイベントクラスに分類されます。例えば、Identity & Access Management カテゴリには [6 つのクラス][3] があります。詳細については、[OCSFイベントクラス][4]を参照してください。

### プロファイル {#profiles}

プロファイルは、イベントクラスやそれを参照するオブジェクトにオプションでオーバーレイできる属性のクラスです。これは既存のイベントクラスに追加情報をもたらすものであり、イベントカテゴリとは独立しています。プロファイルの一覧については[OCSFプロファイル][5]を、詳細については[OCSFプロファイルのドキュメント][6]を参照してください。

### 拡張 {#extensions}

OCSF スキーマには、新しい属性、オブジェクト、カテゴリ、プロファイル、イベントクラスなどの拡張を任意で追加できます。詳細については、[OCSF Extensions][7] を参照します。

## サポートされている標準の OCSF パイプライン {#supported-out-of-the-box-ocsf-pipelines}

以下の Log Management インテグレーションは、標準の OCSF パイプラインをサポートしています。

{{% cloud-siem-supported-ocsf %}}

## OCSF ログの品質の監視 {#monitor-ocsf-log-quality}

[OCSF Log Qualityダッシュボード][11]を使用して、ソース別のサンプリングされた検証結果の確認、スキーマエラーの調査、詳細な検出ログの設定を行います。

## Security Pipelines \- OCSF の表示 {#view-security-pipelines-ocsf}

Cloud SIEM OCSF は、Log Management の [インテグレーションパイプライン][8] でログデータを再マッピングします。詳細については、[サポートされている標準の OCSF パイプライン](#supported-out-of-the-box-ocsf-pipelines)を参照します。

ソースのインテグレーションパイプラインライブラリを表示するには、次の手順を実行します。

1. [Logs Pipelines][9]に移動します。
1. {{< ui >}}Browse Pipeline Library{{< /ui >}}をクリックします。
1. 関心のあるインテグレーション（例：Okta）を検索してクリックします。
1. OktaのOCSFパイプラインを表示するには、Oktaインテグレーションのプロセッサリストの最後までスクロールダウンします。

ソースインテグレーションの読み取り専用 OCSF パイプラインを表示するには: 
1. [Logs Pipelines][9]に移動します。
1. パイプラインを選択します。
1. パイプラインのプロセッサの最後にあるOCSFパイプラインまでスクロールします。
1. OCSFパイプラインをクリックして、関連付けられたリマッププロセッサを表示します。
1. OCSF パイプラインの目のアイコンをクリックして、次の情報などを表示します: 
    - OCSFスキーマバージョン
    - クラス
    - プロファイル

**注記**: メインパイプラインを複製すると、OCSF パイプラインは Security パイプラインではなくログパイプラインに変換されます。

## ログ内の OCSF データの表示 {#view-ocsf-data-in-logs}

ログ内の OCSF データを表示するには: 
1. [Logs Explorer][10]に移動します。
1. ログの検索条件を入力します。
1. ログをクリックします。
1. サイドパネルで、\`ocsf\` JSON属性まで下にスクロールしてOCSFデータを確認します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/ocsf/ocsf-schema/blob/4a8ad2fa4a1908f1cad2cbf331a1b49efd5001c2/dictionary.json
[2]: https://github.com/ocsf/ocsf-docs/blob/main/overview/understanding-ocsf.md#categories
[3]: https://schema.ocsf.io/1.4.0/categories/iam?extensions=
[4]: https://github.com/ocsf/ocsf-docs/blob/main/overview/understanding-ocsf.md#event-classes
[5]: https://schema.ocsf.io/1.4.0/profiles
[6]: https://github.com/ocsf/ocsf-docs/blob/main/overview/understanding-ocsf.md#profiles
[7]: https://github.com/ocsf/ocsf-docs/blob/main/overview/understanding-ocsf.md#extensions
[8]: /ja/logs/log_configuration/pipelines/?tab=source#integration-pipelines
[9]: https://app.datadoghq.com/logs/pipelines
[10]: https://app.datadoghq.com/logs
[11]: /ja/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/validation/