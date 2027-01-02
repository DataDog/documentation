---
title: Setting Up and Configuring PG Proxy
description: Build, configure, and run PG Proxy, an open source PostgreSQL proxy and transaction-level connection pooler.
further_reading:
- link: "https://github.com/DataDog/pg-proxy"
  tag: "Source Code"
  text: "PG Proxy repository"
---

## Overview

[PG Proxy][1] is an open source PostgreSQL proxy and transaction-level connection pooler, written in Go. Client sessions share a smaller pool of backend connections: a session holds a connection only for the length of a transaction, then returns it to the pool.

You can use PG Proxy in two ways:

- **Run the binary.** `cmd/pg-proxy` reads a YAML or JSON configuration file that maps databases, clusters, and listener settings.
- **Embed the Go library.** Build your own proxy and supply configuration, authentication, routing, load shedding, and telemetry through Go interfaces. See [Go library configuration][2] in the PG Proxy repository.

This page covers the binary. For the full PG Proxy documentation, see the [`docs/site`][3] directory of the repository.

## Requirements

| Requirement | Version |
| --- | --- |
| Go | 1.26 or later |
| C compiler, with CGO enabled | Any compiler Go supports, such as GCC or Clang. The SQL parser uses `libpg_query` through cgo, so `CGO_ENABLED=0` builds fail. |

There are no prebuilt binaries, container images, or releases. Build the binary from a known commit.

### Supported PostgreSQL versions

| PostgreSQL | Status |
| --- | --- |
| 14, 18 | The integration and PostgreSQL regression suites run in CI on every change. |
| 15, 16, 17 | The PostgreSQL regression suite runs in CI on every change. The full integration suite passes, but CI does not run it on these versions. |
| 13 and earlier | Not tested. |

PG Proxy uses PostgreSQL wire protocol version 3.0. CI builds and tests on Linux (Ubuntu 24.04, x86-64). The binary also builds and runs on macOS and other UNIX systems.

### Supported clients

Any PostgreSQL driver that uses protocol version 3.0 can connect, including libpq-based clients such as `psql`, pgx, JDBC, and node-postgres.

| Client feature | Support |
| --- | --- |
| TLS (`sslmode`) | Supported |
| SCRAM-SHA-256 password authentication | Supported with `proxy.password_auth_enabled` |
| SCRAM-SHA-256-PLUS (channel binding) | Not supported. Clients that require it (`channel_binding=require`) cannot connect. |
| MD5, GSSAPI, SSPI, client certificates | Not supported |
| Named and unnamed prepared statements | Supported across backend connections |
| Query cancellation | Supported |

## Local setup

This section sets up PG Proxy for local development. The proxy listens on loopback and trusts the backend username. To deploy PG Proxy, see [Run in production](#run-in-production).

You need Go 1.26 or later, a C compiler, Docker, and `psql`.

1. Start a disposable PostgreSQL instance:

   ```sh
   docker run -d --name pg -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres postgres:18
   ```

2. Build the proxy:

   ```sh
   git clone https://github.com/DataDog/pg-proxy.git
   cd pg-proxy
   go build -o bin/pg-proxy ./cmd/pg-proxy
   ```

3. Save the following configuration as `proxy.yaml`:

   ```yaml
   databases:
     - name: primary
       host: 127.0.0.1
       port: 5432
       dbname: postgres
       username: postgres
       password: postgres
       sslmode: disable
       max_conns: 10
   clusters:
     local:
       primary: primary
   logical_databases:
     local_db:
       cluster: local
   proxy:
     listener_address: 127.0.0.1:15432
   ```

4. Check the configuration without starting the proxy:

   ```sh
   ./bin/pg-proxy -config proxy.yaml -validate-config
   ```

   This command runs local startup checks, including credential references and TLS files. It does not check database connectivity or listener availability.

5. Start the proxy:

   ```sh
   ./bin/pg-proxy -config proxy.yaml
   ```

6. In another terminal, connect through the proxy:

   ```sh
   psql 'postgres://postgres@127.0.0.1:15432/local_db?sslmode=disable' -c 'select 1'
   ```

## Configuration

The `pg-proxy` binary reads one configuration file, named with the `-config` flag. The file extension selects the format: `.yaml` or `.yml` for YAML, `.json` for JSON. The binary reads the file once at startup. Restart the binary to apply changes.

YAML keys use `snake_case`. JSON keys use `camelCase`. Unknown keys fail startup in both formats.

### How the sections connect

Clients connect to a **logical database** by name. Each logical database points to a **cluster**. Each cluster names one primary **database** and optional replica databases. Each database entry describes one PostgreSQL server and its backend connection pool.

`databases`, `clusters`, and `logical_databases` are required and must not be empty. `proxy` is optional. `users` is allowed only with password authentication. Every database must be the primary or a replica of at least one cluster.

### `databases`

A list of database entries. Each entry opens one backend connection pool for each cluster that uses it.

| YAML key | JSON key | Default | Description |
| --- | --- | --- | --- |
| `name` | `name` | Required | Identifier that clusters use to reference this database. Must be unique. |
| `host` | `host` | Required | PostgreSQL host name or IP address. |
| `port` | `port` | `5432` | PostgreSQL port, `1` to `65535`. |
| `dbname` | `dbName` | Required | Physical database name on the server. |
| `username` | `username` | Required | Backend role. In trust mode, clients must connect with this same user name. |
| `password` | `password` | None | Backend password. Set at most one of `password`, `password_file`, and `password_env`. |
| `password_file` | `passwordFile` | None | Read the backend password from this file at startup. |
| `password_env` | `passwordEnv` | None | Read the backend password from this environment variable at startup. |
| `sslmode` | `sslMode` | pgx default (`prefer`) | Backend TLS mode, with the same values as libpq: `disable`, `allow`, `prefer`, `require`, `verify-ca`, `verify-full`. |
| `max_conns` | `maxConns` | pgx default: the greater of 4 and the number of CPUs | Maximum connections in this pool. |
| `min_conns` | `minConns` | `0` | Connections the pool keeps open. Must not exceed `max_conns`. |
| `min_idle_conns` | `minIdleConns` | `0` | Idle connections the pool keeps open. Must not exceed `max_conns`. |
| `max_conn_lifetime` | `maxConnLifetime` | pgx default (`1h`); `15m` for replicas | Close a backend connection after this age. |
| `max_conn_lifetime_jitter` | `maxConnLifetimeJitter` | `0`; `5m` for replicas | Random extra lifetime, so connections do not all close at once. |
| `connection_options` | `connectionOptions` | Inherit `PGOPTIONS` | Map of PostgreSQL settings sent as `-c key=value` in the startup `options` parameter, for example `statement_timeout: 30s`. An empty map clears `PGOPTIONS`. |
| `runtime_params` | `runtimeParams` | None | Map of startup parameters sent directly, for example `search_path`. |
| `application_name` | `applicationName` | None | Backend `application_name`. Clients cannot set it through the proxy. |
| `reset_mode` | `resetMode` | `always` | When the proxy resets a backend connection's session state as it returns to the pool: `always`, `audit`, `dynamic`, or `off`. |
| `reset_audit_settings` | `resetAuditSettings` | None | List of custom settings, each named `prefix.name` (for example `app.tenant_id`), that `audit` mode checks on every audited release in addition to its built-in list. |
| `reset_audit_rate` | `resetAuditRate` | `0.1` | Share of the releases that `dynamic` would skip which `audit` mode checks, from `0` to `1`. Zero means the default, `0.1`. |

Negative pool values fail startup. An unknown `reset_mode`, a `reset_audit_settings` entry that is not of the form `prefix.name`, or a `reset_audit_rate` outside `0` to `1` also fails startup.

**Durations**: In YAML, write durations as Go duration strings such as `15m` or `1h30m`. In JSON, `maxConnLifetime` and `maxConnLifetimeJitter` are integers in nanoseconds. For example, `900000000000` is 15 minutes. A string such as `"15m"` fails startup in JSON.

**PostgreSQL environment variables**: Backend connections are made with pgx, which reads libpq environment variables such as `PGSSLROOTCERT`, `PGSSLMODE`, and `PGOPTIONS` for settings the file does not set. For example, there is no file key for a backend CA certificate. Set `PGSSLROOTCERT` for a private CA with `sslmode: verify-full`.

**Unsupported settings**: `postgres_host`, `route_through_envoy`, and `load_balanced_servers` are database-discovery settings for embedding applications. The binary fails at startup if they are set.

### `clusters`

A map from cluster name to cluster.

| YAML key | JSON key | Default | Description |
| --- | --- | --- | --- |
| `primary` | `primary` | Required | Name of the primary database entry. |
| `replicas` | `replicas` | None | Names of replica database entries. Each must be a configured database, listed once, and different from `primary`. |

Each cluster opens its own pool for each database it uses. A database that two clusters share can use up to `max_conns` connections in each cluster's pool.

### `logical_databases`

A map from the name clients connect to, to its routing.

| YAML key | JSON key | Default | Description |
| --- | --- | --- | --- |
| `cluster` | `cluster` | Required | Cluster that serves this logical database. |
| `read_clusters` | `readClusters` | None | Map from cluster name to `{weight: N}`. `weight` is `0` to `255` and defaults to `1`. Any entry, including weight `0`, turns on read routing. |

### `proxy`

| YAML key | JSON key | Default | Description |
| --- | --- | --- | --- |
| `listener_address` | `listenerAddress` | `127.0.0.1:5432` | IP address and port to listen on. Without password authentication, only loopback addresses are accepted. Host names are always rejected. |
| `password_auth_enabled` | `passwordAuthEnabled` | `false` | Turn on password and SCRAM authentication for the users in `users`. Requires `tls_required: true` and a certificate and key. |
| `tls_cert_file` | `tlsCertFile` | None | PEM server certificate for client TLS. Set together with `tls_key_file`. |
| `tls_key_file` | `tlsKeyFile` | None | Unencrypted PEM private key for `tls_cert_file`. |
| `tls_required` | `tlsRequired` | `false` | Reject client startup without TLS. Requires `tls_cert_file` and `tls_key_file`. |
| `max_sessions` | `maxSessions` | `100000` | Maximum client sessions for the whole process. Zero uses the default. |
| `default_max_user_sessions` | `defaultMaxUserSessions` | `10000` | Maximum client sessions for each client user. Zero uses the default. |
| `shutdown_grace_period` | `shutdownGracePeriod` | `30s` | Time allowed for sessions and pools to close after `SIGINT` or `SIGTERM`. A positive Go duration string in both YAML and JSON. |
| `postgres_msg_buffer_size` | `postgresMsgBufferSize` | `10240` | Bytes of PostgreSQL replies the proxy buffers before it flushes them to the client. |
| `client_disconnect_timer` | `clientDisconnectTimer` | `false` | How each session checks for a client that disconnects during a backend checkout. `false` starts a goroutine and a ticker for each checkout. `true` keeps one timer for the session and arms it for each checkout. Both check every 100 ms and act the same way on a disconnect. |
| `reply_buffer_pool` | `replyBufferPool` | `false` | `true` lets a reply of 512 bytes or more continue in a buffer from a pool that all sessions share, so that replies of many rows do not allocate a new buffer each time. `false` keeps one buffer of at most 1 KiB for each session, and a larger reply grows its own buffer. |
| `jwt_auth_enabled` | `jwtAuthEnabled` | `false` | Not supported by the binary. `true` fails startup. |

Negative session limits fail startup. Session limits are separate from backend pool sizes.

### `users`

Client users for password authentication. Allowed only when `proxy.password_auth_enabled` is `true`.

| YAML key | JSON key | Default | Description |
| --- | --- | --- | --- |
| `static_credentials.username` | `staticCredentials.username` | Required | Client user name, up to 256 bytes. Must be unique. Matched exactly, including case. |
| `static_credentials.password` | `staticCredentials.password` | None | Client password. The binary converts it to a SCRAM verifier at startup. |
| `static_credentials.password_file` | `staticCredentials.passwordFile` | None | Read the client password from a file. |
| `static_credentials.password_env` | `staticCredentials.passwordEnv` | None | Read the client password from an environment variable. |
| `static_credentials.scram_sha_256` | `staticCredentials.scramSHA256` | None | Stored SCRAM-SHA-256 verifier. |
| `static_credentials.scram_sha_256_file` | `staticCredentials.scramSHA256File` | None | Read the verifier from a file. |
| `static_credentials.scram_sha_256_env` | `staticCredentials.scramSHA256Env` | None | Read the verifier from an environment variable. |
| `databases` | `databases` | None | Logical databases this user may connect to. Each must be a configured logical database. A user with no databases cannot connect. |
| `max_sessions` | `maxSessions` | `proxy.default_max_user_sessions` | Session cap for this user across all its logical databases. |

Set exactly one password or verifier source for each user. `email`, `group`, and `pg_roles` are not supported by the binary and fail startup.

### `mirroring`

Traffic mirroring is available only to applications that embed the library. The binary fails at startup if the file has a `mirroring` section.

### Credential references

The `pg-proxy` binary can read a credential from a file or an environment variable instead of the configuration file. This allows you to keep the configuration file free of secrets.

| Inline | File | Environment variable |
| --- | --- | --- |
| `databases[].password` | `password_file` | `password_env` |
| `static_credentials.password` | `password_file` | `password_env` |
| `static_credentials.scram_sha_256` | `scram_sha_256_file` | `scram_sha_256_env` |

JSON uses `passwordFile`, `passwordEnv`, `scramSHA256File`, and `scramSHA256Env`.

```yaml
databases:
  - name: orders-primary
    username: orders_backend
    password_file: /run/secrets/orders_backend_password
users:
  - static_credentials:
      username: bob
      scram_sha_256_env: BOB_SCRAM_VERIFIER
    databases:
      - orders
```

- Set at most one of the inline, file, and environment forms for a credential.
- The binary reads each reference once, at startup. If a file is missing, unreadable, or empty, or a variable is unset or empty, startup fails. To rotate a credential, change the file or variable and restart the proxy.
- The binary removes one trailing newline (`\n` or `\r\n`) from file contents. It keeps all other bytes. Environment values are used as-is.
- Relative `*_file` paths resolve from the proxy's working directory, not from the directory of the configuration file. Use absolute paths.

### Encrypt client connections

Add these settings to the `proxy` section of your configuration:

```yaml
proxy:
  listener_address: '127.0.0.1:5432'
  tls_cert_file: /path/to/server.crt
  tls_key_file: /path/to/server.key
  tls_required: true
```

JSON uses `tlsCertFile`, `tlsKeyFile`, and `tlsRequired` inside `proxy`.

| Certificate and key | `tls_required` | Client connections |
| --- | --- | --- |
| Omitted | `false` (default) | Plaintext only. SSL requests receive `N`. |
| Both provided | `false` | TLS or plaintext |
| Both provided | `true` | TLS required for normal startup |
| Omitted | `true` | Startup error |

Both files must be PEM encoded and form a matching certificate and key pair. The private key must be unencrypted. The certificate file may include intermediate certificates after the server certificate. TLS 1.2 and 1.3 are supported. Relative paths use the process's working directory. `pg-proxy` loads the pair once at startup, so changes to settings or certificate files require a restart.

Backend TLS is configured separately, through each database's `sslmode` and connection settings.

### Client authentication

By default, `pg-proxy` listens on loopback and trusts the configured backend username. The binary also supports opt-in password and SCRAM authentication, which allows non-loopback listeners with required TLS and explicit database grants.

To enable password authentication:

- Set `proxy.password_auth_enabled: true` and `proxy.tls_required: true`, with a valid TLS certificate and key pair.
- Define each client in `users` with a unique `static_credentials.username`, exactly one `password` or `scram_sha_256`, and an explicit list of logical `databases`.

Usernames and database names match exactly, including case. Unknown users and databases outside the user's list are denied. Wildcards have no special meaning.

Proxy users are independent of backend accounts. Clients that connect to the same logical database share its configured pool and backend account. SQL permissions and `current_user` belong to the backend account. The proxy does not create PostgreSQL roles or run `SET ROLE`. For different SQL permissions, configure separate backend accounts and routes.

Supplying users without enabling password authentication fails startup. Enabling both password and JWT authentication also fails.

#### Generate a verifier

Prefer `scram_sha_256` verifiers over plaintext `password` values, so the file never holds a client's password. To generate a verifier without creating a PostgreSQL role, save the following helper as `scram-verifier.go` and run it from a module that requires pg-proxy:

```go
package main

import (
    "fmt"
    "io"
    "os"
    "strings"

    "github.com/DataDog/pg-proxy/pkg/scram"
)

func main() {
    data, err := io.ReadAll(os.Stdin)
    if err != nil { panic("could not read password") }
    // Remove one trailing newline, the same rule as password_file.
    password, ok := strings.CutSuffix(string(data), "\r\n")
    if !ok { password = strings.TrimSuffix(password, "\n") }
    if password == "" { panic("password is empty") }
    verifier, err := scram.NewVerifier(password)
    if err != nil { panic("could not derive verifier") }
    fmt.Println(verifier.Encode())
}
```

Supply a protected password file:

```sh
go run scram-verifier.go < /path/to/password-file
```

Copy the output into `scram_sha_256` in a protected configuration file, or write it to a protected file and point `scram_sha_256_file` at that file. The helper prints sensitive verifier material.

#### Connect with password authentication

Use a server certificate whose name matches the proxy hostname and a trusted CA:

```sh
psql "host=proxy.example.com port=15432 dbname=orders user=alice sslmode=verify-full sslrootcert=/path/to/ca.crt" -W
```

Enter the client password when prompted. Clients don't need a backend password.

## Command-line flags and environment variables

```sh
pg-proxy -config proxy.yaml [-validate-config] [-telemetry datadog|otel|none] [-log-level LEVEL] [-trace-parameters] [-child-span-mode full|sampled]
```

| Flag | Default | Description |
| --- | --- | --- |
| `-config` | Required | Path to the configuration file. Must end in `.yaml`, `.yml`, or `.json`. |
| `-telemetry` | Unset | Telemetry preset for traces, metrics, and logs: `datadog`, `otel`, or `none`. When unset, each signal follows its `OTEL_*_EXPORTER` variable. |
| `-tracing` | Unset | `otel` or `none`. Overrides `OTEL_TRACES_EXPORTER` for traces only. Cannot be combined with `-telemetry`. |
| `-trace-parameters` | `false` | Record raw bind parameter values as `db.parameters.N` tags on sampled traces. SQL text is recorded either way. |
| `-child-span-mode` | `sampled` with `-telemetry datadog` | `sampled` emits DogStatsD operation metrics and skips child spans for rejected local roots. Use `full` to create every child span. |
| `-validate-config` | `false` | Check the configuration file, the credential files and variables it names, local TLS files, and the telemetry flags and environment, then exit without starting the proxy. Exits `0` if everything checked is valid, `1` if not. Does not connect to PostgreSQL or open the listener. |
| `-log-level` | `INFO` | Minimum log level: `DEBUG`, `INFO`, `WARN`, or `ERROR`. Applies to stderr and OTLP logs. |

The binary does not accept positional arguments.

| Environment variables | Used for |
| --- | --- |
| `OTEL_TRACES_EXPORTER`, `OTEL_METRICS_EXPORTER`, `OTEL_LOGS_EXPORTER` | Choose `otlp` or `none` for each signal when `-telemetry` is unset. |
| `OTEL_EXPORTER_OTLP_*`, `OTEL_SERVICE_NAME`, `OTEL_RESOURCE_ATTRIBUTES`, `OTEL_METRIC_EXPORT_INTERVAL`, and other `OTEL_*` SDK variables | OTLP destination, identity, and timing. |
| `DD_AGENT_HOST`, `DD_SERVICE`, `DD_ENV`, `DD_VERSION`, `DD_DOGSTATSD_*`, `DD_TRACE_*` | Native Datadog traces and metrics with `-telemetry datadog`. |
| `PGSSLROOTCERT`, `PGSSLMODE`, `PGOPTIONS`, and other libpq `PG*` variables | Defaults for backend connections, for settings the configuration file does not set. `PGHOST`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD` never apply, because the binary always sets those values. |
| Any name in `password_env` or `scram_sha_256_env` | Credentials named in the configuration file. |

### Signals and exit status

| Event | Behavior |
| --- | --- |
| Ready | Logs `proxy ready` with the listener address after all backend pools connect and the listener opens. |
| `SIGINT` or `SIGTERM` | Stops accepting connections, drains sessions, and closes pools within `proxy.shutdown_grace_period`. |
| `SIGHUP` | Not handled. The signal kills the process at once, without draining sessions, unless `SIGHUP` was already ignored at launch, for example under `nohup`. It does not reload the configuration. |
| Clean shutdown | Exit status `0`. |
| Invalid flags or configuration, a backend that cannot be reached at startup, or a shutdown that exceeds the grace period | Logs the error and exits with status `1`. |

## Run in production

This section takes the `pg-proxy` binary from the local setup to a shared or production environment.

### Build the binary

There are no releases. Build from a known `main` commit, with Go 1.26 or later and CGO enabled:

```sh
git clone https://github.com/DataDog/pg-proxy.git
cd pg-proxy
go build -o bin/pg-proxy ./cmd/pg-proxy
```

Record the commit you built (`git rev-parse HEAD`) so you can report it with any issue.

### Get a certificate

Outside loopback, the binary requires password authentication, and password authentication requires client TLS. Get a certificate whose name matches the hostname clients use, signed by a CA your clients trust. The binary loads the pair once at startup, so a renewed certificate needs a restart.

### Write the configuration

Start from the following example and replace every `<...>` placeholder:

```yaml
databases:
  - name: orders-primary
    host: orders-db.internal.example.com
    port: 5432
    dbname: orders
    username: orders_backend
    password_file: /etc/pg-proxy/orders-backend-password
    sslmode: verify-full
    max_conns: 20
    connection_options:
      statement_timeout: "30s"
clusters:
  orders:
    primary: orders-primary
logical_databases:
  orders:
    cluster: orders
proxy:
  listener_address: "0.0.0.0:15432"
  password_auth_enabled: true
  tls_required: true
  shutdown_grace_period: 30s
  max_sessions: 100000
  default_max_user_sessions: 10000
  tls_cert_file: /etc/pg-proxy/server.crt
  tls_key_file: /etc/pg-proxy/server.key
users:
  - static_credentials:
      username: orders_app
      scram_sha_256: "<SCRAM verifier>"
    databases:
      - orders
  - static_credentials:
      username: monitor
      scram_sha_256: "<monitor SCRAM verifier>"
    databases:
      - orders
```

- **Backends**: Use `sslmode: verify-full` so the proxy checks the backend's certificate. Every client of a logical database shares that database's backend account, so its PostgreSQL permissions apply to all of them. Use separate backend accounts and routes when clients need different permissions. Set server-side limits such as `statement_timeout` in `connection_options`.
- **Client users**: Each user lists the logical databases it can reach. Unknown users and unlisted databases are denied.
- **Secrets**: The example reads the backend password from `password_file`. Make secret files readable only by the user that runs the proxy, for example with `chmod 600`. If you keep any credentials inline, protect the configuration file the same way and keep it out of version control.
- **Replicas**: To send eligible reads to replicas, list them under `clusters[].replicas` and add `read_clusters` to the logical database. The binary's replicas are static: each must accept a connection at startup, and there are no replica health checks. If a replica checkout fails or takes longer than 50 ms, the read falls back to the primary, up to 100 fallbacks per second for each cluster. Beyond that, the client's session ends with a `FATAL` error.

Complete [YAML][4] and [JSON][5] examples are in the repository.

### Size pools and sessions

| Limit | Where it is set | What it caps |
| --- | --- | --- |
| `databases[].max_conns` | Configuration file | Backend connections per pool, per proxy instance |
| Global client sessions | `proxy.max_sessions` (default `100000`) | Open client sessions per proxy instance |
| Per-user client sessions | `proxy.default_max_user_sessions` (default `10000`), overridden by `users[].max_sessions` | Open sessions for one client user across logical databases |
| `max_connections` | PostgreSQL | Total connections the server accepts |

Keep `max_conns` multiplied by the number of proxy instances below PostgreSQL's `max_connections`, for each primary and replica server, and leave room for administrative and other connections. Size client-session limits for the proxy's memory budget and expected workload. These caps do not open backend connections or change `max_conns`.

A client that sits idle inside an open transaction keeps its backend connection. Set `idle_in_transaction_session_timeout` on the backend so stuck transactions do not hold the pool.

### Start the proxy with telemetry

Choose Datadog or OpenTelemetry:

```sh
# Datadog Agent: traces, DogStatsD metrics, and JSON logs on stderr
DD_SERVICE=pg-proxy DD_ENV=prod DD_AGENT_HOST=127.0.0.1 \
  ./bin/pg-proxy -config /etc/pg-proxy/proxy.yaml -telemetry datadog

# OpenTelemetry: OTLP/HTTP traces, metrics, and logs
OTEL_SERVICE_NAME=pg-proxy OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318 \
  ./bin/pg-proxy -config /etc/pg-proxy/proxy.yaml -telemetry otel
```

Traces include SQL text with literal values. Restrict access to them accordingly, and leave `-trace-parameters` off unless you need bind values.

Useful metrics, all prefixed with `datadog.pg_proxy.`:

| Metric | Watch for |
| --- | --- |
| `messages.queries` | Traffic volume |
| `messages.latency_us` | Message-handling latency |
| `sessions.connect_wait_us` | Time clients wait for a backend connection. Growth means pool pressure. |
| `sessions.connections.destroyed.release_non_idle` | Connections discarded because a client left them in an unsafe state |
| `sessions.connections.reset.would_leak` | With `reset_mode: audit`, the settings that `dynamic` would have leaked. Check its `setting` tags before you switch a database to `dynamic`. |
| `sessions.connections.reset` | With `audit`, `dynamic`, or `off`, how often releases reset and why, by `reason` tag |

### Add health checks

The binary has no HTTP health endpoint. Use one of the following instead:

- **TCP check** on the listener port. This confirms the proxy is accepting connections.
- **Query check**: Connect as the configured `monitor` user and run `select 1`. This also confirms the backend is reachable. Store the password matching its SCRAM verifier in a libpq password file with mode `0600`, and set `PGPASSFILE` to that file for unattended checks.

```sh
PGPASSFILE=/path/to/monitor.pgpass \
  psql "host=proxy.example.com port=15432 dbname=orders user=monitor sslmode=verify-full sslrootcert=/path/to/ca.crt" \
  -w -At -c 'select 1'
```

### Restart and roll out changes

All configuration, credential, and certificate changes need a restart. On `SIGTERM` or `SIGINT`, the proxy stops accepting connections, drains sessions at transaction boundaries, and waits for sessions and pools to close for up to `proxy.shutdown_grace_period`. If cleanup exceeds that deadline, the process exits with an error and unfinished work is cut off.

To restart without downtime, run at least two instances behind a TCP load balancer and restart them one at a time:

1. Remove the instance from the load balancer.
2. Send `SIGTERM` and wait for the process to exit.
3. Start it with the new configuration and wait for the health check to pass.
4. Add it back, then move on to the next instance.

Clients must reconnect when a connection closes. A closed connection does not tell the client whether an in-flight write committed, so retry writes only when they are safe to repeat.

**Query cancellation and load balancers**: A cancel request only works if it reaches the proxy instance that holds the session. Behind a load balancer, a cancel request opens a new connection and can land on a different instance, where it fails. Use client-IP session affinity if your clients rely on cancellation, for example `pg_cancel_backend` or a driver's query timeout.

### Check compatibility before go-live

Transaction pooling changes the lifetime of session state. Session-level `SET`, session-level advisory locks, `LISTEN`, and temporary tables do not behave as they do on a dedicated connection. Review the [transaction-pooling compatibility][6] and [limitations][7] pages in the PG Proxy repository against your application before you switch traffic.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/pg-proxy
[2]: https://github.com/DataDog/pg-proxy/blob/main/docs/site/src/content/docs/reference/configuration/library.md
[3]: https://github.com/DataDog/pg-proxy/blob/main/docs/site/src/content/docs/index.md
[4]: https://github.com/DataDog/pg-proxy/blob/main/examples/password-auth.yaml
[5]: https://github.com/DataDog/pg-proxy/blob/main/examples/password-auth.json
[6]: https://github.com/DataDog/pg-proxy/blob/main/docs/site/src/content/docs/reference/compatibility.md
[7]: https://github.com/DataDog/pg-proxy/blob/main/docs/site/src/content/docs/reference/limitations.md
