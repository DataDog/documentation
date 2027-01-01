The Kubernetes manifests found in this directory are automatically generated from our [Datadog Helm chart](https://github.com/DataDog/helm-charts) with the [`generate.sh`](generate.sh) script.

The generator targets Kubernetes 1.30 by default so the chart renders `securityContext.appArmorProfile` for `system-probe`. To generate examples for an earlier cluster, set `KUBE_VERSION` to the target Kubernetes version, for example `KUBE_VERSION=1.29 ./generate.sh`.
