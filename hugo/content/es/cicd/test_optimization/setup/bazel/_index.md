---
aliases:
- /es/tests/setup/bazel/
description: Configure Test Optimization para los objetivos de prueba de Bazel con
  las reglas oficiales de Bazel de Datadog.
further_reading:
- link: /tests/setup/
  tag: Documentación
  text: Configure Test Optimization
- link: /tests/explorer/
  tag: Documentación
  text: Explorar resultados de pruebas y rendimiento
- link: /tests/troubleshooting/
  tag: Documentación
  text: Solución de problemas de Test Optimization
title: Configure Test Optimization con Bazel
---
Datadog proporciona reglas oficiales de Bazel para Test Optimization. Utilice estas reglas para configurar los objetivos de prueba de Bazel. Las reglas leen los metadatos de Test Optimization, escriben archivos de carga útil locales durante la ejecución de las pruebas y cargan los resultados de las pruebas a Datadog una vez que se completan las pruebas de Bazel. Consulte todas las reglas en el [`DataDog/rules_test_optimization`repositorio](https://github.com/DataDog/rules_test_optimization) .

La integración de Bazel obtiene los metadatos de Datadog fuera de la ejecución de las pruebas. Durante la resolución de módulos o repositorios, Bazel recupera los metadatos de Test Optimization de Datadog y los expone a través de un repositorio generado. Durante la ejecución de las pruebas, las macros específicas del lenguaje pasan la ubicación de los metadatos al proceso de prueba y configuran las cargas útiles para que se escriban en `TEST_UNDECLARED_OUTPUTS_DIR`. Después de que finalicen las pruebas, ejecute los objetivos doctor y uploader con `bazel run`.

[Test Impact Analysis][1] y la [configuración de cobertura][5] automática no son compatibles con Bazel.

## Páginas de configuración de lenguaje {#language-setup-pages}

Utilice la página de configuración específica del lenguaje para sus objetivos de prueba de Bazel:

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/bazel/go/" src="integrations_logos/golang-avatar.png" alt="Go" >}}
  {{< image-card href="/tests/setup/bazel/java/" src="integrations_logos/java_avatar.svg" alt="Java" >}}
  {{< image-card href="/tests/setup/bazel/python/" src="integrations_logos/python_avatar.svg" alt="Python" >}}
{{< /card-grid >}}

## Compatibilidad {#compatibility}

Esta sección incluye páginas de configuración para los objetivos de prueba de los siguientes lenguajes:

| Lenguaje | Macro de Bazel | Notas |
|---|---|---|
| Java | `dd_topt_java_test` | Requiere una etiqueta `dd-java-agent`JAR . Consulte [compatibilidad con Java][2]. |
| Python | `dd_topt_py_test` | Admite el ejecutor administrado `pytest` y los wrappers de pytest del repositorio. Consulte [compatibilidad con Python][3]. |
| Go | `dd_topt_go_test` | Compila cada prueba con un SDK de Go que `ddtest instrument` prepara. Consulte [compatibilidad con Go][4]. |

Utilice la versión `datadog-rules-test-optimization` y el pin que se muestran en cada página de configuración de lenguaje.

## Cómo funciona el flujo de configuración de Bazel {#how-the-bazel-setup-flow-works}

Para obtener guías de configuración detalladas, consulte las [páginas de configuración específicas del lenguaje](#language-setup-pages). A grandes rasgos, la configuración de Bazel tiene cuatro partes:

1. Agregue el módulo `datadog-rules-test-optimization` y el módulo complementario para su lenguaje a `MODULE.bazel`.
1. Configure un repositorio de sincronización con su nombre de servicio de Datadog, nombre de tiempo de ejecución y versión de tiempo de ejecución.
1. Reemplace la regla de prueba de lenguaje con la macro de Bazel de Datadog para cada objetivo de prueba instrumentado.
1. Ejecute pruebas, valide las cargas útiles locales con el objetivo doctor, valide el enriquecimiento con una simulación de uploader y luego cargue las cargas útiles.

Para la ejecución remota, configure Bazel para descargar los resultados de las pruebas localmente:

```text
test:test-optimization --remote_download_outputs=all
```

Sin directorios `test.outputs` locales, doctor y uploader no pueden inspeccionar los archivos de carga útil después de `bazel test`.

## Cargar cargas útiles {#upload-payloads}

Ejecute el flujo de carga después de que se completen sus pruebas de Bazel. Reemplace `//tools/test_optimization` por el paquete donde declaró los objetivos doctor y uploader:

```bash
bazel test --config=test-optimization //...
bazel run --config=test-optimization //tools/test_optimization:dd_test_optimization_doctor
bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads -- --dry-run --validate-enrichment
DD_API_KEY=<DATADOG_API_KEY> DD_SITE=<DATADOG_SITE> bazel run --config=test-optimization //tools/test_optimization:dd_upload_payloads
```

No pase variables de `DD_API_KEY`, `DD_SITE`, `DD_GIT_*` ni del punto de conexión de carga a través de `--test_env`. Transmita los metadatos de sincronización con `--repo_env` y pase las credenciales de carga solo al entorno de ejecución de uploader.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/test_impact_analysis/
[2]: /es/tests/setup/bazel/java/#compatibility
[3]: /es/tests/setup/bazel/python/#compatibility
[4]: /es/tests/setup/bazel/go/#compatibility
[5]: /es/code_coverage/configuration/