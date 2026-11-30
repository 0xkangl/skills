# Python 安全

在[安全基线](../security.md)上应用以下 Python / FastAPI 约束。

- **密钥**。启动时从环境读取必需配置（如 `os.environ["OPENAI_API_KEY"]`），校验缺失及空值并尽早报错。开发环境可用被 Git 忽略的 `.env` 配 python-dotenv，禁止硬编码。命名与前缀见[配置规范](../configuration.md)。
- **SQL 与命令**。值通过 ORM 或 DB-API 驱动绑定。sqlite3 可写 `cursor.execute("SELECT id FROM users WHERE email = ?", (email,))`；按驱动选择占位符，不能用 f-string 或 `%` 格式化输入。外部程序用 `subprocess.run([...], shell=False)` 并约束允许的参数，避免 `os.system` 或 shell 拼接。
- **反序列化与请求目标**。禁止加载不可信 pickle 或使用不安全的 YAML loader，YAML 采用 `yaml.safe_load`。用户可控 URL 限制协议、主机及可达网络，每次重定向都遵守同一出站策略。
- **输入与输出**。用 Pydantic 模型及 `Field` 约束校验输入，例如 `EmailStr`、长度上下限。FastAPI 用专用 `response_model` 限制响应字段。普通业务响应排除认证态与凭据；认证或刷新端点仅按契约返回必要 token。所有响应禁止输出密码哈希、签名密钥等服务端认证材料。
- **Web 边界**。按环境列出允许的 CORS origins；携带凭据时明确列出允许的来源、方法和头。JWT 校验有效期、issuer、audience，限定算法白名单。认证与写密集端点限流。日志脱敏 Cookie、Authorization、token 和其他凭据。[日志规范](../observability.md)
- **审计**。锁文件入库，定期在目标依赖环境中运行 `pip-audit`，对源码运行 `bandit -r src/`；CI 阻断高危发现。[工具链](python-tools.md)
