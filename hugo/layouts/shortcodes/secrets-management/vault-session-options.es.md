| Campo                         | Descripción                                                                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vault_auth_type`             | Método de autenticación. Valores admitidos: `aws`, `kubernetes`. Cuando no se establece, se utiliza AppRole, userpass o LDAP según las credenciales proporcionadas. |
| `vault_role_id`               | ID de rol de AppRole. Úselo con `vault_secret_id`.                                                                                                          |
| `vault_secret_id`             | ID secreto de AppRole. Úselo con `vault_role_id`.                                                                                                          |
| `vault_username`              | Nombre de usuario para la autenticación userpass. Úselo con `vault_password`.                                                                                      |
| `vault_password`              | Contraseña para la autenticación userpass. Úselo con `vault_username`.                                                                                      |
| `vault_ldap_username`         | Nombre de usuario para la autenticación LDAP. Úselo con `vault_ldap_password`.                                                                                     |
| `vault_ldap_password`         | Contraseña para la autenticación LDAP. Úselo con `vault_ldap_username`.                                                                                     |
| `vault_aws_role`              | Nombre del rol de Vault para la autenticación IAM de AWS. Requerido cuando `vault_auth_type: aws`.                                                                     |
| `vault_aws_iam_server_id`     | Valor para el encabezado `X-Vault-AWS-IAM-Server-ID`, utilizado para prevenir ataques de repetición.                                                                     |
| `aws_region`                  | Región de AWS para las solicitudes de autenticación IAM. El valor predeterminado es `us-east-1`.                                                                                  |
| `vault_kubernetes_role`       | Nombre del rol de Vault para la autenticación de Kubernetes. Requerido cuando `vault_auth_type: kubernetes`.                                                           |
| `vault_kubernetes_jwt`        | Token JWT de la cuenta de servicio de Kubernetes como una cadena.                                                                                                     |
| `vault_kubernetes_jwt_path`   | Ruta al archivo de token JWT de Kubernetes. El valor predeterminado es `/var/run/secrets/kubernetes.io/serviceaccount/token`.                                             |
| `vault_kubernetes_mount_path` | Ruta de montaje de Vault para el método de autenticación de Kubernetes.                                                                                                      |
| `implicit_auth`               | Establezca en `true` para omitir la autenticación y usar el token ya configurado en el entorno del cliente de Vault (por ejemplo, `VAULT_TOKEN`).                      |
