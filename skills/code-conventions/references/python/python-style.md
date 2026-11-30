# Python 风格与惯用法

## 格式与类型

- 遵循 PEP 8，缩进 4 空格。本规范采用 Black 默认行宽 88；Ruff 的 I 规则按标准库、第三方、本地模块排序，组间空行。检查入口见 [工具链](python-tools.md)。
- 给函数参数、返回值（含 `-> None`）加注解，尤其要保持公共 API 完整；`self` / `cls` 和类型显然的局部变量可由检查器推断。外部数据用 `object` 或具体类型接收，校验后再收窄；避免用 `Any` 绕过检查。
- 以项目最低 Python 版本为准。3.9+ 可写 `list[str]`、`dict[str, int]`，3.10+ 可写 `X | None`；兼容旧运行时及读取注解的框架时保留其支持形式。3.14+ 默认延迟求值；运行时需要检查注解时，使用当前版本支持的自省 API（如 `annotationlib.get_annotations`）。

## 数据与迭代

- DTO、值对象优先用 `@dataclass(frozen=True)`（适用时加 `slots=True`）或 `NamedTuple`；嵌套容器另选不可变类型。默认返回新对象或副本，避免意外改变调用者的入参。
- 可变默认参数会在调用间共享。未传参数可用 `None` 表示时在函数内创建容器；显式 `None` 有业务含义时用独立哨兵并用 `is` 比较。3.15+ 可用 `MISSING = sentinel("MISSING")`。
- 简单的映射、筛选用推导式；多分支逻辑用普通循环，大数据流用生成器。用 `enumerate`、`zip`、`itertools` 代替手动索引。普通容器判空用 `if not items`。

## 资源与异常

- 用 `with` 管理文件、连接、锁的生命周期，或用 `finally` 清理。适合 EAFP 的操作直接尝试，将 `try` 限于预期可能失败的语句。
- 抛出具体异常或领域异常。仅捕获能处理的类型；禁止裸 `except:` 吞掉错误或中断。需要保留原异常时用 `raise`，转换语义时用 `raise DomainError(...) from err`。

## 模块与异步

- 按领域组织模块，用 `__init__.py` 管理公开入口、下划线前缀标识内部实现。依赖通过构造函数传入，可用 `typing.Protocol` 描述消费方所需的方法。建连接、读配置等副作用放在启动入口。[设计模式](../patterns.md)
- I/O 密集的异步端点用 `async def` 配异步客户端（如 httpx、异步 SQLAlchemy）。同步 HTTP、数据库和文件操作会阻塞事件循环，适合在线程执行的阻塞 I/O 可用 `asyncio.to_thread` 或 `run_in_executor`。
- 3.11+ 中，一组子任务需共同结束且有任务失败时应取消其余任务，用 `asyncio.TaskGroup`；需独立完成的并发 I/O 可用 `gather`，其默认模式传播首个异常后其余任务仍可继续。清理后传播 `CancelledError`。
