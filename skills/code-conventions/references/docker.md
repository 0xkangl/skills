# Docker Convention

适用于容器化模块。按运行时与编排环境选择示例。

## 1. Design Principles

- **Multi-stage**: 构建依赖与运行时分离，最终镜像只含运行所需的产物。
- **Cache-friendly**: 指令顺序按「变更频率从低到高」排列，最大化层缓存命中。
- **Least privilege**: 容器以非 root 用户运行，不暴露多余端口、不留构建工具。
- **Reproducible**: 基础镜像与依赖版本固定（pin），避免 `latest` 漂移。
- **Self-documenting**: 关键决策（阶段职责、为何固定版本、非 root 配置）用注释说明意图，而非复述命令。

## 2. Multi-Stage Build

所有需要编译/打包的服务 MUST 使用多阶段构建：`builder` 阶段产出二进制或静态资源，最终阶段只 `COPY --from=builder` 拷贝产物。

- 阶段用 `AS <name>` 命名，最终阶段放在最后。
- 最终镜像基底优先 `distroless` / `alpine` / `-slim`，选择满足程序 ABI 和运行依赖的最小基底，检查其中实际包含的 shell、包管理器和工具。
- 通过 `--from=builder` 只拷贝运行时必需的文件，不整目录 `COPY` 构建产物。

```dockerfile
# ---- 构建阶段：通过 --build-arg GO_BUILD_IMAGE 传入符合 go.mod 的已固定 Go 镜像 ----
ARG GO_BUILD_IMAGE
FROM ${GO_BUILD_IMAGE} AS builder
WORKDIR /src

# 先拷依赖清单并下载，与源码分层 —— 源码变更不会让依赖层失效
COPY go.mod go.sum ./
RUN go mod download

# 再拷源码编译；静态链接以便在 distroless 基底运行
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/app ./cmd/server

# ---- 运行阶段：distroless，仅含二进制与非 root 用户 ----
FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=builder /out/app /app/app

# distroless:nonroot 已内置 uid 65532 的非 root 用户
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/app/app"]
```

## 3. Layer Caching

按变更频率从低到高排列指令，让高频变更（源码）不破坏低频层（依赖）的缓存。

- **依赖先行**：先 `COPY` 依赖清单（`go.mod`/`package.json`/`requirements.txt`）并安装，再 `COPY` 源码。
- **包管理用缓存挂载**：支持 BuildKit 时用 `RUN --mount=type=cache` 复用下载缓存，避免每次重拉。
- **合并易变层**：`apt-get update && apt-get install` 同一 `RUN`，并清理 `apt` 列表，避免脏缓存与额外层。
- **`.dockerignore` 必备**：排除 `.git`、`node_modules`、构建产物、密钥与本地配置，缩小构建上下文、保护缓存与镜像。

```dockerfile
# 依赖清单单独成层；仅当清单变化才重装，源码改动复用此层
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev
```

## 4. Non-Root User

容器 MUST 以非 root 用户运行（CIS Docker Benchmark 5.x）。

- 基底自带非 root 用户（如 distroless `nonroot`、`node`）时直接 `USER` 切换。
- 否则按基底工具创建专用用户和组并切换。下例适用于 Alpine：

```dockerfile
# 创建无登录、无 home 的专用运行账户
RUN addgroup -S app && adduser -S -G app -H -s /sbin/nologin app
# 仅对运行期需要写入的路径授权
RUN mkdir -p /app/data && chown app:app /app/data
COPY --from=builder /out/app /app/app
USER app
```

- 监听端口 MUST 用非特权端口（>1024），对外 80/443 由网关或端口映射承接，不为低端口增加运行时 capability。
- 需要写入时仅对具体数据目录授权，不放宽整镜像权限。
- 不在最终镜像保留 `sudo`、setuid 二进制或构建期密钥。

## 5. Comments

注释说明「为什么这样做」，不复述命令本身。

- 每个 stage 顶部一行注释，点明该阶段职责（构建 / 运行 / 测试）。
- 解释非显而易见的决策：版本固定原因、`CGO_ENABLED=0` 等编译开关、缓存挂载、非 root/`--chown` 配置。
- 不写 `# install deps` 这类与 `RUN npm ci` 等价的废话注释。

## 6. Healthcheck & Runtime Hardening

容器应可被编排层探活，并以最小运行时权限运行。

- 提供 `HEALTHCHECK`（或由编排层 liveness/readiness 接管），探活打到轻量健康端点。以下 shell 形式要求镜像内有 shell 和 wget；distroless 使用编排层 HTTP 探针或已有的可执行探针。

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1
```

- compose / 编排层加运行时加固：禁提权、只读根文件系统、丢弃多余 capability。

```yaml
services:
  app:
    security_opt: ["no-new-privileges:true"]
    read_only: true
    tmpfs: ["/tmp"]
    cap_drop: ["ALL"]
```

## 7. Image Scanning & Build Secrets

- **镜像扫描**：CI 中对构建出的镜像跑漏洞扫描（`trivy image` / `grype`），高危设为阻断项；按需产出 SBOM（`syft`）。
- **关键镜像 digest pin**：基础镜像除 tag 外用 `@sha256:...` 固定，防 tag 漂移与供应链替换。
- **构建期密钥不入层**：需要私有凭据（私服 token、SSH key）时用 BuildKit `--mount=type=secret`，**绝不** `ARG` / `ENV` / `COPY` 进镜像层（凭据可能留在构建历史、缓存或镜像层）。

```dockerfile
# 凭据仅在该 RUN 内可见，不写入任何镜像层
RUN --mount=type=secret,id=npm_token \
    NPM_TOKEN=$(cat /run/secrets/npm_token) npm ci --omit=dev
```
