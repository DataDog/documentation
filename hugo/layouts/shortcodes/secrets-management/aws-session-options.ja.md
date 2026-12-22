| フィールド | 説明 |
|---|---|
| `aws_region` | AWS リージョン (例: `us-east-1`)。|
| `aws_access_key_id` | 静的な AWS アクセスキー ID。`aws_secret_access_key` と併用します。|
| `aws_secret_access_key` | 静的な AWS シークレットアクセスキー。`aws_access_key_id` と併用します。|
| `aws_profile` | 共有 AWS 設定ファイル (`~/.aws/config`) の名前付きプロファイル。|
| `aws_role_arn` | `sts:AssumeRole`で引き受ける IAM ロール ARN。|
| `aws_external_id` | クロスアカウントロールを引き受ける際に渡す外部 ID。|
