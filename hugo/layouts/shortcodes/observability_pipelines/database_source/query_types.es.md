El Worker puede ejecutar dos tipos de consultas:

- **Consultas por lotes**: El Worker ejecuta la misma consulta de base de datos cada vez y devuelve todos los resultados especificados. Esta opción no realiza un seguimiento de las filas que consultó anteriormente. Un caso de uso sería extraer la misma tabla de estados financieros mensuales de una base de datos.
- **Consultas incrementales**: El Worker rastrea qué filas de datos ya se han extraído. El Worker utiliza una [columna incremental](#incremental-columns) y el [valor de punto de control](#checkpoint-values) para determinar el conjunto de datos más reciente que se debe extraer.
