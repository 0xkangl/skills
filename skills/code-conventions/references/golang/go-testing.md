# Go 测试

在[通用测试规范](../testing.md)基础上，新服务按以下约定组织；已有系统随相关改动逐步迁移。

## 文件、场景与依赖

- 单测与源码同目录，用 `handler_test.go`、`service_test.go` 等 `_test.go` 文件。可用 `package user_test` 测公开 API，公开入口不可达的内部路径可用 `package user`。不要为测试导出生产符号。
- 用 `Test<功能>_<场景>_<结果>` 命名。一个函数有三个及以上同类场景时，优先表驱动，将具名输入、预期结果或错误放入表，每行用 `t.Run(tc.name, ...)` 单独报告。独立用例可显式 `t.Parallel()`；循环变量语义见[风格规范](go-style.md)。
- 只替换依赖。优先消费方真实使用的小接口，简单场景用函数字段 stub，复杂接口可用 mockgen / moq。HTTP 适配测试可用真实 service 配 fake 存储；需独立隔离用例时再定义 handler 侧小接口。
- 包内 mock 和 factory 保持私有，放当前 `_test.go` 或共享的 `testutil_test.go`。factory 调用 `t.Helper()`，生成有效、自洽的默认值，可用 `...func(*User)` 覆盖字段；避免生产数据和无语义魔数。

## HTTP 与错误断言

- 使用 `httptest.NewRequest` 和 `httptest.NewRecorder` 调用 handler，无需监听端口。核对 HTTP 状态、契约要求的信封字段、业务码和业务数据；先确认 JSON 解码成功，再断言字段。[HTTP 契约](../http-constitution.md) · [错误码](../error-codes.md)
- 按错误类型、哨兵或码断言，如 `errors.Is` / `errors.As`。用 testify 时，`require.Error` 使失败中止当前测试，`assert.Error` 记录失败并继续；二者都要求有错误。后续依赖错误值时先 require。验证对外业务码，勿绑定可变文案。

## 集成与端到端

- 真实 DB 或有状态 HTTP 服务的测试放 `tests/integration/`，端到端放 `tests/e2e/`。各目录的测试及跨模块 helper 文件首行用相应的 `//go:build integration` 或 `//go:build e2e`，空一行后声明包。默认 `go test ./...` 只运行单测。
- CI 自动运行集成测试，本地显式选择；用 testcontainers、临时数据库或 `docker-compose.test.yml` 自动提供依赖。测试写入须隔离：能绑定同一事务时回滚，其他情况用独立库、schema 或专属数据并清理。套件级清表仅在用例间已隔离时适用，避免并行用例相互破坏数据。

## 并发与覆盖率

- 用通道、WaitGroup 或限时条件等待同步，避免 `time.Sleep` 猜测时序。Go 1.25+ 可用 `testing/synctest` 测适合虚拟时钟的自包含并发逻辑。用 `go test -race ./...` 在支持的平台检查实际执行路径。
- `Fatal`、`Fatalf`、`FailNow`、`SkipNow`、`Parallel` 等须由测试函数所在 goroutine 调用。工作 goroutine 可发结果给测试 goroutine，或用支持并发的 Error / Log 等方法；测试返回前等待工作完成。

## Makefile 与 CI 入口

| 目标 | 命令 |
|---|---|
| `test` | `go test ./...` |
| `test-cover` | `go test -coverprofile=coverage.out ./...`，再用 `go tool cover -func=coverage.out` 看汇总 |
| `test-integration` | `go test -tags=integration ./tests/integration/...` |
| `test-e2e` | `go test -tags=e2e ./tests/e2e/...` |

HTML 报告用 `go tool cover -html=coverage.out -o coverage.html`；包级用 `go test -coverprofile=coverage.out ./internal/user`；覆盖率可与 `-race` 合用。项目阈值与 CI 按[通用测试规范](../testing.md)，格式化、lint、漏洞扫描及聚合目标见[Go 工具链](go-tools.md)。
