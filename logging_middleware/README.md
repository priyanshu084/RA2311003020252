# logging_middleware

Reusable logging package for the Campus Notifications platform.
Posts logs to the Affordmed test server and mirrors output to the local console.

## Setup

```ts
import { initLogger, Log, logger } from "./logging_middleware";

// Call once after auth — pass your Bearer token
initLogger("your_bearer_token_here");
```

## API

### `Log(stack, level, package, message)`

| Param   | Type     | Values |
|---------|----------|--------|
| stack   | Stack    | `"frontend"` \| `"backend"` |
| level   | Level    | `"debug"` \| `"info"` \| `"warn"` \| `"error"` \| `"fatal"` |
| package | Package  | See below |
| message | string   | Descriptive log message |

### Frontend packages
`api` `component` `hook` `page` `state` `style`

### Backend packages
`cache` `controller` `cron_job` `db` `domain` `handler` `repository` `route` `service`

### Shared packages
`auth` `config` `middleware` `utils`

## Examples

```ts
Log("frontend", "info",  "page",      "All Notifications page mounted");
Log("frontend", "warn",  "api",       "Notifications API responded slowly");
Log("frontend", "error", "component", "Failed to render NotificationCard");
Log("backend",  "fatal", "db",        "Critical database connection failure");
```

## Convenience wrappers

```ts
logger.info("frontend", "hook", "usePriority hook initialised");
logger.error("frontend", "api", "Fetch failed with 401");
```
