---
aliases:
- /es/security/cloud_security_management/setup/csm_cloud_workload_security/agent/ecs_ec2
- /es/security/cloud_security_management/setup/csm_pro/agent/ecs_ec2/
- /es/security/cloud_security_management/setup/csm_enterprise/agent/ecs_ec2/
code_lang: ecs_ec2
code_lang_weight: 70
title: Configuración de Cloud Security en ECS EC2
type: multi-code-lang
---
Utilice las siguientes instrucciones para habilitar Misconfigurations y Cloud Security Vulnerabilities.

{{< partial name="security-platform/CSW-billing-note.html" >}}


## Requisitos previos {#prerequisites}

- Datadog Agent versión `7.46` o superior.

## Instalación {#installation}

Agregue las siguientes variables de entorno a su `datadog-agent`definición de contenedor :

```json
{
  "containerDefinitions": [
    {
      "name": "datadog-agent",
      ...
      "mountPoints": [
        {
          "sourceVolume": "docker_sock",
          "containerPath": "/var/run/docker.sock",
          "readOnly": true
        },
        {
          "sourceVolume": "proc",
          "containerPath": "/host/proc/",
          "readOnly": true
        },
        {
          "sourceVolume": "cgroup",
          "containerPath": "/host/sys/fs/cgroup",
          "readOnly": true
        },
        {
          "sourceVolume": "passwd",
          "containerPath": "/etc/passwd",
          "readOnly": true
        },
        {
          "sourceVolume": "os_release",
          "containerPath": "/host/etc/os-release",
          "readOnly": true
        },
        {
          "sourceVolume": "kernel_debug",
          "containerPath": "/sys/kernel/debug"
        },
        {
          "sourceVolume": "root",
          "containerPath": "/host/root",
          "readOnly": true
        }
      ],
      ...
      "environment": [
        ...
        {
          "name": "DD_COMPLIANCE_CONFIG_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_COMPLIANCE_CONFIG_HOST_BENCHMARKS_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_SYSTEM_PROBE_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_SBOM_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_SBOM_CONTAINER_IMAGE_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_CONTAINER_IMAGE_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_SBOM_HOST_ENABLED",
          "value": "true"
        },
        {
          "name": "DD_SBOM_CONTAINER_IMAGE_ANALYZERS",
          "value": "os languages"
        },
        {
          "name": "DD_SBOM_HOST_ANALYZERS",
          "value": "os languages"
        },
        {
          "name": "HOST_ROOT",
          "value": "/host/root"
        }
      ],
      "linuxParameters": {
        "capabilities": {
          "add": [
            "SYS_ADMIN",
            "SYS_RESOURCE",
            "SYS_PTRACE",
            "NET_ADMIN",
            "NET_BROADCAST",
            "NET_RAW",
            "IPC_LOCK",
            "CHOWN"
          ]
        }
      }
    }
  ],
  ...
  "volumes": [
    {
      "name": "docker_sock",
      "host": {
        "sourcePath": "/var/run/docker.sock"
      }
    },
    {
      "name": "proc",
      "host": {
        "sourcePath": "/proc/"
      }
    },
    {
      "name": "cgroup",
      "host": {
        "sourcePath": "/sys/fs/cgroup/"
      }
    },
    {
      "name": "passwd",
      "host": {
        "sourcePath": "/etc/passwd"
      }
    },
    {
      "name": "os_release",
      "host": {
        "sourcePath": "/etc/os-release"
      }
    },
    {
      "name": "kernel_debug",
      "host": {
        "sourcePath": "/sys/kernel/debug"
      }
    },
    {
      "name": "root",
      "host": {
        "sourcePath": "/"
      }
    }
  ],
  "requiresCompatibilities": [
    "EC2"
  ]
}
```

**Nota**: El `languages`analizador  requiere Datadog Agent **7.70 o posterior**. Cuando está habilitado, detecta vulnerabilidades en bibliotecas de aplicaciones administradas por los administradores de paquetes enumerados en [Administradores de paquetes de bibliotecas de aplicaciones compatibles](#supported-application-library-package-managers), además de los paquetes del SO. Cuando se omiten `DD_SBOM_CONTAINER_IMAGE_ANALYZERS` y `DD_SBOM_HOST_ANALYZERS`, Datadog escanea solo los paquetes del SO.

Si el Agent no logra extraer el SBOM de la imagen del contenedor, aumente la memoria del Agent en la definición del contenedor:

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "memory": 256,
            ...
        }
     ]
    ...
}
```

### Administradores de paquetes de bibliotecas de aplicaciones compatibles {#supported-application-library-package-managers}

{{% csm-language-package-managers %}}