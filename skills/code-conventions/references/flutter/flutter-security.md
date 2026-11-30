# Dart 与 Flutter 安全

纯 Dart、Flutter Web 与移动端共用[安全基线](../security.md)。以下平台控制按实际发布目标采用。

- **配置与存储**。源码和客户端产物不放服务端密钥，需密钥的远端调用经后端代理。`--dart-define` / `--dart-define-from-file` 仅传公开配置，如 `String.fromEnvironment('API_BASE_URL')`。移动端 token、凭据及需留存的敏感个人数据用平台安全存储（如 flutter_secure_storage，iOS Keychain，Android 按插件版本核对 Keystore / 加密存储方案）；不得写入 SharedPreferences、明文文件或日志。登出清理凭据、缓存的用户数据与 Cookie。
- **网络**。生产连接须 HTTPS；Android 按实际网络栈验证 network security config 的明文限制，iOS 启用 ATS。HTTP 客户端显式设连接、读取超时（如 Dio 的 `connectTimeout` / `receiveTimeout`）。默认使用平台证书验证；有明确高安全要求才评估 pinning，并具备备用密钥、轮换及恢复方案。[Android TLS 指南](https://developer.android.com/privacy-and-security/security-ssl)
- **输入**。发送或持久化前按契约校验用户输入，服务端独立验证。本地 sqflite / drift 查询绑定参数（如 `where: 'email = ?', whereArgs: [email]`）。深链导航前解析 URI，逐项允许 scheme、host 与 path。
- **平台控制**。敏感操作按需用 local_auth 做设备端认证，Android 敏感页面可设 `FLAG_SECURE`。仅声明必需权限；Android 核对 intent filter 和外部入口，无须对外的组件设 `android:exported="false"`；iOS 仅在 Info.plist 声明实际用途。
- **WebView**。采用 webview_flutter v4+ 时，非必要禁用 JS（`JavaScriptMode.disabled`），首次加载与后续导航均验证 URL；用 `NavigationDelegate.onNavigationRequest` 阻止非受信导航。只有必须与受信内容通信时才暴露最小 Dart 回调并隔离不可信内容。
- **发布**。用模块对应的 `dart analyze` / `flutter analyze` 检查到零告警。支持混淆的 Flutter 原生 release 构建启用混淆；APK 示例为 `flutter build apk --obfuscate --split-debug-info=./debug-info/`，其他平台选对应目标。符号文件排除版本控制并按发布版本安全留存用于符号化。混淆无法保护嵌入的密钥；Flutter Web 与纯 Dart 使用各自工具链。[Flutter 混淆说明](https://docs.flutter.dev/deployment/obfuscate)
