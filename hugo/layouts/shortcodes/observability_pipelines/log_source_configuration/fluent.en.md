### Fluent Bit configuration
To configure Fluent Bit to send logs to the Observability Pipelines Worker, use the following output configuration:
```
[OUTPUT]
	Name          forward
	Match         *
	# Update these to point to your Observability Pipelines Worker
	Host          127.0.0.1
	Port          24224
	# Required for Fluent Bit 5.0.4 and later
	Retain_Metadata_In_Forward_Mode  false
```

<div class="alert alert-warning">Starting with version 5.0.4, Fluent Bit's <code>forward</code> output includes log metadata in each entry by default. The Observability Pipelines Worker doesn't support entries with metadata and drops them with the error <code>Error decoding fluent message</code>. If you use Fluent Bit 5.0.4 or later, set <code>Retain_Metadata_In_Forward_Mode</code> to <code>false</code>, as shown in the previous example.</div>

### Fluentd configuration
To configure Fluentd to send logs to the Observability Pipelines Worker, use the following output configuration:
```
<match *>
	  @type forward
	  <server>
		# Update these to point to your Observability Pipelines Worker
		name  local
		host  127.0.0.1
		port 24224
	  </server>
	  compress gzip
	</match>
```