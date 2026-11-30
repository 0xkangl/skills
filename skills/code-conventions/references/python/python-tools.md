# Python 工具链

本地与 CI 使用同一锁文件和命令。按项目的最低 Python 版本设置工具目标版本；以下 3.12 仅示范配置格式。

| 职责 | 工具与约定 |
|---|---|
| 格式、lint、导入 | Black 为唯一格式化器；Ruff 负责 lint 和 I 规则排序，可替代 flake8 / isort / pyupgrade。 |
| 类型 | mypy 或 pyright 二选一并启用 strict，CI 阻断错误。新项目可优先 pyright。 |
| 依赖、打包 | 优先 uv 或沿用 Poetry。声明并区分运行与开发依赖（如 `uv add --dev`、`poetry add --group dev`），固定关键版本并提交 `uv.lock` 或 `poetry.lock`，避免只在个人环境中 `pip install`。 |
| 测试、安全 | 使用 [pytest](python-testing.md)、[Bandit 和 pip-audit](python-security.md)。 |
| 提交钩子 | 安装并运行 pre-commit；在 `.pre-commit-config.yaml` 固定与 CI 一致的 rev，依次执行 Ruff lint 修复、Black、所选类型检查器。按固定版本确认 hook ID（当前 Ruff 使用 `ruff-check`）。 |

## pyproject.toml

工具支持的配置集中于 `pyproject.toml`。以下为 mypy 示例；选择 pyright 时改用其 strict 配置并同步 hook 和 lint 命令。

```toml
[tool.black]
line-length = 88
target-version = ["py312"]

[tool.ruff]
line-length = 88
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "SIM"]

[tool.mypy]
python_version = "3.12"
strict = true
warn_unused_ignores = true

[tool.pytest.ini_options]
addopts = '-q --strict-markers -m "not integration and not e2e"'
markers = [
    "unit: 不依赖外部服务",
    "integration: 集成测试",
    "e2e: 端到端测试",
]
```

## Makefile 或等价任务

在锁定的开发环境中执行；`src` 替换为项目源码路径。保留显式集成测试入口，默认测试、覆盖率与 `check` 均离线。[pytest 标记与隔离](python-testing.md)

| 入口 | 行为 |
|---|---|
| `fmt` | `ruff check --fix . && black .` |
| `lint` | `ruff check . && black --check . && mypy .`（或 pyright） |
| `test` | `pytest --cov=src --cov-report=term-missing`；在 CI 按统计范围配置覆盖率门槛。 |
| `test-integration` | `pytest -m "integration and not e2e"` |
| `audit` | 在目标环境中运行 `pip-audit && bandit -r src/`。 |
| `check` | 本地依次执行 fmt、lint、test；CI 用只读 lint 验证已提交的格式。 |
