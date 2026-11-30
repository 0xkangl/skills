# Go 安全

遵循[通用安全基线](../security.md)。以下规则针对 Go 后端。

- **密钥**。启动时从环境读取必需密钥，缺失或为空则在入口报错退出；不要在库函数中调用 `log.Fatal`。密钥不写入源码、日志或错误文本。变量和双前缀见[配置](../configuration.md)。
- **数据库与命令**。通过 sqlc 生成方法或驱动占位符绑定数据，例如 PostgreSQL 的 `db.QueryRowContext(ctx, "SELECT id FROM users WHERE name = $1", name)`。禁止用 `fmt.Sprintf` 拼接用户值。调用外部程序用 `exec.CommandContext(ctx, program, args...)`，限制程序及允许的参数，避免拼 shell。
- **超时与取消**。DB、HTTP、RPC 透传调用方 context，作为首个参数；一般不存入 struct。结合已有 deadline 设置操作上限，创建超时 context 后 `defer cancel()`。标准 HTTP 客户端用 `req = req.WithContext(ctx)` 或 `http.NewRequestWithContext` 绑定 context，再 `client.Do(req)`；成功后关闭 `resp.Body`。服务端设置合适的 `ReadHeaderTimeout`、`ReadTimeout`、`WriteTimeout`、`IdleTimeout`，流式端点单独处理长连接需求。
- **边界校验**。按[请求校验](go-validation.md)检查请求。对用户提供的 URL 限定协议、主机及实际可达网络，重定向继续执行同一策略。文件访问须限制在授权目录；`filepath.Clean` 只做词法整理。存在不可信符号链接或并发目录修改时，在支持的平台使用 Go 1.24+ 的 `os.OpenRoot` / `os.OpenInRoot` 或等价的受限文件操作。[Go 文件访问边界](https://go.dev/blog/osroot)
- **扫描与响应**。CI 运行 `gosec ./...` 与 `govulncheck ./...`（等价配置可复用），阻断高危发现；提交 `go.sum` 校验模块内容，模块版本由 `go.mod` 和模块选择规则确定。对外仅返回公共消息和错误码，内部细节进入脱敏日志，禁止直接返回 `err.Error()`。[错误处理](go-error-handling.md)
