{{- $subject := cond (eq (.Get "product") "worker") "The Worker" "The Agent" -}}
| Champ | Description |
|---|---|
| `azure_client_id` | Client ID d'une user-assigned Managed Identity, ou d'un service principal. |
| `azure_tenant_id` | Tenant ID pour l'authentification par service principal. Requis avec `azure_client_id` et un secret client ou un certificat. |
| `azure_client_secret` | Secret client pour l'authentification par principal de service. |
| `azure_client_certificate_path` | Chemin d'accès à un fichier de certificat PEM ou PKCS12 pour l'authentification par certificat du service principal. |
| `azure_client_certificate_password` | Mot de passe du fichier de certificat (si protégé par mot de passe). |
| `azure_client_send_certificate_chain` | Définissez la valeur sur `true` pour envoyer la chaîne de certificats complète lorsque vous utilisez l'authentification par certificat. |

{{ $subject }} sélectionne la méthode d'authentification en fonction des champs que vous définissez :
- **Service principal avec secret** : `azure_tenant_id` + `azure_client_id` + `azure_client_secret`
- **Service principal avec certificat** : `azure_tenant_id` + `azure_client_id` + `azure_client_certificate_path`
- **User-assigned Managed Identity** : `azure_client_id` uniquement
- **Default Azure Credential** (recommandé) : omettez tous les champs `azure_session`
