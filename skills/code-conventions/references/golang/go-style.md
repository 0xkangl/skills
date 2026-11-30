# Go 风格与惯用法

按项目有效的 Go 语言版本选择语法，通常由 `go.mod` 的 `go` 指令确定。语义以[语言规范](https://go.dev/ref/spec)为准；[Effective Go](https://go.dev/doc/effective_go)供风格参考，其内容早于模块和泛型。

## 格式与命名

- 提交前用 gofmt / goimports 格式化。缩进用 tab，Go 无固定行宽，按可读性换行。控制结构无需条件括号，左花括号跟随条件或关键字同行，避免自动分号改变语法。[工具配置](go-tools.md)
- 默认用 `//`，包注释或大块注释可用 `/* */`。导出类型、函数、方法和包级变量写紧邻声明的文档注释，revive 按配置检查。
- 标识符使用 MixedCaps / mixedCaps。包级声明、字段和方法的名字以 Unicode 大写字母开头才导出；SQL/JSON 名独立于 Go 命名。用简短清晰的名和文档说明职责。
- 包名默认小写单词、与目录名对应，同一业务能力的文件同包。禁止点导入，除非测试中确有必要。避免重复包名，如 `user.Service`；构造器用 `New` 或 `New<Type>`。属性 getter 用 `Owner()`，setter 用 `SetOwner()`。
- Handler 用动作和资源（`GetUser`），service 用业务动词（`Authenticate`），存储用数据操作（`FindByID`），请求 DTO 用私有 `createUserRequest`，领域类型用单数名，哨兵用 `Err` 前缀。
- 单方法接口适用时用动词加 `-er`；实现标准接口时沿用其方法名称与签名，如 `String() string`。

## 控制流与函数

- 调用后立即检查错误；提前返回、break 或 continue 后省掉多余 else。用 `if err := f(); err != nil` 限制作用域，同一作用域的 `:=` 至少引入一个新变量。只有失败确实无关且理由明确时才忽略错误。
- 循环用 `for`；切片、map、字符串和通道可用 range，忽略索引用 `for _, v := range xs`。switch 默认不穿透，长条件链可用无标签 switch，一组值用逗号并列。
- 可失败操作返回最后一项 `error`，成功返回 nil；避免以 -1 等特殊值编码错误。命名返回值仅用于说明语义或让短函数更清楚，勿仅为省去局部变量。
- 成功取得资源后紧接 `defer` 释放（Close、Unlock、Rollback）。参数在注册时求值，调用按后进先出执行。循环会把 defer 积累到函数退出；逐次释放时缩小函数作用域或显式收尾。
- 修改接收者、大对象和含锁等不可复制状态的类型用指针接收者。小型只读且可复制的值可用值接收者，同一类型保持一致。`T` 的方法集含值接收者方法，`*T` 还含指针接收者方法；按接口实际所需方法判断实现关系。
- Go 1.27+ 的具体方法可声明自己的类型参数；接口方法不能声明自己的类型参数，泛型方法也不能实现接口方法。需要多版本兼容时可用 Go 1.18+ 的泛型函数。[Go 1.27](https://go.dev/doc/go1.27)

## 数据与组合

| 场景 | 规则 |
|---|---|
| 初始化 | 尽量使零值可用，如 `bytes.Buffer`、`sync.Mutex`。已知字段或元素用复合字面量，结构体指针常用 `&T{}`；`new(T)` 返回指向零值的指针。Go 1.26+ 的 `new(expr)` 还可从表达式初始化指针。初始化 slice、map、chan 用 `make`。 |
| slice | API 优先 slice，大小为契约时用数组。索引需有边界保障或直接 range。保存 `append` 的返回值；已知容量时用 `make([]T, 0, n)`。 |
| map | 用 `v, ok := m[k]` 区分缺键和零值；先初始化再写入。`delete` 可删除不存在的键。 |
| 嵌入 | 用小类型组合能力，避免深层嵌入。外层直接声明的成员优先，同深度冲突显式限定路径。 |

## 错误、接口与边界

- 错误文本通常小写开头且无句末标点（专有名词除外）。包装时说明操作，如 `fmt.Errorf("open config: %w", err)`；仅在调用方应可检查 cause 时用 `%w`。通过 `errors.Is` 匹配哨兵、`errors.As` 提取实现 `Error() string` 的类型，禁止按错误文本分支。Go 1.26+ 可用 `errors.AsType[T](err)` 同时得到匹配的错误值和布尔结果。
- 业务哨兵及 HTTP 出口遵循[错误处理](go-error-handling.md)。预期失败返回 error，不用 panic 控制正常流程。不可恢复的初始化不变量可 panic；服务边界用 recovery，中间件和顶层 goroutine 按需要处理。`recover` 须在同一 goroutine 中由 deferred 函数直接调用；包内用于中止操作的 panic 不越过公开 API。
- 消费方按真实替换需求定义小接口（通常 1–3 个方法），可不导出；handler 可直接依赖具体 service。构造器通常返回具体类型，仅需公开抽象时可返回接口，如 `hash.Hash`。需显式验证且没有其他静态转换时用 `var _ http.Handler = (*Handler)(nil)`。
- 动态值可能不匹配时用 `v, ok := x.(T)`；多个候选类型用 type switch。

## 并发、初始化与日志

- goroutine 需明确退出路径；服务、存储和长期请求处理透传 context，响应取消。共享可变状态用通道、Mutex/RWMutex 或原子操作同步。HTTP handler 必须可并发调用，突发负载用有界通道或 worker pool 限制并发。
- Go 1.22+ 语言语义下，循环头用 `:=` 声明的变量逐次独立；用 `=` 赋给已有变量仍复用。旧语言版本或复用变量逃逸到闭包时，通过函数参数或循环内副本固定本次值。CI 运行 `go test -race ./...`；工作 goroutine 不调用 `t.Fatal`。[测试规范](go-testing.md)
- 复杂初始化放显式构造器；仅为已记录的注册协议依赖包初始化副作用（如 SQL 驱动），给 `import _` 注明原因。`cmd/server/main.go` 负责配置、数据库、服务器、退出信号及装配。[包边界](go-project.md)
- 空白标识符可忽略不需的 range / map 值或经说明可安全忽略的返回值，也可作接口断言。移除未使用的生产变量、导入，禁止用 `_ = x` 压制错误。
- 运行日志用[结构化日志](../observability.md)。用 `fmt.Errorf` 创建错误，面向用户的消息由响应层选择。自定义调试展示实现 `String() string`；先转为基础类型或格式化字段，避免再次调用自己的 String。
