Para agregar otra fuente a su canalización:

1. Haga clic en **Add another source** en la parte inferior del cuadro Sources.
1. Seleccione una fuente del menú desplegable y configúrela.

**Notas**:

- Puede agregar un total de 10 fuentes para una canalización.
- Si agrega varias fuentes del mismo tipo a una canalización, debe usar [Secrets Management][101]. Por ejemplo, si agrega dos fuentes HTTP Client para dos clientes HTTP diferentes, debe usar identificadores de secreto para la URL del punto de conexión del cliente HTTP. No puede usar el `SOURCE_HTTP_CLIENT_ENDPOINT_URL` predeterminado para almacenar dos URI de cliente HTTP diferentes.

[101]: /es/observability_pipelines/configuration/secrets_management/
