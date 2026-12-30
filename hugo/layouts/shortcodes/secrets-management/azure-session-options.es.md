{{- $subject := cond (eq (.Get "product") "worker") "The Worker" "The Agent" -}}
| Campo | Descripción |
|---|---|
| `azure_client_id` | ID de cliente de una Identidad administrada asignada por el usuario, o de una entidad de servicio. |
| `azure_tenant_id` | ID de inquilino para la autenticación de entidad de servicio. Requerido junto con `azure_client_id` y un secreto de cliente o certificado. |
| `azure_client_secret` | Secreto de cliente para la autenticación de entidad de servicio. |
| `azure_client_certificate_path` | Ruta a un archivo de certificado PEM o PKCS12 para la autenticación de certificado de entidad de servicio. |
| `azure_client_certificate_password` | Contraseña para el archivo de certificado (si está protegido por contraseña). |
| `azure_client_send_certificate_chain` | Establezca en `true` para enviar la cadena de certificados completa al usar la autenticación mediante certificado. |

{{ $subject }} selecciona el método de autenticación según los campos que establezca:
- **Entidad de servicio con secreto**: `azure_tenant_id` + `azure_client_id` + `azure_client_secret`
- **Entidad de servicio con certificado**: `azure_tenant_id` + `azure_client_id` + `azure_client_certificate_path`
- **Identidad administrada asignada por el usuario**: `azure_client_id` solamente
- **Credencial predeterminada de Azure** (recomendado): omita todos los campos `azure_session`
