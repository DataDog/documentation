Para agregar un destino adicional a un grupo de procesadores, haga clic en el signo más (**+**) a la derecha del grupo de procesadores.

Para eliminar un destino, haga clic en el icono de papelera en la parte superior derecha del destino.
- Si elimina un destino de un grupo de procesadores que tiene varios destinos, solo se elimina ese destino.
- Si elimina un destino de un grupo de procesadores que solo tiene un destino, se eliminan tanto el destino como el grupo de procesadores.

Debe eliminar el destino para evitar que el Worker le envíe eventos. Deshabilitar todos los procesadores asociados con el destino no lo deshabilita. El Worker continúa enviándole eventos.

**Notas**:
- Un pipeline debe tener al menos un destino. Si un grupo de procesadores solo tiene un destino, ese destino no se puede eliminar.
- Puede agregar un total de 20 destinos para una canalización.
- Si agrega varios destinos del mismo tipo a una canalización, debe usar [Secrets Management][101]. Por ejemplo, si agrega dos destinos de cliente HTTP para dos clientes HTTP diferentes, debe usar identificadores de secreto para los URI de cliente HTTP. No puede usar el `DESTINATION_HTTP_CLIENT_URI` predeterminado para almacenar los dos URI de cliente HTTP diferentes.

[101]: /es/observability_pipelines/configuration/secrets_management/