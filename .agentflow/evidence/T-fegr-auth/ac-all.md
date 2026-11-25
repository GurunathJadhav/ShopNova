---
type: evidence
id: EV-e3ah-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T200454Z
actor: agent
role: implementer
ticket_id: T-fegr-auth
source_command: "mvn -f backend/pom.xml test -q && cd frontend && pnpm.cmd test && pnpm.cmd build"
truncated: false
---

# Verification Evidence: T-fegr-auth (AC-all)

### Command: `mvn -f backend/pom.xml test -q && cd frontend && pnpm.cmd test && pnpm.cmd build` (exit 0)
```

[2m Test Files [22m [1m[32m8 passed[39m[22m[90m (8)[39m
[2m      Tests [22m [1m[32m30 passed[39m[22m[90m (30)[39m
[2m   Start at [22m 01:35:12
[2m   Duration [22m 8.80s[2m (transform 472ms, setup 0ms, collect 5.53s, tests 5.47s, environment 10.60s, prepare 1.52s)[22m

[36mvite v6.4.6 [32mbuilding for production...[36m[39m
transforming...
[32m✓[39m 1584 modules transformed.
rendering chunks...
computing gzip size...
[2mdist/[22m[32mindex.html                 [39m[1m[2m  0.53 kB[22m[1m[22m[2m │ gzip:  0.34 kB[22m
[2mdist/[22m[35massets/index-DS-iDw0V.css  [39m[1m[2m 43.40 kB[22m[1m[22m[2m │ gzip:  8.38 kB[22m
[2mdist/[22m[36massets/index-BC4yfvpG.js   [39m[1m[2m220.46 kB[22m[1m[22m[2m │ gzip: 64.99 kB[22m
[32m✓ built in 2.38s[39m

Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK. Please add Mockito as an agent to your build what is described in Mockito's documentation: https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html#0.3
Java HotSpot(TM) 64-Bit Server VM warning: Sharing is only supported for boot loader classes because bootstrap classpath has been appended
WARNING: A Java agent has been loaded dynamically (C:\Users\User\.m2\repository\net\bytebuddy\byte-buddy-agent\1.15.11\byte-buddy-agent-1.15.11.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is not in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
$ vitest run
[90mstderr[2m | src/components/CartDrawer.test.tsx[2m > [22m[2mShopping Cart Drawer & Persistence (T-219m-cart)[2m > [22m[2mopens cart drawer when clicking Add to Cart on PDP, showing variant, quantity, subtotal, and badge count
[22m[39mWarning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App

[90mstderr[2m | src/components/CartDrawer.test.tsx[2m > [22m[2mShopping Cart Drawer & Persistence (T-219m-cart)[2m > [22m[2mrecalculates subtotal in real-time on quantity increase/decrease and item removal
[22m[39mWarning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App

[90mstderr[2m | src/components/CartDrawer.test.tsx[2m > [22m[2mShopping Cart Drawer & Persistence (T-219m-cart)[2m > [22m[2mapplies valid promo codes to total and displays an error for invalid codes
[22m[39mWarning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:49:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App

$ tsc --noEmit && vite build
```
