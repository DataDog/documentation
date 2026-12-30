---
further_reading:
- link: /api/latest/synthetics
  tag: API
  text: Synthetics API
- link: https://www.datadoghq.com/blog/private-synthetic-monitoring/
  tag: Blog
  text: Pruebe aplicaciones en instalaciones propias con ubicaciones privadas de Datadog
    Synthetic
- link: /synthetics/browser_tests
  tag: Documentación
  text: Obtenga más información sobre las pruebas de navegador
title: Administre sus pruebas de navegador mediante programación
---
## Descripción general {#overview}

{{< partial name="synthetics/access-token-enforcement.html" >}}

Monitorear su aplicación de extremo a extremo es crucial para comprender la experiencia de sus usuarios. El [grabador de pruebas de Datadog][1] le permite simplificar la configuración para estos flujos de trabajo de prueba complejos. Sin embargo, es posible que desee administrar sus recursos de Synthetics mediante programación y definir pruebas de navegador con la API o a través de [Terraform][14].

## Administre sus pruebas de navegador con la API {#manage-your-browser-tests-with-the-api}

Datadog recomienda crear sus pruebas de navegador en la interfaz de usuario de Datadog primero y recuperar las configuraciones de sus pruebas con la API.

1. [Cree una prueba de navegador][2] y [guarde una grabación][3].
2. Utilice el [punto de conexión para obtener la lista de todas las pruebas][4] para recuperar la lista de todas las pruebas de Synthetic Monitoring.
3. Filtre por `type: browser` y recupere el `public_ids` de las pruebas de navegador que desea administrar mediante la API. 
4. Utilice el [punto de conexión para obtener una prueba de navegador][5] para recuperar los archivos de configuración de cada prueba de navegador.

Puede almacenar los archivos de configuración de las pruebas de navegador para su uso posterior o utilizarlos para duplicar, actualizar y eliminar sus pruebas de navegador mediante programación.

## Administre sus pruebas de navegador con Terraform {#manage-your-browser-tests-with-terraform}

Puede utilizar el [proveedor de Terraform de Datadog][6] para crear y administrar pruebas de navegador y recursos de Synthetics asociados mediante programación a través de una configuración de Terraform. También puede [importar][7] sus recursos existentes a su configuración de Terraform o hacer referencia a recursos existentes como [fuentes de datos][9] externas.

### Pruebas de navegador {#browser-tests}

El [recurso de prueba Synthetic][8], con `type` establecido en `browser`, se puede utilizar para crear y administrar sus pruebas de navegador a través de Terraform. 

### Ubicaciones privadas {#private-locations}

Si necesita ejecutar sus pruebas Synthetic desde ubicaciones personalizadas o seguras, puede utilizar el [recurso de ubicación privada][10] para crear y administrar ubicaciones privadas desde las cuales ejecutar sus pruebas. Obtenga más información en la página de [ubicaciones privadas][11].

### Variables globales y locales {#global-and-local-variables}

Utilice el [recurso de variable global de Synthetics][12] para crear y administrar variables globales de Synthetics, que pueden compartirse de forma segura entre pruebas. También puede crear [variables locales con funciones integradas][15] específicas para pruebas definiendo el esquema anidado [config_variable][16] con `type = "text"` en sus recursos de pruebas Synthetic.

### Límite de concurrencia {#concurrency-cap}

El [recurso de límite de concurrencia de pruebas Synthetic][13] le permite limitar la cantidad de pruebas Synthetic que se ejecutan en paralelo.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://chrome.google.com/webstore/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[2]: /es/getting_started/synthetics/browser_test#create-a-browser-test
[3]: /es/getting_started/synthetics/browser_test#create-recording
[4]: /es/api/latest/synthetics/#get-the-list-of-all-tests
[5]: /es/api/latest/synthetics/#get-a-browser-test
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[7]: https://developer.hashicorp.com/terraform/cli/import
[8]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
[9]: https://developer.hashicorp.com/terraform/language/data-sources
[10]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_private_location
[11]: /es/synthetics/private_locations
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_global_variable
[13]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_concurrency_cap
[14]: https://www.terraform.io/
[15]: https://docs.datadoghq.com/es/synthetics/api_tests/http_tests/?tab=requestoptions#create-local-variables
[16]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test#nested-schema-for-config_variable