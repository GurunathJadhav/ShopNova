---
type: evidence
id: EV-kg30-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T202553Z
actor: agent
role: implementer
ticket_id: T-6kx7-admin-orders
source_command: "pnpm.cmd --dir frontend test && pnpm.cmd --dir frontend run build && mvn -f backend/pom.xml test"
truncated: false
---

# Verification Evidence: T-6kx7-admin-orders (AC-all)

### Command: `pnpm.cmd --dir frontend test && pnpm.cmd --dir frontend run build && mvn -f backend/pom.xml test` (exit 0)
```

2026-11-26T01:56:59.308+05:30  INFO 6728 --- [test-adm-app-backend] [           main] r$InitializeUserDetailsManagerConfigurer : Global AuthenticationManager configured with UserDetailsService bean with name inMemoryUserDetailsManager
2026-11-26T01:56:59.549+05:30  INFO 6728 --- [test-adm-app-backend] [           main] c.t.app.repository.SchemaAndSeedTest     : Started SchemaAndSeedTest in 1.212 seconds (process running for 19.776)
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 1.998 s -- in com.testadm.app.repository.SchemaAndSeedTest
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 16, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  23.941 s
[INFO] Finished at: 2026-11-26T01:57:00+05:30
[INFO] ------------------------------------------------------------------------

$ vitest run
[90mstderr[2m | src/components/CartDrawer.test.tsx[2m > [22m[2mShopping Cart Drawer & Persistence (T-219m-cart)[2m > [22m[2mopens cart drawer when clicking Add to Cart on PDP, showing variant, quantity, subtotal, and badge count
[22m[39mWarning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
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
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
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
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App
Warning: An update to AppContent inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at AppContent (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:61:57)
    at ThemeProvider (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\theme\ThemeProvider.tsx:27:26)
    at App

$ tsc --noEmit && vite build
Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK. Please add Mockito as an agent to your build what is described in Mockito's documentation: https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html#0.3
Java HotSpot(TM) 64-Bit Server VM warning: Sharing is only supported for boot loader classes because bootstrap classpath has been appended
WARNING: A Java agent has been loaded dynamically (C:\Users\User\.m2\repository\net\bytebuddy\byte-buddy-agent\1.15.11\byte-buddy-agent-1.15.11.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is not in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
```
