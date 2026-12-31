---
aliases:
- /ja/security/application_security/threats/setup/compatibility/gcp-service-extensions
code_lang: gcp-service-extensions
code_lang_weight: 40
title: App and API Protection GCP Service Extensions の互換性要件
type: multi-code-lang
---
以下の表は、指定された Datadog Service Extensions callout イメージバージョンに応じた、GCP Service Extensions 向けの App and API Protection 機能の一覧です。

| App and API Protection 機能 | App and API Protection Service Extensions callout イメージの最小バージョン |
|------------------------------------------|--------------------------------------------------------------------------|
| 脅威検知 | 1.71.0 |
| 脅威保護 | 1.71.0 |
| ブロックされたリクエストへのレスポンスのカスタマイズ | 1.71.0 |
| API セキュリティ | v2.2.2 |
| App and API Protection スタンドアロン | v2.2.2 |
| ユーザーアクティビティイベントの自動追跡 | サポートされていません |

App and API Protection GCP Service Extensions 統合の [制限事項][1] をご参照ください。

### ボディ処理のサポート {#body-processing-support}

Datadog Service Extensions callout は、以下のペイロードタイプのリクエストボディおよびレスポンスボディの処理をサポートしています。

| ペイロードタイプ | App and API Protection Service Extensions callout イメージの最小バージョン |
|--------------|--------------------------------------------------------------------------|
| JSON         | v2.2.2                                                                   |

## App and API Protection GCP Service Extensions のサポート {#app-and-api-protection-gcp-service-extensions-support}

<div class="alert alert-info">以下のいずれかについてサポートの追加をご希望の場合は、
未対応の機能について、ぜひお知らせください！<a
href="https://forms.gle/gHrxGQMEnAobukfn7">こちらの短いフォームに記入して、
詳細をお送りください</a>。</div>

[1]: /ja/security/application_security/setup/gcp/service-extensions