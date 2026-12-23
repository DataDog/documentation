| Champ | Description |
|---|---|
| `aws_region` | Région AWS (par exemple, `us-east-1`). |
| `aws_access_key_id` | ID de clé d'accès AWS statique. À utiliser avec `aws_secret_access_key`. |
| `aws_secret_access_key` | Clé d'accès secrète AWS statique. Utilisez avec `aws_access_key_id`. |
| `aws_profile` | Profil nommé issu du fichier de configuration AWS partagé (`~/.aws/config`). |
| `aws_role_arn` | ARN du rôle IAM à assumer avec `sts:AssumeRole`. |
| `aws_external_id` | ID externe à transmettre lors de l'utilisation d'un rôle inter-comptes. |
