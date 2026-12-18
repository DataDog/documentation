# Stepper

A step-by-step guide. Steps render as static HTML at build time; a small Preact controller wires up navigation, an expand/collapse-all toggle, and progress persistence on the existing DOM.

By default the stepper behaves as an accordion: only the active step's body is shown, and readers move through with **Next** / **Previous**, or by clicking a step title. Pass `open=true` to start with every step expanded.

## Properties

### `stepper` tag

| Property | Type      | Default | Description                                                     |
| -------- | --------- | ------- | --------------------------------------------------------------- |
| `open`   | `boolean` | `false` | When true, all steps start expanded instead of as an accordion. |
| `level`  | `string`  | `h3`    | Heading level for step titles (`h1`–`h6`).                      |

### `step` tag (child of `stepper`)

| Property | Type     | Default | Description                        |
| -------- | -------- | ------- | ---------------------------------- |
| `title`  | `string` | —       | Required. The step's heading text. |

### `stepper-finished` tag (child of `stepper`)

Optional. Its content is shown after the reader finishes the last step. No attributes.

## Examples

### Accordion (default)

#### Step 1: Install the Datadog Agent

Download and install the Agent for your platform.

```shell
DD_API_KEY=<YOUR_API_KEY> bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

#### Step 2: Configure the integration

Edit the configuration file and restart the Agent.

#### Step 3: Verify data is flowing

Check the integration status in the Datadog UI.

You're all set. Your data should now be flowing into Datadog.

### Expanded (`open=true`)

#### Step 1: First step

This stepper starts fully expanded.

#### Step 2: Second step

All step bodies are visible at once.

### Single step

#### Step 1: The only step

A single-step stepper renders no connecting line.

### Heading levels (`level`)

Step titles are `h3` by default. A stepper under an `h3` section can use `level="h4"`, and one directly under the page title can use `level="h2"`.

## Step 1: An h2 step

This step's title is an `h2`.

## Step 2: Another h2 step

Step titles look the same at every level.

#### Step 1: An h4 step

This step's title is an `h4`.

#### Step 2: Another h4 step

Step titles look the same at every level.

### Long steps and complex content (code blocks and tabs)

The first step is long, so clicking **Next** scrolls the next step's title into view.

#### Step 1: Install the database

Run the following command to install FakeDB:

```shell
curl -fsSL https://fakedb.example.com/install.sh | bash
```

After the installation completes, verify that FakeDB is running:

```shell
fakedb --version
```

##### System requirements

Before you install FakeDB, make sure your system meets the following requirements:

- **Operating system**: Linux (kernel 4.15+), macOS 12+, or Windows 10+
- **CPU**: x86_64 or ARM64
- **Memory**: At least 2 GB of available RAM
- **Disk space**: At least 500 MB of free disk space for the binary and initial data directory
- **Network**: Outbound access to `fakedb.example.com` on port 443 during installation

##### What the installer does

The one-line installer performs the following steps:

1. Downloads the latest stable FakeDB binary for your platform
1. Verifies the download signature using GPG
1. Copies the binary to `/usr/local/bin/fakedb`
1. Creates the default data directory at `~/.fakedb/data`
1. Writes a default configuration file to `~/.fakedb/fakedb.conf`
1. Registers FakeDB as a systemd service (Linux) or launchd agent (macOS)

##### Manual installation

If you prefer to install FakeDB without running the one-line installer, download the binary directly:

```shell
curl -fsSL https://releases.fakedb.example.com/v2.4.1/fakedb-linux-amd64.tar.gz -o fakedb.tar.gz
tar -xzf fakedb.tar.gz
sudo mv fakedb /usr/local/bin/fakedb
sudo chmod +x /usr/local/bin/fakedb
```

Verify the installation:

```shell
fakedb --version
# Expected output: fakedb version 2.4.1 (build 20240315)
```

##### Troubleshooting installation issues

**Permission denied when running the installer**

If you see a `Permission denied` error, run the installer with `sudo`:

```shell
sudo bash -c "$(curl -fsSL https://fakedb.example.com/install.sh)"
```

**GPG verification failed**

If GPG verification fails, your keyring may be outdated. Update it:

```shell
gpg --keyserver hkps://keys.openpgp.org --recv-keys FAKEDB_KEY_ID
```

**Port already in use**

If port 5432 is already in use by another process, identify the process:

```shell
sudo lsof -i :5432
```

You can then either stop the conflicting process or configure FakeDB to use a different port in the next step.

#### Step 2: Configure the database

Create a configuration file for FakeDB:

{% tabs %}
{% tab label="YAML" %}
```yaml
fakedb:
  host: localhost
  port: 5432
  database: mydb
  username: admin
  password: secret
  max_connections: 100
  timeout: 30s
```
{% /tab %}

{% tab label="JSON" %}
```json
{
  "fakedb": {
    "host": "localhost",
    "port": 5432,
    "database": "mydb",
    "username": "admin",
    "password": "secret",
    "max_connections": 100,
    "timeout": "30s"
  }
}
```
{% /tab %}
{% /tabs %}

#### Step 3: Connect to the database

Start the FakeDB service and open a connection:

```shell
fakedb start
fakedb connect --host localhost --port 5432 --database mydb --username admin
```

To verify the connection is working, run a test query:

```shell
fakedb query "SELECT 1;"
```

You're all set. Happy databasing!
