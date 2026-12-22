Datadog asocia los resultados de los análisis de código y bibliotecas con los servicios y equipos de Datadog para dirigir automáticamente los hallazgos a los propietarios correspondientes. Esto permite tener visibilidad a nivel de servicio, flujos de trabajo basados en la asignación de responsables y una corrección más rápida. Para los hallazgos de Análisis de código estático, Software Composition Analysis, Secret Scanning y IaC Security, los servicios asignados también proporcionan [contexto de tiempo de ejecución](/security/code_security/runtime_context/).

Para determinar a qué servicios pertenece un hallazgo, Datadog combina los resultados de varias fuentes de asignación. Cada fuente puede asignar un hallazgo a uno o más servicios, y Datadog mantiene cada asignación válida en lugar de seleccionar una sola fuente o servicio:

- **Ubicaciones de código del Software Catalog (recomendadas)**: El campo `codeLocations` en sus definiciones de servicio. Consulte [Asignación mediante el Software Catalog](#mapping-using-the-software-catalog-recommended).
- **Datos de tiempo de ejecución de sus servicios**: Los directorios desde los que sus servicios cargan código y que el tracer de Datadog informa cuando [la función de autocompletado y búsqueda de Dynamic Instrumentation](/tracing/trace_collection/dynamic_instrumentation/symdb/) está habilitada. Disponible para servicios de Java, Python y .NET.
- **Análisis de repositorio**: Datadog analiza los repositorios vinculados a sus servicios para detectar los puntos de entrada y las dependencias de cada servicio. Datadog también lee archivos de despliegue que hacen referencia a un servicio, como Dockerfiles y manifiestos YAML.
- **Error Tracking**: Rutas de archivo en las trazas de pila que Error Tracking recopiló de sus servicios en los últimos 30 días. Los archivos en el mismo directorio que un archivo en una traza de pila se asignan al servicio que informó el error.
- **Inferencia de servicio a partir de rutas de archivo o nombres de repositorio**: Se utiliza solo cuando ninguna de las otras fuentes devuelve una asignación. Consulte [Inferencia de servicio a partir de rutas de archivo o nombres de repositorio](#service-inference-from-file-paths-or-repository-names).

Una asignación significa que el archivo del hallazgo está relacionado con el servicio. No confirma que el archivo forme parte de la versión desplegada del servicio. Las asignaciones se aplican a nivel de directorio, por lo que los archivos en el mismo directorio se asignan a los mismos servicios. Para los repositorios que Datadog identifica como forks, Datadog utiliza únicamente las ubicaciones de código del Software Catalog.

<div class="alert alert-danger">
El uso de definiciones de servicio que incluyen ubicaciones de código en Software Catalog es la única forma de controlar explícitamente cómo se asignan los hallazgos a los servicios. Las ubicaciones de código agregan asignaciones; no eliminan asignaciones de las otras fuentes. Las otras fuentes no son configurables por el usuario y dependen de datos de otros productos de Datadog, como APM y Source Code Integration.
</div>

### Asignación mediante el Software Catalog (recomendada) {#mapping-using-the-software-catalog-recommended}

Los servicios en Software Catalog identifican el contenido de su base de código mediante el campo `codeLocations`. Este campo está disponible en **Software Catalog [versión de esquema `v3`][101]** y permite que un servicio especifique:

* una URL del repositorio

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
```

* una o más rutas de código dentro de ese repositorio

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
```

Si desea que todos los archivos de un repositorio se asocien con un servicio, puede usar el glob `**` de la siguiente manera:

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

El esquema para este campo se describe en el [modelo de entidad de Software Catalog][102].

Datadog revisa todas las definiciones de Software Catalog y verifica si la ruta del archivo del hallazgo coincide. Para que un hallazgo se asigne a un servicio a través de `codeLocations`, debe contener una ruta de archivo. 

Es posible que algunos hallazgos no contengan una ruta de archivo. En esos casos, Datadog no puede evaluar `codeLocations` para ese hallazgo, y este mecanismo se omite.

<div class="alert alert-danger">
Los servicios definidos con un esquema v2.x de Software Catalog no admiten codeLocations. Las definiciones existentes se pueden actualizar al esquema v3 en Software Catalog. Una vez completada la migración, los cambios pueden tardar hasta 24 horas en aplicarse a los hallazgos. Si no puede actualizar a la v3, Datadog asigna los hallazgos con las otras fuentes descritas en esta sección. Estas dependen de heurísticas menos precisas, por lo que la precisión puede variar según el producto de Code Security y su uso de otras funciones de Datadog.
</div>

#### Ejemplo (esquema v3) {#example-v3-schema}

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

#### Hallazgo de SAST {#sast-finding}

Si apareciera una vulnerabilidad en `github.com/org/myrepo` en `/src/billing/models/payment.py`, al usar `codeLocations` para `billing-service`, Datadog agregaría `billing-service` como servicio propietario. Si su servicio define un `owner` (ver arriba), entonces Datadog también vincula ese equipo al hallazgo. En este caso, el hallazgo se vincularía al `billing-team`.

#### Hallazgo de SCA {#sca-finding}

Si se declarara una biblioteca en `github.com/org/myrepo` en `/go.mod`, Datadog no la asociaría con `billing-service` mediante las ubicaciones de código.

En cambio, si se declarara en `github.com/org/billing-service` en `/go.mod`, Datadog la asociaría con `billing-service` debido al glob `“**”` que abarca todos los archivos. En consecuencia, Datadog vincularía el hallazgo al `billing-team`.

<div class="alert alert-info">
Datadog asigna un hallazgo a cada servicio cuyas ubicaciones de código coincidan con la ruta de archivo del hallazgo.
</div>

### Inferencia de servicio a partir de rutas de archivo o nombres de repositorio {#service-inference-from-file-paths-or-repository-names}

Cuando ninguna de las otras fuentes de asignación devuelve un servicio, Datadog inspecciona los patrones de nomenclatura en el repositorio y las rutas de archivo.

Datadog evalúa si:

  - La ruta de archivo contiene identificadores que coinciden con un servicio conocido.
  - El nombre del repositorio corresponde a un nombre de servicio.

Al utilizar la ruta de archivo del hallazgo, Datadog realiza una búsqueda inversa en cada segmento de ruta hasta que encuentra un servicio coincidente o agota todas las opciones. 

Por ejemplo, si un hallazgo ocurre en `github.com/org/checkout-service` en `/foo/bar/baz/main.go`, Datadog toma el último segmento de ruta, `main`, y verifica si algún servicio de Software Catalog utiliza ese nombre. Si hay una coincidencia, el hallazgo se atribuye a ese servicio. Si no, el proceso continúa con `baz`, luego `bar`, y así sucesivamente.

Cuando se han probado todas las opciones, Datadog verifica si el nombre del repositorio, `checkout-service`, coincide con un nombre de servicio de Software Catalog. Si no se encuentra ninguna coincidencia, Datadog no logra vincular su hallazgo mediante Software Catalog.

Este mecanismo ayuda a que los hallazgos reciban una atribución de servicio cuando no se aplica ninguna otra fuente de asignación.

### Vincule los hallazgos a los equipos a través de Code Owners {#link-findings-to-teams-through-code-owners}

Si Datadog vincula su hallazgo a un servicio, entonces el equipo que posee ese servicio (si está definido) se asocia automáticamente con ese hallazgo. 

Independientemente de si Datadog vincula con éxito un hallazgo a un servicio (y a un equipo de Datadog), Datadog utiliza la información `CODEOWNERS` del repositorio de su hallazgo para vincular los equipos de Datadog y GitHub a sus hallazgos.

<div class="alert alert-info">
Debe asignar con precisión los equipos de su proveedor de Git a sus <a href="https://docs.datadoghq.com/account_management/teams/">Datadog Teams</a> para que la atribución de equipos funcione correctamente.
</div>

