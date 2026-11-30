# Python 测试

遵循[通用测试规范](../testing.md)，使用 pytest。文件命名为 `test_*.py`，函数名说明条件和预期行为，如 `test_returns_none_when_user_missing`。按 Arrange–Act–Assert 组织，每例验证一个行为。

## 数据、依赖与隔离

- 多组输入用 `@pytest.mark.parametrize("value, expected", cases)` 共用测试体。依赖和测试数据用 `@pytest.fixture`；共享定义放 `conftest.py`，默认 function scope，module/session 仅共享适合复用的资源。
- 资源通过 `yield` 后的清理、上下文管理器或 finalizer 释放。成功获取资源后即安排清理，以便后续初始化出错时也能释放。集成测试使用独立测试库或容器，各例回滚或清除自己写入的数据。
- 优先真实对象或内存 fake，只替换网络、第三方 SDK、时间等外部边界。用 `unittest.mock` / pytest-mock 的 `mocker` patch **使用处**；异步用 `AsyncMock`。时钟可注入或用 freezegun。控制随机源，避免依赖运行顺序、共享可变状态或待测对象的私有方法。

## 选择与覆盖率

在 `pyproject.toml` 注册 `unit`、`integration`、`e2e`；外部服务测试必须标为后两者之一。`--strict-markers` 检查名字，`-m` 选择测试。默认过滤条件和命令入口见[工具链](python-tools.md)。命令行的 `-m` 覆盖配置中的表达式，其他默认参数继续生效。[pytest 参数顺序](https://docs.pytest.org/en/stable/example/simple.html#how-to-change-command-line-options-defaults)

| 命令 | 范围 |
|---|---|
| `pytest` | 默认单测，含未标记的单测 |
| `pytest -m unit` | 仅显式标为 unit |
| `pytest -m "integration and not e2e"` | 集成测试 |
| `pytest -m e2e` | 端到端测试 |
| `pytest --cov=src --cov-report=term-missing` | 默认测试范围的覆盖率（pytest-cov） |

将连接服务或启动容器放入所选 integration / e2e 用例的专用 fixture。模块导入、收集、默认 autouse fixture 及默认覆盖率运行均须离线。覆盖业务分支与异常路径；业务逻辑目标 ≥80%，纯工具函数目标更高。CI 对项目规定的统计范围和阈值设失败门槛。
