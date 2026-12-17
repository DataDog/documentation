| 필드                         | 설명                                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vault_auth_type`             | 인증 메서드. 지원되는 값: `aws`, `kubernetes`. 설정하지 않으면 제공된 자격 증명에 따라 AppRole, userpass 또는 LDAP가 사용됩니다. |
| `vault_role_id`               | AppRole 역할 ID. `vault_secret_id`와 함께 사용하세요.                                                                                                          |
| `vault_secret_id`             | AppRole 시크릿 ID. `vault_role_id`와 함께 사용하세요.                                                                                                          |
| `vault_username`              | userpass 인증을 위한 사용자 이름. `vault_password`과 함께 사용하세요.                                                                                      |
| `vault_password`              | userpass 인증을 위한 비밀번호. `vault_username`과 함께 사용하세요.                                                                                      |
| `vault_ldap_username`         | LDAP 인증을 위한 사용자 이름. `vault_ldap_password`과 함께 사용하세요.                                                                                     |
| `vault_ldap_password`         | LDAP 인증을 위한 비밀번호. `vault_ldap_username`과 함께 사용하세요.                                                                                     |
| `vault_aws_role`              | AWS IAM 인증을 위한 Vault 역할 이름. `vault_auth_type: aws`일 때 필수입니다.                                                                     |
| `vault_aws_iam_server_id`     | 재전송 공격을 방지하는 데 사용되는 `X-Vault-AWS-IAM-Server-ID` 헤더의 값.                                                                     |
| `aws_region`                  | IAM 인증 요청을 위한 AWS 리전. 기본값은 `us-east-1`입니다.                                                                                  |
| `vault_kubernetes_role`       | Kubernetes 인증을 위한 Vault 역할 이름. `vault_auth_type: kubernetes`일 때 필수입니다.                                                           |
| `vault_kubernetes_jwt`        | 문자열 형태의 Kubernetes 서비스 계정 JWT 토큰.                                                                                                     |
| `vault_kubernetes_jwt_path`   | Kubernetes JWT 토큰 파일의 경로. 기본값은 `/var/run/secrets/kubernetes.io/serviceaccount/token`입니다.                                             |
| `vault_kubernetes_mount_path` | Kubernetes 인증 방법을 위한 Vault 마운트 경로.                                                                                                      |
| `implicit_auth`               | 인증을 건너뛰고 Vault 클라이언트 환경에 이미 설정된 토큰(예: `VAULT_TOKEN`)을 사용하려면 `true`로 설정하세요.                      |
