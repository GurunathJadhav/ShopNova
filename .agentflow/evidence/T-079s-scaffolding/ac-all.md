---
type: evidence
id: EV-1r6m-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T185735Z
actor: agent
role: implementer
ticket_id: T-079s-scaffolding
source_command: "cd frontend && pnpm.cmd test && pnpm.cmd build && cd ../backend && mvn test"
truncated: false
---

# Verification Evidence: T-079s-scaffolding (AC-all)

### Command: `cd frontend && pnpm.cmd test && pnpm.cmd build && cd ../backend && mvn test` (exit 0)
```
[1m[7m[36m RUN [39m[27m[22m [36mv2.1.9 [39m[90mC:/Users/User/Desktop/TEST-ADM-APP/frontend[39m

 [32m✓[39m src/App.test.tsx [2m([22m[2m3 tests[22m[2m)[22m[90m 168[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m3 passed[39m[22m[90m (3)[39m
[2m   Start at [22m 00:27:36
[2m   Duration [22m 2.65s[2m (transform 132ms, setup 0ms, collect 834ms, tests 168ms, environment 1.28s, prepare 128ms)[22m

[36mvite v6.4.6 [32mbuilding for production...[36m[39m
transforming...
[32m✓[39m 1572 modules transformed.
rendering chunks...
computing gzip size...
[2mdist/[22m[32mindex.html                 [39m[1m[2m  0.52 kB[22m[1m[22m[2m │ gzip:  0.33 kB[22m
[2mdist/[22m[35massets/index-0_5Jt0Rr.css  [39m[1m[2m  5.14 kB[22m[1m[22m[2m │ gzip:  1.60 kB[22m
[2mdist/[22m[36massets/index-DtK6LIFj.js   [39m[1m[2m150.80 kB[22m[1m[22m[2m │ gzip: 48.59 kB[22m
[32m✓ built in 2.47s[39m
[INFO] Scanning for projects...
[INFO] 
[INFO] ------------------------< com.testadm:backend >-------------------------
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
00:27:49.553 [main] INFO org.springframework.test.context.support.AnnotationConfigContextLoaderUtils -- Could not detect default configuration classes for test class [com.testadm.app.ApplicationTests]: ApplicationTests does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
00:27:49.706 [main] INFO org.springframework.boot.test.context.SpringBootTestContextBootstrapper -- Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.ApplicationTests

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/

 :: Spring Boot ::                (v3.4.1)

2026-11-26T00:27:50.428+05:30  INFO 18860 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : Starting ApplicationTests using Java 21.0.9 with PID 18860 (started by User in C:\Users\User\Desktop\TEST-ADM-APP\backend)
2026-11-26T00:27:50.429+05:30  INFO 18860 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : No active profile set, falling back to 1 default profile: "default"
2026-11-26T00:27:51.459+05:30  INFO 18860 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Bootstrapping Spring Data JPA repositories in DEFAULT mode.
2026-11-26T00:27:51.504+05:30  INFO 18860 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 23 ms. Found 0 JPA repository interfaces.
2026-11-26T00:27:52.151+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.hibernate.jpa.internal.util.LogHelper  : HHH000204: Processing PersistenceUnitInfo [name: default]
2026-11-26T00:27:52.276+05:30  INFO 18860 --- [test-adm-app-backend] [           main] org.hibernate.Version                    : HHH000412: Hibernate ORM core version 6.6.4.Final
2026-11-26T00:27:52.345+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.h.c.internal.RegionFactoryInitiator    : HHH000026: Second-level cache disabled
2026-11-26T00:27:52.874+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.s.o.j.p.SpringPersistenceUnitInfo      : No LoadTimeWeaver setup: ignoring JPA class transformer
2026-11-26T00:27:52.925+05:30  INFO 18860 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Starting...
2026-11-26T00:27:53.285+05:30  INFO 18860 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.pool.HikariPool        : HikariPool-1 - Added connection conn0: url=jdbc:h2:mem:testdb user=SA
2026-11-26T00:27:53.288+05:30  INFO 18860 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Start completed.
2026-11-26T00:27:53.410+05:30  INFO 18860 --- [test-adm-app-backend] [           main] org.hibernate.orm.connections.pooling    : HHH10001005: Database info:
	Database JDBC URL [Connecting through datasource 'HikariDataSource (HikariPool-1)']
	Database driver: undefined/unknown
	Database version: 2.3.232
	Autocommit mode: undefined/unknown
	Isolation level: undefined/unknown
	Minimum pool size: undefined/unknown
	Maximum pool size: undefined/unknown
2026-11-26T00:27:54.061+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.h.e.t.j.p.i.JtaPlatformInitiator       : HHH000489: No JTA platform available (set 'hibernate.transaction.jta.platform' to enable JTA platform integration)
2026-11-26T00:27:54.068+05:30  INFO 18860 --- [test-adm-app-backend] [           main] j.LocalContainerEntityManagerFactoryBean : Initialized JPA EntityManagerFactory for persistence unit 'default'
2026-11-26T00:27:54.954+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.s.b.t.m.w.SpringBootMockServletContext : Initializing Spring TestDispatcherServlet ''
2026-11-26T00:27:54.955+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.s.t.web.servlet.TestDispatcherServlet  : Initializing Servlet ''
2026-11-26T00:27:54.959+05:30  INFO 18860 --- [test-adm-app-backend] [           main] o.s.t.web.servlet.TestDispatcherServlet  : Completed initialization in 2 ms
2026-11-26T00:27:55.000+05:30  INFO 18860 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : Started ApplicationTests in 5.074 seconds (process running for 6.353)
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 6.669 s -- in com.testadm.app.ApplicationTests
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  9.892 s
[INFO] Finished at: 2026-11-26T00:27:56+05:30
[INFO] ------------------------------------------------------------------------

$ vitest run
$ tsc --noEmit && vite build
Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK. Please add Mockito as an agent to your build what is described in Mockito's documentation: https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html#0.3
Java HotSpot(TM) 64-Bit Server VM warning: Sharing is only supported for boot loader classes because bootstrap classpath has been appended
WARNING: A Java agent has been loaded dynamically (C:\Users\User\.m2\repository\net\bytebuddy\byte-buddy-agent\1.15.11\byte-buddy-agent-1.15.11.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is not in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
```
