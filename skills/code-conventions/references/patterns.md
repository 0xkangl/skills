# 通用设计模式

## 数据访问与缓存

| 逻辑职责 | 负责 |
|---|---|
| Handler / controller | 解析与校验请求，调用 service，装配响应，编排响应缓存 |
| Service / use case | 编排业务规则、事务与业务数据缓存；依赖数据访问接口 |
| Repository | 直接访问 Postgres、外部 API、内存等数据源，封装持久化细节 |

调用方向从 handler 到 service 再到 repository。service 独立于 HTTP，repository 不调用 service。按项目组织逻辑职责；[Go 后端](golang/go-project.md)默认每个业务模块一个包。

按业务所需公开仓储操作，如 `findById`、分页 `findAll`、`create`、`update`、`delete`。业务层通过同一接口使用真实或内存实现。Redis 作主存储时属于数据源；作缓存时，读取、回源、写入与失效均由 handler 或 service 编排。禁止在 repository 或其包装器中隐藏缓存。可复用的缓存适配器只封装技术操作。

## 依赖与状态

- 通过构造函数或入参传递仓储、缓存和日志等依赖。调用签名应能看出哪些依赖可替换；避免在业务对象中构造具体实现、读取全局单例或查服务定位器。
- 用枚举或联合类型表示有限状态并穷尽分支；用包装类型区分同底层类型的 `UserId` 与 `OrderId`；在类型上区分必填与可选。外部输入先校验再构造领域对象。

## API 响应

全模块共享成功和错误判别字段、业务错误码、泛化消息及可选字段详情。有响应体的接口和分页元数据遵循 [HTTP 契约](http-constitution.md)；业务码段见[错误码注册表](error-codes.md)。
