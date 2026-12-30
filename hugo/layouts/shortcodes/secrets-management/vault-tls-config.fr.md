| Champ         | Description                                                                      |
| ------------- | -------------------------------------------------------------------------------- |
| `ca_cert`     | Chemin vers un fichier de certificat d'autorité de certification encodé en PEM.                                       |
| `ca_path`     | Chemin vers un répertoire de fichiers de certificats d'autorité de certification encodés en PEM.                         |
| `client_cert` | Chemin vers un fichier de certificat client encodé en PEM pour le mTLS.                          |
| `client_key`  | Chemin vers le fichier de clé privée du certificat client.                         |
| `tls_server`  | Nom de serveur attendu pour la vérification SNI TLS.                                   |
| `insecure`    | Définissez la valeur sur `true` pour désactiver la vérification du certificat TLS. Ne pas utiliser en production. |
