When the source receives logs over UDP, the operating system stores incoming packets in a socket receive buffer until the Worker reads them. On Linux, the default receive buffer is usually 212992 bytes (208 KiB), which holds only around 90 messages of 1 KB each. This can lead to dropped logs when data arrives in larger batches.

To prevent this, Datadog recommends overriding the following kernel settings on the Worker hosts with a higher value, such as 16 MiB (`16777216`):

- `net.core.rmem_default`
- `net.core.rmem_max`

Restart the Worker after you change these settings so that the new buffer size takes effect.
