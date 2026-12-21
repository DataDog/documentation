---
title: Node.js Compatibility Requirements
description: 'Compatibility Requirements for the Node.js tracer'
aliases:
  - /tracing/compatibility_requirements/nodejs
  - /tracing/setup_overview/compatibility_requirements/nodejs
code_lang: nodejs
type: multi-code-lang
code_lang_weight: 40
further_reading:
    - link: 'tracing/trace_collection/dd_libraries/nodejs'
      tag: 'Documentation'
      text: 'Instrument Your Application'
---
## Releases

### Versioning

Versioning of the Datadog Node.js SDK follows [semver][1]. When a new major version is released it becomes the primary release line, where all new features, bug fixes and security patches land. Here's an outline of what constitutes each type of semver change:

| Major          | Minor                                                          | Patch    |
|---------------------------------|-------------------------------------------------------------------------|----------------------|
| Changes that are incompatible with previous versions.                  | Adding anything that is compatible with previous versions (does not break them). | Security fixes        |
| API changes incompatible with previous versions.                         | API additions                   | Bug fixes             |
| Functionality changes incompatible with previous versions. | Functionality additions                                                 | |
| Dropping support for anything such as Node.js versions, supported libraries, or other features.     | Adding tested support for anything, such as Node.js versions, supported libraries, or other features.   |  |

When a release has changes that could go in multiple semver categories, the highest one is chosen. [Release notes][2] are posted with each GitHub release.

### Maintenance

_Maintenance mode_ is a period during which a release gets only security and bug fixes whenever possible, but not new features except on a case-by-case basis. Major versions of `dd-trace` enter maintenance mode upon the release of the subsequent major version of dd-trace. The maintenance mode period lasts for one year after the release date of that subsequent version.

For example, if version 5.0.0 of `dd-trace` is released on May 4, 2023, the 4.x.x release line is supported on a maintenance mode basis until May 4, 2024. During this maintenance mode period, Datadog applies security and bug patches whenever possible.

If you have any questions or concerns about Datadog's support for a particular version of `dd-trace-js`, [contact Support][3] to discuss.

### Node.js Version Support

When the Node.js project drops support for an LTS major release line (when it goes EOL), support for it is dropped in the next major version of `dd-trace`.
The last major supporting release line of `dd-trace` library supports that EOL version of Node.js for at least another year on a maintenance mode basis.

Some issues cannot be solved in `dd-trace` and instead must be solved in Node.js. When this happens and the Node.js release in question is EOL, it's not possible to solve the issue without moving to another non-EOL release.
Datadog does not make new releases of `dd-trace` to provide specific support for non-LTS Node.js major release lines (odd numbered versions).

For the best level of support, always run the latest LTS release of Node.js, and the latest major version of `dd-trace`. Whatever release line of Node.js you use, also use the latest version of Node.js on that release line, to ensure you have the latest security fixes.

For more information about Node.js release, see the [official Node.js documentation][4].

### Bun runtime

Experimental automatic tracing for ES module and CommonJS dependencies requires Bun 1.5.0 or later. The minimum `dd-trace` version is 5.143.0 for 5.x and 6.32.0 for 6.x.

For setup instructions and limitations, see [Bun tracing (experimental)][92] in the Node.js tracing setup guide.

### Operating system support

The following operating systems are officially supported by `dd-trace`. Any operating system not listed is still likely to work, but with some features missing, for example AAP, profiling, and runtime metrics. Generally speaking, operating systems that are actively maintained at the time of initial release for a major version are supported.

| dd-trace Version    | Operating System      | Architectures         | Minimum Versions                         |
| ------------------- | --------------------- | --------------------- | ---------------------------------------- |
| 6.x                 | Linux (glibc)         | arm, arm64, x64       | Debian 10, RHEL 8, Ubuntu 20.04          |
|                     | Linux (musl)          | arm, arm64, x64       | Alpine 3.19                              |
|                     | macOS                 | arm64, x64            | Big Sur (11.0)                           |
|                     | Windows               | ia32, x64             | Windows 10, Windows Server 2016          |
| 5.x                 | Linux (glibc)         | arm, arm64, x64       | CentOS 7, Debian 10, RHEL 8, Ubuntu 20.04 |
|                     | Linux (musl)          | arm, arm64, x64       | Alpine 3.15                              |
|                     | macOS                 | arm64, x64            | Catalina (10.15)                         |
|                     | Windows               | ia32, x64             | Windows 10, Windows Server 2016          |
| 3.x, 4.x            | Linux (glibc)         | arm, arm64, x64       | CentOS 7, Debian 9, RHEL 7, Ubuntu 14.04 |
|                     | Linux (musl)          | arm, arm64, x64       | Alpine 3.13                              |
|                     | macOS                 | arm64, x64            | Catalina (10.15)                         |
|                     | Windows               | ia32, x64             | Windows 8.1, Windows Server 2012         |
| 2.x                 | Linux (glibc)         | arm, arm64, ia32, x64 | CentOS 7, Debian 9, RHEL 7, Ubuntu 14.04 |
|                     | Linux (musl)          | arm, arm64, ia32, x64 | Alpine 3.10                              |
|                     | macOS                 | arm64, x64            | Yosemite (10.10)                         |
|                     | Windows               | ia32, x64             | Windows 8.1, Windows Server 2012         |

## Supported integrations

APM provides out-of-the-box instrumentation for many popular frameworks and libraries by using a plugin system. To request support for a module that is not listed, contact our awesome [support team][3].

For details about how to how to toggle and configure plugins, check out the [API documentation][5].


### Native module compatibility

| Module              | Support Type        | Notes                                          |
| ------------------- | ------------------- | ---------------------------------------------- |
| [child_process][83] | Fully supported     |                                                |
| [dns][22]           | Fully supported     |                                                |
| [http][24]          | Fully supported     | This includes the built-in `fetch` function.   |
| [https][25]         | Fully supported     |                                                |
| [http2][26]         | Partially supported | Only HTTP2 clients are supported, not servers. |
| [net][27]           | Fully supported     |                                                |


### Protocol compatibility

| Module                   | Versions  | Support Type    | Notes                                       |
| ------------------------ | --------- | --------------- | ------------------------------------------- |
| [@apollo/gateway][90]    | `>=2.3.0` | Fully supported |                                             |
| [@apollo/server][89]     | `>=4`     | Fully supported |                                             |
| [apollo-server-core][88] | `>=3`     | Fully supported | Used for Apollo Server v2 and v3.           |
| [avsc][87]               | `>=5`     | Fully supported |                                             |
| [gRPC][11]               | `>=1.13`  | Fully supported |                                             |
| [graphql-yoga][65]       | `>=3.6.0` | Fully supported | Supports graphql-yoga v3 executor.          |
| [graphql][10]            | `>=0.10`  | Fully supported | Supports Apollo Server and express-graphql. |
| [ldapjs][86]             | `>=2`     | Fully supported |                                             |
| [ws][84]                 | `>=8`     | Fully supported | More info at [WebSocket Observability][91]. |


### Web framework compatibility

| Module                  | Versions | Support Type    | Notes                                      |
| ----------------------- | -------- | --------------- | ------------------------------------------ |
| [connect][6]            | `>=2`    | Fully supported |                                            |
| [express][7]            | `>=4`    | Fully supported | Supports Sails, Loopback, and other frameworks built on top of Express.    |
| [fastify][9]            | `>=1`    | Fully supported |                                            |
| [hapi][12]              | `>=2`    | Fully supported | Supports [@hapi/hapi] versions `>=17.9`.   |
| [hono][71]              | `>=4`    | Fully supported |                                            |
| [koa][13]               | `>=2`    | Fully supported |                                            |
| [microgateway-core][14] | `>=2.1`  | Fully supported | Core library for Apigee Edge. Support for the [edgemicro][15] CLI requires static patching using [@datadog/cli][16]. |
| [moleculer][17]         | `>=0.14` | Fully supported |                                            |
| [next][18]              | `>=10.2` | Fully supported | See note on [Complex framework usage](#complex-framework-usage).<br /><br />The SDK supports the following Next.js features: <ul><li>Standalone (`output: 'standalone'`)</li><li>App Router</li><li>Middleware: Not traced, use tracer versions `4.18.0` and `3.39.0` or higher for best experience.</li></ul><br /><br /><strong>Note</strong>: Next.js is under heavy active development, and it is not uncommon for patch releases to break compatibility with dd-trace. Test automations alert Datadog to these issues, but it can often take a few days to fix compatibility with the latest Next.js release. |
| [paperplane][19]        | `>=2.3`  | Fully supported | Not supported in [serverless-mode][20].    |
| [restify][21]           | `>=3`    | Fully supported |                                            |

#### Complex framework usage

Some modern complex Node.js frameworks, such as Next.js and Nest.js, provide their own entry-point into an application. For example, instead of running `node app.js`, you may need to run `next start`. In these cases, the entry point is a file that ships in the framework package, not a local application file (`app.js`).

Loading the Datadog SDK early in your application code isn't effective because the framework could have already loaded modules that should be instrumented.

To load the SDK before the framework, use one of the following methods:

Prefix all commands you run with an environment variable:

```shell
NODE_OPTIONS='--require dd-trace/init' npm start
```

Or, modify the `package.json` file if you typically start an application with npm or yarn run scripts:

```plain
    // existing command
    "start": "next start",

    // suggested command
    "start": "node --require dd-trace/init ./node_modules/.bin/next start",
    "start": "NODE_OPTIONS='--require dd-trace/init' ./node_modules/.bin/next start",
```

**Note**: The previous examples use Next.js, but the same approach applies to other frameworks with custom entry points, such as Nest.js. Adapt the commands to fit your specific framework and setup. Either command should work, but using `NODE_OPTIONS`  also applies to any child Node.js processes.


### Data store compatibility

| Module                 | Versions   | Support Type        | Notes                                             |
| ---------------------- | ---------- | ------------------- | ------------------------------------------------- |
| [aerospike][72]        | `>=4`      | Fully supported     |                                                   |
| [cassandra-driver][28] | `>=3`      | Fully supported     |                                                   |
| [couchbase][29]        | `^2.6.12`  | Fully supported     |                                                   |
| [elasticsearch][30]    | `>=10`     | Fully supported     | Supports `@elastic/elasticsearch` versions `>=5`. |
| [ioredis][31]          | `>=2`      | Fully supported     |                                                   |
| [iovalkey][73]         | `>=0.0.1`  | Fully supported     |                                                   |
| [knex][32]             | `>=0.8`    | Fully supported     | This integration is only for context propagation. |
| [mariadb][63]          | `>=2`      | Fully supported     |                                                   |
| [memcached][33]        | `>=2.2`    | Fully supported     |                                                   |
| [mongodb-core][34]     | `>=2`      | Fully supported     | Supports Mongoose.                                |
| [mongoose][75]         | `>=4.6.4`  | Fully supported     |                                                   |
| [mysql][35]            | `>=2`      | Fully supported     |                                                   |
| [mysql2][36]           | `>=1`      | Fully supported     |                                                   |
| [opensearch][69]       | `>=1`      | Fully supported     |                                                   |
| [oracledb][37]         | `>=5`      | Fully supported     |                                                   |
| [pg][38]               | `>=4`      | Fully supported     | Supports `pg-native` when used with `pg`.         |
| [prisma][70]           | `>=6.1.0`  | Partially supported | Doesn't support DBM.                              |
| [redis][39]            | `>=0.12`   | Fully supported     |                                                   |
| [sequelize][74]        | `>=4`      | Fully supported     |                                                   |
| [sharedb][40]          | `>=1`      | Fully supported     |                                                   |
| [tedious][41]          | `>=1`      | Fully supported     | SQL Server driver for `mssql` and `sequelize`.    |


**Note**: Redis 6.0+ supports inline authentication in commands such as `HELLO`, `MIGRATE`, and `ACL SETUSER`.

  - **Datadog Trace Agent**: The minimum required and recommended version is `7.76.1` to ensure authentication parameters are automatically obfuscated in trace metadata.
  - **Datadog Lambda Extension** (Serverless environments): The minimum required version is `v28.0.0`.

### Worker compatibility

| Module                               | Versions    | Support Type    | Notes                                                                     |
| ------------------------------------ | ----------- | --------------- | ------------------------------------------------------------------------- |
| [@azure/event-hubs][78]              | `>=6.0.0`   | Fully supported |                                                                           |
| [@azure/functions][79]               | `>=4`       | Fully supported | Disabled by default. Enable with `DD_TRACE_AZURE_FUNCTIONS_ENABLED=true`. |
| [@azure/service-bus][68]             | `>=7.9.2`   | Fully supported |                                                                           |
| [@confluentinc/kafka-javascript][67] | `>=1`       | Fully supported |                                                                           |
| [@google-cloud/pubsub][42]           | `>=1.2`     | Fully supported |                                                                           |
| [amqp10][43]                         | `>=3`       | Fully supported | Supports AMQP 1.0 brokers (such as ActiveMQ, or Apache Qpid)              |
| [amqplib][44]                        | `>=0.5`     | Fully supported | Supports AMQP 0.9 brokers (such as RabbitMQ, or Apache Qpid)              |
| [bullmq][77]                         | `>=5.66.0`  | Fully supported |                                                                           |
| [generic-pool][45]                   | `>=2`       | Fully supported |                                                                           |
| [kafkajs][46]                        | `>=1.4`     | Fully supported |                                                                           |
| [rhea][48]                           | `>=1`       | Fully supported |                                                                           |


### SDK compatibility

| Module                    | Versions   | Support Type        | Notes                                                                             |
| ------------------------- | ---------- | ------------------- | --------------------------------------------------------------------------------- |
| [aws-sdk][49]             | `>=2.1.35` | Fully supported     | CloudWatch, DynamoDB, Kinesis, Redshift, S3, SNS, SQS, and generic requests.      |


### Promise library compatibility

| Module           | Versions  | Support Type    |
| ---------------- | --------- | --------------- |
| [bluebird][50]   | `>=2`     | Fully supported |
| [promise][51]    | `>=7`     | Fully supported |
| [promise-js][52] | `>=0.0.3` | Fully supported |
| [q][53]          | `>=1`     | Fully supported |
| [when][54]       | `>=3`     | Fully supported |


### Logger compatibility

| Module           | Versions  | Support Type    |
| ---------------- | --------- | --------------- |
| [bunyan][55]     | `>=1`     | Fully supported |
| [pino][57]       | `>=2`     | Fully supported |
| [winston][58]    | `>=1`     | Fully supported |


### AI/LLM compatibility

The [Automatic Instrumentation for Agent Observability][64] page contains a list of instrumented LLM packages (including Amazon Bedrock, Anthropic, LangChain, OpenAI, Azure OpenAI, Vercel AI SDK, VertexAI, and Google GenAI).


### Testing framework compatibility

The [JavaScript and TypeScript Tests][66] page contains a list of instrumented testing framework packages (including Jest, Mocha, Cucumber, Cypress, Playwright, and Vitest).


### Known transitive package compatibility

While the Datadog SDK doesn't provide direct support for modules listed here, they are known to work, as they depend on modules that the SDK does instrument.

| Module           | Notes                                        |
| ---------------- | -------------------------------------------- |
| [axios][85]      | Axios depends on the internal `http` module. |


## Unsupported libraries

### Fibers

[`fibers`][59] is incompatible with `async_hooks`, a Node.js [module][60] that is used by `dd-trace-js` to track asynchronous contexts thereby ensuring accurate tracing. Interactions between `fibers` and `async_hooks` may lead to unpreventable crashes and undefined behavior. So, the use of `dd-trace-js` with applications that invoke `fibers` directly or indirectly through frameworks such as [Meteor][61] may result in instability (crashes) or incorrect tracing.

For additional information or to discuss [leave a comment on this GitHub issue][62] or [reach out to support][3] to discuss further.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://semver.org/
[2]: https://github.com/DataDog/dd-trace-js/releases
[3]: /help/
[4]: https://github.com/nodejs/release#release-schedule
[5]: https://datadog.github.io/dd-trace-js/#integrations
[6]: https://github.com/senchalabs/connect
[7]: https://expressjs.com
[9]: https://www.fastify.io
[10]: https://github.com/graphql/graphql-js
[11]: https://grpc.io/
[12]: https://hapijs.com
[13]: https://koajs.com
[14]: https://github.com/apigee/microgateway-core
[15]: https://github.com/apigee-internal/microgateway
[16]: https://www.npmjs.com/package/@datadog/cli
[17]: https://moleculer.services/
[18]: https://nextjs.org/
[19]: https://github.com/articulate/paperplane
[20]: https://github.com/articulate/paperplane/blob/master/docs/API.md#serverless-deployment
[21]: http://restify.com
[22]: https://nodejs.org/api/dns.html
[23]: https://nodejs.org/api/fs.html
[24]: https://nodejs.org/api/http.html
[25]: https://nodejs.org/api/https.html
[26]: https://nodejs.org/api/http2.html
[27]: https://nodejs.org/api/net.html
[28]: https://github.com/datastax/nodejs-driver
[29]: https://github.com/couchbase/couchnode
[30]: https://github.com/elastic/elasticsearch-js
[31]: https://github.com/luin/ioredis
[32]: https://knexjs.org
[33]: https://github.com/3rd-Eden/memcached
[34]: https://www.mongodb.com/docs/drivers/node/current/
[35]: https://github.com/mysqljs/mysql
[36]: https://github.com/sidorares/node-mysql2
[37]: https://oracle.github.io/node-oracledb/
[38]: https://node-postgres.com
[39]: https://github.com/NodeRedis/node_redis
[40]: https://share.github.io/sharedb/
[41]: http://tediousjs.github.io/tedious
[42]: https://github.com/googleapis/nodejs-pubsub
[43]: https://github.com/noodlefrenzy/node-amqp10
[44]: https://github.com/squaremo/amqp.node
[45]: https://github.com/coopernurse/node-pool
[46]: https://github.com/tulios/kafkajs
[48]: https://github.com/amqp/rhea
[49]: https://github.com/aws/aws-sdk-js
[50]: https://github.com/petkaantonov/bluebird
[51]: https://github.com/then/promise
[52]: https://github.com/kevincennis/promise
[53]: https://github.com/kriskowal/q
[54]: https://github.com/cujojs/when
[55]: https://github.com/trentm/node-bunyan
[57]: http://getpino.io
[58]: https://github.com/winstonjs/winston
[59]: https://github.com/laverdet/node-fibers
[60]: https://nodejs.org/api/async_hooks.html
[61]: https://www.meteor.com/
[62]: https://github.com/DataDog/dd-trace-js/issues/1229
[63]: https://github.com/mariadb-corporation/mariadb-connector-nodejs
[64]: /llm_observability/instrument/auto_instrumentation/?tab=nodejs#supported-frameworks-and-libraries
[65]: https://github.com/dotansimha/graphql-yoga
[66]: /tests/setup/javascript/?tab=ciproviderwithautoinstrumentationsupport#compatibility
[67]: https://www.npmjs.com/package/@confluentinc/kafka-javascript
[68]: https://www.npmjs.com/package/@azure/service-bus
[69]: https://github.com/opensearch-project/opensearch-js
[70]: https://www.prisma.io/
[71]: https://hono.dev/
[72]: https://github.com/aerospike/aerospike-client-nodejs
[73]: https://www.npmjs.com/package/iovalkey
[74]: https://sequelize.org/
[75]: https://mongoosejs.com/
[77]: https://github.com/taskforcesh/bullmq
[78]: https://www.npmjs.com/package/@azure/event-hubs
[79]: https://www.npmjs.com/package/@azure/functions
[83]: https://nodejs.org/api/child_process.html
[84]: https://www.npmjs.com/package/ws
[85]: https://www.npmjs.com/package/axios
[86]: https://www.npmjs.com/package/ldapjs
[87]: https://www.npmjs.com/package/avsc
[88]: https://www.npmjs.com/package/apollo-server-core
[89]: https://www.npmjs.com/package/@apollo/server
[90]: https://www.npmjs.com/package/@apollo/gateway
[91]: https://docs.datadoghq.com/tracing/guide/websocket_observability/
[92]: /tracing/trace_collection/dd_libraries/nodejs/#bun-tracing-experimental
