{{- $subject := cond (eq (.Get "product") "worker") "The Worker" "The Agent" -}}
| Field | Description |
|---|---|
| `azure_client_id` | Client ID of a user-assigned Managed Identity, or of a service principal. |
| `azure_tenant_id` | Tenant ID for service principal authentication. Required together with `azure_client_id` and a client secret or certificate. |
| `azure_client_secret` | Client secret for service principal authentication. |
| `azure_client_certificate_path` | Path to a PEM or PKCS12 certificate file for service principal certificate authentication. |
| `azure_client_certificate_password` | Password for the certificate file (if password-protected). |
| `azure_client_send_certificate_chain` | Set to `true` to send the full certificate chain when using certificate authentication. |

{{ $subject }} selects the authentication method based on which fields you set:
- **Service principal with secret**: `azure_tenant_id` + `azure_client_id` + `azure_client_secret`
- **Service principal with certificate**: `azure_tenant_id` + `azure_client_id` + `azure_client_certificate_path`
- **User-assigned Managed Identity**: `azure_client_id` only
- **Default Azure Credential** (recommended): omit all `azure_session` fields
