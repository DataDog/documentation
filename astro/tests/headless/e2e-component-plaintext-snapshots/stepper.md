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

### Step 1: Install the Datadog Agent

Download and install the Agent for your platform.

```shell
DD_API_KEY=<YOUR_API_KEY> bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

### Step 2: Configure the integration

Edit the configuration file and restart the Agent.

### Step 3: Verify data is flowing

Check the integration status in the Datadog UI.

You're all set. Your data should now be flowing into Datadog.

### Expanded (`open=true`)

### Step 1: First step

This stepper starts fully expanded.

### Step 2: Second step

All step bodies are visible at once.

### Single step

### Step 1: The only step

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

### Complex content (code blocks and tabs)

### Step 1: Install the database

Run the following command to install FakeDB:

```shell
curl -fsSL https://fakedb.example.com/install.sh | bash
```

After the installation completes, verify that FakeDB is running:

```shell
fakedb --version
```

### Step 2: Configure the database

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

### Step 3: Connect to the database

Start the FakeDB service and open a connection:

```shell
fakedb start
fakedb connect --host localhost --port 5432 --database mydb --username admin
```

To verify the connection is working, run a test query:

```shell
fakedb query "SELECT 1;"
```
