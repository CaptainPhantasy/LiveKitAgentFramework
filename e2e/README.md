# End-to-End Testing Suite

This directory contains end-to-end tests written from a human end-user perspective using Playwright.

## Overview

The test suite includes **54 scenarios per browser** and **162 project cases** across Chromium,
Firefox, and WebKit:

- **Welcome Screen** (8 tests)
- **API Endpoints** (9 tests)
- **Session Flow** (7 tests)
- **UI Components** (13 tests)
- **Error Handling** (11 tests)
- **Complete User Journeys** (6 tests)

## Test Structure

### 01-welcome-screen.spec.ts

Tests the initial welcome screen that users see:

- Page loading and visibility
- Start button display and functionality
- Help links
- Responsive design (mobile, tablet, desktop)
- Accessibility features

### 02-api-endpoints.spec.ts

Tests server-rendered app configuration and API behavior:

- Welcome text, start action, metadata, and documentation link
- `POST /api/connection-details` - LiveKit connection setup
- Error handling and edge cases
- HTTP method validation

### 03-session-flow.spec.ts

Tests the complete session flow:

- Welcome → Session transition
- Session initialization
- Permission handling
- Session termination
- State management

### 04-ui-components.spec.ts

Tests individual UI components:

- Control bar (microphone, camera, chat, screen share, leave)
- Chat interface
- Responsive layouts
- Accessibility (ARIA labels, keyboard navigation)

### 05-error-handling.spec.ts

Tests error scenarios:

- API failures
- Network timeouts
- Invalid responses
- Missing configuration
- Permission denials
- Edge cases

### 06-integration.spec.ts

Tests complete user journeys:

- Full flow: welcome → start → interact → end
- Keyboard navigation
- Mobile device experience
- Rapid interactions
- Multiple sessions
- UI exploration

## Running Tests

### Run all tests

```bash
pnpm test:e2e
```

### Run the verified Chromium suite

```bash
pnpm test:e2e:chromium
```

### Run a specific test file

```bash
pnpm exec playwright test e2e/01-welcome-screen.spec.ts --project=chromium
```

### Run interactively, headed, or in debug mode

```bash
pnpm exec playwright test --ui
pnpm exec playwright test --headed
pnpm exec playwright test --debug
```

### View test report

```bash
pnpm exec playwright show-report
```

## Configuration

Tests are configured in `playwright.config.ts`:

- Starts an isolated dev server on port 3017
- Does not reuse an unrelated server already running on that port
- Tests run on Chromium, Firefox, and WebKit
- Screenshots and videos captured on failure
- HTML report generated after test run

## Test Philosophy

These tests are written from a **human end-user perspective**, meaning:

1. **Real user interactions** - Tests simulate actual clicks, typing, and navigation
2. **Visual verification** - Tests check what users see on screen
3. **Accessibility** - Tests verify keyboard navigation and ARIA labels
4. **Responsive design** - Tests run on multiple viewport sizes
5. **Error scenarios** - Tests handle edge cases users might encounter
6. **Complete journeys** - Tests cover full user workflows

## Notes

- Playwright starts and stops the Next.js dev server automatically
- A real connected-agent session requires `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and
  `LIVEKIT_API_SECRET`; the unconfigured error path is tested without secrets
- Tests are designed to be resilient and handle missing configuration gracefully
- Browser permissions are automatically granted for microphone/camera during tests

## Continuous Improvement

As you continue developing, add new tests to verify:

- New features work correctly
- Bug fixes are properly tested
- Regressions are caught early
- User experience remains consistent
