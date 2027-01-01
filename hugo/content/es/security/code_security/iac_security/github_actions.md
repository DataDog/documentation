---
description: Utilice Datadog y GitHub Actions para ejecutar análisis de IaC Security
  en una canalización de CI.
further_reading:
- link: /security/code_security/iac_security/
  tag: Documentación
  text: IaC Security
- link: /security/code_security/iac_security/setup
  tag: Documentación
  text: Configurar IaC Security
- link: /security/code_security/iac_security/iac_rules/
  tag: Documentación
  text: Reglas de IaC Security
- link: https://www.datadoghq.com/blog/github-actions-iac-security/
  tag: Blog
  text: 'Detectar errores de configuración de CI/CD antes que los bots: Asegurar GitHub
    Actions con Datadog IaC Security'
title: IaC Security y GitHub Actions
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">IaC Security con GitHub Actions no es compatible con el {{< region-param key=dd_site code="true" >}} sitio.</div>
{{% /site-region %}}

El [`datadog-iac-scanner-github-action`][2] ejecuta [Datadog IaC Scanner][7] en sus flujos de trabajo de GitHub Action con cada envío de cambios. Detecta configuraciones incorrectas en archivos de Infrastructure as Code y luego carga los resultados en [IaC Security][1].

## Plataformas compatibles {#supported-platforms}

| SO      | Arquitectura    |
|---------|-----------------|
| Linux   | x86_64, arm64   |
| macOS   | x86_64, arm64   |
| Windows | x86_64          |

## Requisitos previos {#prerequisites}

Antes de comenzar, asegúrese de tener:

- Una [clave de API de Datadog y una clave de aplicación][5], almacenadas como [secretos en su repositorio de GitHub][4] (`DD_API_KEY` y `DD_APP_KEY`).
- Su [sitio de Datadog][6] (por ejemplo, `datadoghq.com` o `datadoghq.eu`).

## Configuración {#setup}

Para agregar el escaneo de IaC a su flujo de trabajo de GitHub Actions, cree un archivo `.github/workflows/datadog-iac-scanning.yml` en su repositorio con el siguiente contenido:

```yaml
name: Datadog Infrastructure as Code Security
on: [push]

permissions:
  contents: read

jobs:
  iac-scanning:
    runs-on: ubuntu-latest
    name: Datadog IaC Scanner
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check infrastructure code for security misconfigurations
      id: datadog-iac-scanning
      uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: datadoghq.com
```

### Entradas opcionales {#optional-inputs}

Además de las entradas requeridas `dd_api_key`, `dd_app_key` y `dd_site`, puede configurar los siguientes parámetros opcionales en su archivo de flujo de trabajo:

| Nombre         | Descripción                                                                                                  | Valor predeterminado         |
|--------------|--------------------------------------------------------------------------------------------------------------|-----------------|
| `paths`      | Lista separada por comas de directorios y archivos para escanear.                                                       | `.`             |
| `extra_args` | Argumentos adicionales que se pasan al escáner de IaC.                                                              |                 |
| `datadog_ci_extra_args` | Argumentos adicionales que se pasan al comando de carga `datadog-ci`.                                     |                 |

## Ejemplos {#examples}

### Escanear directorios y archivos específicos {#scan-specific-directories-and-files}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    paths: prepare,deploy,configs/config1.yaml
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

### Cargar resultados en un sitio de Datadog diferente {#upload-results-to-a-different-datadog-site}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    dd_site: datadoghq.eu
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/security/code_security/iac_security/
[2]: https://github.com/DataDog/datadog-iac-scanner-github-action
[3]: https://github.com/DataDog/datadog-ci
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: /es/account_management/api-app-keys/
[6]: /es/getting_started/site/
[7]: https://github.com/DataDog/datadog-iac-scanner