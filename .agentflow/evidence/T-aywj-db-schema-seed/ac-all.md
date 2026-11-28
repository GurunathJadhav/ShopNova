---
type: evidence
id: EV-d6er-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T192455Z
actor: agent
role: implementer
ticket_id: T-aywj-db-schema-seed
source_command: "mvn -f backend/pom.xml test"
truncated: false
---

# Verification Evidence: T-aywj-db-schema-seed (AC-all)

### Command: `mvn -f backend/pom.xml test` (exit 0)
```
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
00:54:59.642 [main] INFO org.springframework.test.context.support.AnnotationConfigContextLoaderUtils -- Could not detect default configuration classes for test class [com.testadm.app.ApplicationTests]: ApplicationTests does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
00:54:59.825 [main] INFO org.springframework.boot.test.context.SpringBootTestContextBootstrapper -- Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.ApplicationTests

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/

 :: Spring Boot ::                (v3.4.1)

2026-11-26T00:55:00.400+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : Starting ApplicationTests using Java 21.0.9 with PID 13864 (started by User in C:\Users\User\Desktop\TEST-ADM-APP\backend)
2026-11-26T00:55:00.401+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : No active profile set, falling back to 1 default profile: "default"
2026-11-26T00:55:01.455+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Bootstrapping Spring Data JPA repositories in DEFAULT mode.
2026-11-26T00:55:01.599+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 122 ms. Found 7 JPA repository interfaces.
2026-11-26T00:55:02.267+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.hibernate.jpa.internal.util.LogHelper  : HHH000204: Processing PersistenceUnitInfo [name: default]
2026-11-26T00:55:02.375+05:30  INFO 13864 --- [test-adm-app-backend] [           main] org.hibernate.Version                    : HHH000412: Hibernate ORM core version 6.6.4.Final
2026-11-26T00:55:02.427+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.h.c.internal.RegionFactoryInitiator    : HHH000026: Second-level cache disabled
2026-11-26T00:55:02.932+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.s.o.j.p.SpringPersistenceUnitInfo      : No LoadTimeWeaver setup: ignoring JPA class transformer
2026-11-26T00:55:02.974+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Starting...
2026-11-26T00:55:03.289+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.pool.HikariPool        : HikariPool-1 - Added connection conn0: url=jdbc:h2:mem:testdb user=SA
2026-11-26T00:55:03.290+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Start completed.
2026-11-26T00:55:03.385+05:30  INFO 13864 --- [test-adm-app-backend] [           main] org.hibernate.orm.connections.pooling    : HHH10001005: Database info:
	Database JDBC URL [Connecting through datasource 'HikariDataSource (HikariPool-1)']
	Database driver: undefined/unknown
	Database version: 2.3.232
	Autocommit mode: undefined/unknown
	Isolation level: undefined/unknown
	Minimum pool size: undefined/unknown
	Maximum pool size: undefined/unknown
2026-11-26T00:55:04.747+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.h.e.t.j.p.i.JtaPlatformInitiator       : HHH000489: No JTA platform available (set 'hibernate.transaction.jta.platform' to enable JTA platform integration)
2026-11-26T00:55:04.826+05:30  INFO 13864 --- [test-adm-app-backend] [           main] j.LocalContainerEntityManagerFactoryBean : Initialized JPA EntityManagerFactory for persistence unit 'default'
2026-11-26T00:55:06.330+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.s.b.t.m.w.SpringBootMockServletContext : Initializing Spring TestDispatcherServlet ''
2026-11-26T00:55:06.330+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.s.t.web.servlet.TestDispatcherServlet  : Initializing Servlet ''
2026-11-26T00:55:06.334+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.s.t.web.servlet.TestDispatcherServlet  : Completed initialization in 0 ms
2026-11-26T00:55:06.366+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.testadm.app.ApplicationTests         : Started ApplicationTests in 6.365 seconds (process running for 7.665)
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 8.317 s -- in com.testadm.app.ApplicationTests
[INFO] Running com.testadm.app.cart.CartControllerTest
2026-11-26T00:55:07.732+05:30  INFO 13864 --- [test-adm-app-backend] [           main] t.c.s.AnnotationConfigContextLoaderUtils : Could not detect default configuration classes for test class [com.testadm.app.cart.CartControllerTest]: CartControllerTest does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
2026-11-26T00:55:07.765+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .b.t.c.SpringBootTestContextBootstrapper : Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.cart.CartControllerTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.282 s -- in com.testadm.app.cart.CartControllerTest
[INFO] Running com.testadm.app.product.ProductControllerTest
2026-11-26T00:55:08.048+05:30  INFO 13864 --- [test-adm-app-backend] [           main] t.c.s.AnnotationConfigContextLoaderUtils : Could not detect default configuration classes for test class [com.testadm.app.product.ProductControllerTest]: ProductControllerTest does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
2026-11-26T00:55:08.082+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .b.t.c.SpringBootTestContextBootstrapper : Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.product.ProductControllerTest
2026-11-26T00:55:08.274+05:30  WARN 13864 --- [test-adm-app-backend] [           main] ration$PageModule$WarningLoggingModifier : Serializing PageImpl instances as-is is not supported, meaning that there is no guarantee about the stability of the resulting JSON structure!
	For a stable JSON structure, please use Spring Data's PagedModel (globally via @EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO))
	or Spring HATEOAS and Spring Data's PagedResourcesAssembler as documented in https://docs.spring.io/spring-data/commons/reference/repositories/core-extensions.html#core.web.pageables.

[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.306 s -- in com.testadm.app.product.ProductControllerTest
[INFO] Running com.testadm.app.repository.SchemaAndSeedTest
2026-11-26T00:55:08.363+05:30  INFO 13864 --- [test-adm-app-backend] [           main] t.c.s.AnnotationConfigContextLoaderUtils : Could not detect default configuration classes for test class [com.testadm.app.repository.SchemaAndSeedTest]: SchemaAndSeedTest does not declare any static, non-private, non-final, nested classes annotated with @Configuration.
2026-11-26T00:55:08.388+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .b.t.c.SpringBootTestContextBootstrapper : Found @SpringBootConfiguration com.testadm.app.Application for test class com.testadm.app.repository.SchemaAndSeedTest

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/

 :: Spring Boot ::                (v3.4.1)

2026-11-26T00:55:08.455+05:30  INFO 13864 --- [test-adm-app-backend] [           main] c.t.app.repository.SchemaAndSeedTest     : Starting SchemaAndSeedTest using Java 21.0.9 with PID 13864 (started by User in C:\Users\User\Desktop\TEST-ADM-APP\backend)
2026-11-26T00:55:08.455+05:30  INFO 13864 --- [test-adm-app-backend] [           main] c.t.app.repository.SchemaAndSeedTest     : No active profile set, falling back to 1 default profile: "default"
2026-11-26T00:55:08.703+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Bootstrapping Spring Data JPA repositories in DEFAULT mode.
2026-11-26T00:55:08.722+05:30  INFO 13864 --- [test-adm-app-backend] [           main] .s.d.r.c.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 19 ms. Found 7 JPA repository interfaces.
2026-11-26T00:55:08.892+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.hibernate.jpa.internal.util.LogHelper  : HHH000204: Processing PersistenceUnitInfo [name: default]
2026-11-26T00:55:08.898+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.h.c.internal.RegionFactoryInitiator    : HHH000026: Second-level cache disabled
2026-11-26T00:55:08.910+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.s.o.j.p.SpringPersistenceUnitInfo      : No LoadTimeWeaver setup: ignoring JPA class transformer
2026-11-26T00:55:08.912+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-2 - Starting...
2026-11-26T00:55:08.913+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.pool.HikariPool        : HikariPool-2 - Added connection conn10: url=jdbc:h2:mem:testdb user=SA
2026-11-26T00:55:08.915+05:30  INFO 13864 --- [test-adm-app-backend] [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-2 - Start completed.
2026-11-26T00:55:08.915+05:30  INFO 13864 --- [test-adm-app-backend] [           main] org.hibernate.orm.connections.pooling    : HHH10001005: Database info:
	Database JDBC URL [Connecting through datasource 'HikariDataSource (HikariPool-2)']
	Database driver: undefined/unknown
	Database version: 2.3.232
	Autocommit mode: undefined/unknown
	Isolation level: undefined/unknown
	Minimum pool size: undefined/unknown
	Maximum pool size: undefined/unknown
2026-11-26T00:55:09.137+05:30  INFO 13864 --- [test-adm-app-backend] [           main] o.h.e.t.j.p.i.JtaPlatformInitiator       : HHH000489: No JTA platform available (set 'hibernate.transaction.jta.platform' to enable JTA platform integration)
2026-11-26T00:55:09.167+05:30  INFO 13864 --- [test-adm-app-backend] [           main] j.LocalContainerEntityManagerFactoryBean : Initialized JPA EntityManagerFactory for persistence unit 'default'
2026-11-26T00:55:09.394+05:30  INFO 13864 --- [test-adm-app-backend] [           main] c.t.app.repository.SchemaAndSeedTest     : Started SchemaAndSeedTest in 1.006 seconds (process running for 10.693)
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 1.349 s -- in com.testadm.app.repository.SchemaAndSeedTest
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 9, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  13.286 s
[INFO] Finished at: 2026-11-26T00:55:09+05:30
[INFO] ------------------------------------------------------------------------

Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK. Please add Mockito as an agent to your build what is described in Mockito's documentation: https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html#0.3
Java HotSpot(TM) 64-Bit Server VM warning: Sharing is only supported for boot loader classes because bootstrap classpath has been appended
WARNING: A Java agent has been loaded dynamically (C:\Users\User\.m2\repository\net\bytebuddy\byte-buddy-agent\1.15.11\byte-buddy-agent-1.15.11.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is not in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
```
