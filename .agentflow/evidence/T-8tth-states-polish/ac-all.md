---
type: evidence
id: EV-4cv9-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261128T171821Z
actor: agent
role: implementer
ticket_id: T-8tth-states-polish
source_command: "cd frontend && pnpm.cmd test && pnpm.cmd build"
truncated: false
---

# Verification Evidence: T-8tth-states-polish (AC-all)

### Command: `cd frontend && pnpm.cmd test && pnpm.cmd build` (exit 0)
```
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
```
