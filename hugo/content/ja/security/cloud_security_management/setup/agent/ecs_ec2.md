---
aliases:
- /ja/security/cloud_security_management/setup/csm_cloud_workload_security/agent/ecs_ec2
- /ja/security/cloud_security_management/setup/csm_pro/agent/ecs_ec2/
- /ja/security/cloud_security_management/setup/csm_enterprise/agent/ecs_ec2/
code_lang: ecs_ec2
code_lang_weight: 70
title: ECS EC2 での Cloud Security の設定
type: multi-code-lang
---
以下の手順に従って、Misconfigurations と Cloud Security Vulnerabilities を有効にします。

{{< partial name="security-platform/CSW-billing-note.html" >}}


## 前提条件 {#prerequisites}

- Datadog Agent バージョン `7.46` 以降。

## インストール {#installation}

以下の環境変数を `datadog-agent` のコンテナ定義に追加します:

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

**注**: `languages` アナライザーには Datadog Agent **7.70 以降**が必要です。有効にすると、OS (オペレーティングシステム) パッケージに加えて、[サポートされているアプリケーションライブラリのパッケージマネージャー](#supported-application-library-package-managers)に記載されているパッケージマネージャーが管理するアプリケーションライブラリの脆弱性を検出します。`DD_SBOM_CONTAINER_IMAGE_ANALYZERS` と `DD_SBOM_HOST_ANALYZERS` を省略した場合、Datadog は OS パッケージのみをスキャンします。

Agent がコンテナイメージから SBOM (ソフトウェア部品表) を抽出できない場合は、コンテナ定義で Agent のメモリを増やします:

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

### サポートされているアプリケーションライブラリのパッケージマネージャー {#supported-application-library-package-managers}

{{% csm-language-package-managers %}}