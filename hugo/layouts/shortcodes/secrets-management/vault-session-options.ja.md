| フィールド                         | 説明                                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vault_auth_type`             | 認証方法サポートされている値: `aws`、`kubernetes`。設定されていない場合は、提供された認証情報に基づいて AppRole、userpass、または LDAP が使用されます。|
| `vault_role_id`               | AppRole ロール ID。`vault_secret_id` と併用します。                                                                                                         |
| `vault_secret_id`             | AppRole シークレット ID。`vault_role_id` と併用します。                                                                                                         |
| `vault_username`              | userpass 認証用のユーザー名`vault_password` と併用します。                                                                                     |
| `vault_password`              | userpass 認証用のパスワード`vault_username` と併用します。                                                                                     |
| `vault_ldap_username`         | LDAP 認証用のユーザー名`vault_ldap_password` と併用します。                                                                                    |
| `vault_ldap_password`         | LDAP 認証用のパスワード`vault_ldap_username` と併用します。                                                                                    |
| `vault_aws_role`              | AWS IAM 認証用の Vault ロール名`vault_auth_type: aws` の場合に必須です。                                                                    |
| `vault_aws_iam_server_id`     | リプレイ攻撃を防ぐために使用する `X-Vault-AWS-IAM-Server-ID` ヘッダーの値                                                                    |
| `aws_region`                  | IAM 認証リクエスト用の AWS リージョンデフォルトは `us-east-1` です。                                                                                 |
| `vault_kubernetes_role`       | Kubernetes 認証用の Vault ロール名`vault_auth_type: kubernetes` の場合に必須です。                                                          |
| `vault_kubernetes_jwt`        | 文字列形式の Kubernetes サービスアカウント JWT トークン                                                                                                    |
| `vault_kubernetes_jwt_path`   | Kubernetes JWT トークンファイルへのパスデフォルトは `/var/run/secrets/kubernetes.io/serviceaccount/token` です。                                            |
| `vault_kubernetes_mount_path` | Kubernetes 認証メソッドの Vault マウントパス                                                                                                     |
| `implicit_auth`               | 認証をスキップして Vault クライアント環境にすでに設定されているトークン (例: `VAULT_TOKEN`) を使用するには、`true` に設定します。                      |
