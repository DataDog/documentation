{{- $subject := cond (eq (.Get "product") "worker") "The Worker" "The Agent" -}}
| 필드 | 설명 |
|---|---|
| `azure_client_id` | 사용자 할당 관리형 ID 또는 서비스 주체의 클라이언트 ID. |
| `azure_tenant_id` | 서비스 주체 인증을 위한 테넌트 ID. `azure_client_id` 및 클라이언트 암호 또는 인증서와 함께 필요합니다. |
| `azure_client_secret` | 서비스 주체 인증을 위한 클라이언트 암호. |
| `azure_client_certificate_path` | 서비스 주체 인증서 인증을 위한 PEM 또는 PKCS12 인증서 파일의 경로. |
| `azure_client_certificate_password` | 인증서 파일의 비밀번호(비밀번호로 보호된 경우). |
| `azure_client_send_certificate_chain` | 인증서 인증을 사용할 때 전체 인증서 체인을 보내려면 `true`로 설정하세요. |

{{ $subject }}는 설정한 필드에 따라 인증 방법을 선택합니다.
- **시크릿을 사용하는 서비스 주체**: `azure_tenant_id` + `azure_client_id` + `azure_client_secret`
- **인증서를 사용하는 서비스 주체**: `azure_tenant_id` + `azure_client_id` + `azure_client_certificate_path`
- **사용자 할당 관리형 ID**: `azure_client_id`만
- **기본 Azure 자격 증명**(권장): 모든 `azure_session` 필드 생략
