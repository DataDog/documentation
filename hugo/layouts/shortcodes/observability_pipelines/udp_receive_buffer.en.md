When the source receives logs over UDP, the operating system stores incoming packets in a socket receive buffer until the Worker reads them. On Linux, the default receive buffer size is set by `net.core.rmem_default`, which is usually 212992 bytes (208 KiB). Because the kernel also counts per-packet overhead against this limit, the default buffer holds only around 90 messages of 1 KB each.

If senders transmit logs in bursts faster than the Worker reads them, the buffer fills up and the kernel drops the excess packets. UDP has no delivery acknowledgment, so the sender is not notified, and dropped packets never reach the Worker or appear in the Worker's metrics.

Datadog recommends raising the receive buffer size to 16 MiB on every host that runs the Worker and receives logs over UDP:

1. Create a file named `/etc/sysctl.d/99-observability-pipelines-udp.conf` with the following contents:
    ```
    net.core.rmem_default = 16777216
    net.core.rmem_max = 16777216
    ```
    - `net.core.rmem_default` is the buffer size that new sockets get. The Worker uses this value for its UDP sockets.
    - `net.core.rmem_max` is the largest buffer size an application can request explicitly. Set it to at least the same value so the two settings stay consistent.
1. Apply the settings:
    ```
    sudo sysctl --system
    ```
1. Restart the Worker. The buffer size is applied when the Worker opens its UDP socket, so a running Worker keeps the old size until it restarts.

**Notes**:
- These settings apply to the whole host, including containers running on it. In Kubernetes, `net.core.rmem_default` and `net.core.rmem_max` can't be set from a pod's `securityContext`. Set them on the nodes that run the Worker pods instead, for example in your node image or node bootstrap script.
- Each UDP socket can use up to the configured buffer size in kernel memory, so make sure the host has enough memory for every UDP application running on it.

To check whether the kernel is dropping UDP packets, look at the `RcvbufErrors` counter in the `Udp:` lines of `/proc/net/snmp`. A value that keeps increasing means packets are being dropped because the receive buffer is full. Run the command in the same network namespace as the Worker, for example inside the Worker container or pod, because containers have their own counters:

```
grep '^Udp:' /proc/net/snmp
```

If your senders support it, use TCP instead of UDP when you can't tolerate log loss. TCP applies backpressure to the sender instead of dropping data.
