| Campo         | Descripción                                                                      |
| ------------- | -------------------------------------------------------------------------------- |
| `ca_cert`     | Ruta a un archivo de certificado de CA codificado en PEM.                                       |
| `ca_path`     | Ruta a un directorio de archivos de certificados de CA codificados en PEM.                         |
| `client_cert` | Ruta a un archivo de certificado de cliente codificado en PEM para mTLS.                          |
| `client_key`  | Ruta al archivo de la clave privada del certificado de cliente.                         |
| `tls_server`  | Nombre del servidor esperado para la verificación de SNI de TLS.                                   |
| `insecure`    | Establezca en `true` para deshabilitar la verificación de certificados TLS. No lo utilice en producción. |
