| Field | Description |
|---|---|
| `aws_region` | AWS region (for example, `us-east-1`). |
| `aws_access_key_id` | Static AWS access key ID. Use with `aws_secret_access_key`. |
| `aws_secret_access_key` | Static AWS secret access key. Use with `aws_access_key_id`. |
| `aws_profile` | Named profile from the shared AWS Config file (`~/.aws/config`). |
| `aws_role_arn` | IAM role ARN to assume with `sts:AssumeRole`. |
| `aws_external_id` | External ID to pass when assuming a cross-account role. |
