# Troubleshooting E2E Tests

## Port 3017 Already in Use

If you see the error:

```
Error: listen EADDRINUSE: address already in use :::3017
```

Playwright intentionally refuses to reuse an existing process, because reusing port 3000 once
caused this suite to test a different application. Identify the owner without terminating it:

```bash
lsof -nP -iTCP:3017 -sTCP:LISTEN
```

Stop that process through the terminal, application, or service that launched it, or choose a
different isolated port by changing both `use.baseURL` and `webServer.url` in
`playwright.config.ts`. Do not use a blanket kill command.

## Tests Failing

### Check if server is responding

```bash
curl http://127.0.0.1:3017
```

If this fails, the server isn't ready yet.

### Run tests in headed mode

```bash
pnpm exec playwright test --headed
```

This opens the browser so you can see what's happening.

### Debug mode

```bash
pnpm exec playwright test --debug
```

This pauses execution and opens Playwright Inspector.

## Common Issues

### "Cannot find module '@playwright/test'"

Run:

```bash
pnpm install --frozen-lockfile
```

### Tests timing out

- Check whether the isolated dev server started successfully
- Increase timeout in `playwright.config.ts`
- Verify network connectivity

### Permission errors

Tests automatically grant microphone/camera permissions, but if issues persist:

- Check browser settings
- Run tests in headed mode to see permission prompts
