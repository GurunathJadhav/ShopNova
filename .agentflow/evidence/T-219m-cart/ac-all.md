---
type: evidence
id: EV-fwb6-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T191245Z
actor: agent
role: implementer
ticket_id: T-219m-cart
source_command: "cd frontend && pnpm.cmd test && pnpm.cmd run build && cd ../backend && mvn.cmd test"
truncated: false
---

# Verification Evidence: T-219m-cart (AC-all)

### Command: `cd frontend && pnpm.cmd test && pnpm.cmd run build && cd ../backend && mvn.cmd test` (exit 0)
```
[INFO] Building test-adm-app-backend 0.1.0-SNAPSHOT
[INFO]   from pom.xml
[INFO] --------------------------------[ jar ]---------------------------------
[INFO] 
[INFO] --- resources:3.3.1:resources (default-resources) @ backend ---
[INFO] Copying 1 resource from src\main\resources to target\classes
[INFO] Copying 0 resource from src\main\resources to target\classes
[INFO] 
[INFO] --- compiler:3.13.0:compile (default-compile) @ backend ---
[INFO] Nothing to compile - all classes are up to date.
[INFO] 
[INFO] --- resources:3.3.1:testResources (default-testResources) @ backend ---
[INFO] skip non existing resourceDirectory C:\Users\User\Desktop\TEST-ADM-APP\backend\src\test\resources
[INFO] 
[INFO] --- compiler:3.13.0:testCompile (default-testCompile) @ backend ---
[INFO] Nothing to compile - all classes are up to date.
[INFO] 
[INFO] --- surefire:3.5.2:test (default-test) @ backend ---
[INFO] Using auto detected provider org.apache.maven.surefire.junitplatform.JUnitPlatformProvider
[INFO] 
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running com.testadm.app.ApplicationTests
00:42:59.088 [main] INFO org.springframework.test.context.support.AnnotationConfigContextLoaderUtils -- Could not detect default configuration classes for test class [com.testadm.app.ApplicationTests]: ApplicationTests does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
00:42:59.233 [main] INFO org.springframework.boot.test.context.SpringBootTestContextBootstrapper -- Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.ApplicationTests

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/

 :: Spring Boot ::                (v3.4.1)

2026-11-26T00:42:59.781+05:30  INFO 10444 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : Starting ApplicationTests using Java 21.0.9 with PID 10444 (started by User in C:\Users\User\Desktop\TEST-ADM-APP\backend)
2026-11-26T00:42:59.783+05:30  INFO 10444 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : No active profile set, falling back to 1 default profile: "default"
2026-11-26T00:43:00.672+05:30  INFO 10444 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Bootstrapping Spring Data JPA repositories in DEFAULT mode.
2026-11-26T00:43:00.705+05:30  INFO 10444 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 18 ms. Found 0 JPA repository interfaces.
2026-11-26T00:43:01.224+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.hibernate.jpa.internal.util.LogHelper  : HHH000204: Processing PersistenceUnitInfo [name: default]
2026-11-26T00:43:01.301+05:30  INFO 10444 --- [test-adm-app-backend] [           main] org.hibernate.Version                    : HHH000412: Hibernate ORM core version 6.6.4.Final
2026-11-26T00:43:01.355+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.h.c.internal.RegionFactoryInitiator    : HHH000026: Second-level cache disabled
2026-11-26T00:43:01.772+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.s.o.j.p.SpringPersistenceUnitInfo      : No LoadTimeWeaver setup: ignoring JPA class transformer
2026-11-26T00:43:01.810+05:30  INFO 10444 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Starting...
2026-11-26T00:43:02.033+05:30  INFO 10444 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.pool.HikariPool        : HikariPool-1 - Added connection conn0: url=jdbc:h2:mem:testdb user=SA
2026-11-26T00:43:02.035+05:30  INFO 10444 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Start completed.
2026-11-26T00:43:02.108+05:30  INFO 10444 --- [test-adm-app-backend] [           main] org.hibernate.orm.connections.pooling    : HHH10001005: Database info:
	Database JDBC URL [Connecting through datasource 'HikariDataSource (HikariPool-1)']
	Database driver: undefined/unknown
	Database version: 2.3.232
	Autocommit mode: undefined/unknown
	Isolation level: undefined/unknown
	Minimum pool size: undefined/unknown
	Maximum pool size: undefined/unknown
2026-11-26T00:43:02.405+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.h.e.t.j.p.i.JtaPlatformInitiator       : HHH000489: No JTA platform available (set 'hibernate.transaction.jta.platform' to enable JTA platform integration)
2026-11-26T00:43:02.407+05:30  INFO 10444 --- [test-adm-app-backend] [           main] j.LocalContainerEntityManagerFactoryBean : Initialized JPA EntityManagerFactory for persistence unit 'default'
2026-11-26T00:43:03.154+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.s.b.t.m.w.SpringBootMockServletContext : Initializing Spring TestDispatcherServlet ''
2026-11-26T00:43:03.154+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.s.t.web.servlet.TestDispatcherServlet  : Initializing Servlet ''
2026-11-26T00:43:03.159+05:30  INFO 10444 --- [test-adm-app-backend] [           main] o.s.t.web.servlet.TestDispatcherServlet  : Completed initialization in 4 ms
2026-11-26T00:43:03.200+05:30  INFO 10444 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : Started ApplicationTests in 3.79 seconds (process running for 5.054)
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 5.176 s -- in com.testadm.app.ApplicationTests
[INFO] Running com.testadm.app.cart.CartControllerTest
2026-11-26T00:43:03.967+05:30  INFO 10444 --- [test-adm-app-backend] [           main] t.c.s.AnnotationConfigContextLoaderUtils : Could not detect default configuration classes for test class [com.testadm.app.cart.CartControllerTest]: CartControllerTest does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
2026-11-26T00:43:04.118+05:30  INFO 10444 --- [test-adm-app-backend] [           main] .b.t.c.SpringBootTestContextBootstrapper : Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.cart.CartControllerTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.328 s -- in com.testadm.app.cart.CartControllerTest
[INFO] Running com.testadm.app.product.ProductControllerTest
2026-11-26T00:43:04.303+05:30  INFO 10444 --- [test-adm-app-backend] [           main] t.c.s.AnnotationConfigContextLoaderUtils : Could not detect default configuration classes for test class [com.testadm.app.product.ProductControllerTest]: ProductControllerTest does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
2026-11-26T00:43:04.337+05:30  INFO 10444 --- [test-adm-app-backend] [           main] .b.t.c.SpringBootTestContextBootstrapper : Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.product.ProductControllerTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.104 s -- in com.testadm.app.product.ProductControllerTest
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  8.497 s
[INFO] Finished at: 2026-11-26T00:43:04+05:30
[INFO] ------------------------------------------------------------------------

$ vitest run
[90mstderr[2m | src/components/CartDrawer.test.tsx[2m > [22m[2mShopping Cart Drawer & Persistence (T-219m-cart)[2m > [22m[2mrecalculates subtotal in real-time on quantity increase/decrease and item removal
[22m[39mWarning: An update to App inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at App (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:27:51)
Warning: An update to App inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at App (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:27:51)
Warning: An update to App inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at App (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:27:51)

[90mstderr[2m | src/components/CartDrawer.test.tsx[2m > [22m[2mShopping Cart Drawer & Persistence (T-219m-cart)[2m > [22m[2mapplies valid promo codes to total and displays an error for invalid codes
[22m[39mWarning: An update to App inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at App (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:27:51)
Warning: An update to App inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at App (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:27:51)
Warning: An update to App inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://reactjs.org/link/wrap-tests-with-act
    at App (C:\Users\User\Desktop\TEST-ADM-APP\frontend\src\App.tsx:27:51)

$ tsc --noEmit && vite build
Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK. Please add Mockito as an agent to your build what is described in Mockito's documentation: https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html#0.3
Java HotSpot(TM) 64-Bit Server VM warning: Sharing is only supported for boot loader classes because bootstrap classpath has been appended
WARNING: A Java agent has been loaded dynamically (C:\Users\User\.m2\repository\net\bytebuddy\byte-buddy-agent\1.15.11\byte-buddy-agent-1.15.11.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is not in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
```
