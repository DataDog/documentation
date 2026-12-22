{{- $subject := cond (eq (.Get "product") "worker") "The Worker" "The Agent" -}}
| フィールド | 説明 |
|---|---|
| `azure_client_id` | ユーザー割り当てマネージド ID、またはサービスプリンシパルのクライアント ID。|
| `azure_tenant_id` | サービスプリンシパル認証用のテナント ID。`azure_client_id`およびクライアントシークレットまたは証明書と併せて必須です。|
| `azure_client_secret` | サービスプリンシパル認証用のクライアントシークレット。|
| `azure_client_certificate_path` | サービスプリンシパル証明書認証用の PEM または PKCS12 証明書ファイルへのパス。|
| `azure_client_certificate_password` | 証明書ファイルのパスワード (パスワードで保護されている場合)。|
| `azure_client_send_certificate_chain` | 証明書認証の使用時に証明書チェーン全体を送信するには、`true` に設定します。 |

{{ $subject }} は、設定したフィールドに基づいて認証方法を選択します。
- **シークレットを使用したサービスプリンシパル**: `azure_tenant_id` + `azure_client_id` + `azure_client_secret`
- **証明書を使用したサービスプリンシパル**: `azure_tenant_id` + `azure_client_id` + `azure_client_certificate_path`
- **ユーザー割り当てマネージド ID**: `azure_client_id` のみ
- **Default Azure Credential** (推奨): すべての `azure_session` フィールドを省略します
