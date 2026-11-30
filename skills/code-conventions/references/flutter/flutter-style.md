# Dart 与 Flutter 编码风格

语言规则适用于 Dart，widget、BuildContext 和界面分层仅适用于 Flutter。共用[编码风格](../coding-style.md)与[设计模式](../patterns.md)。

## 命名、类型与状态

- 局部变量、参数、具名构造函数用 lowerCamelCase；类、枚举、typedef、extension 用 UpperCamelCase；文件及已有的库名用 lower_snake_case。库私有成员用 `_` 前缀，extension 名应说明所扩展的类型或能力。
- 不重新赋值的局部变量默认用 `final`，编译期常量用 `const`；为满足常量构造条件的不可变类型提供 `const` 构造函数。公共 API 默认返回不可修改的集合（如 `List.unmodifiable`）；已有契约明确允许调用方修改时保留该行为。不可变状态用 `copyWith` 更新，复杂状态可用 freezed 生成。
- 空值用 `?.`、`??`、守卫或模式匹配处理。只有 null 代表程序错误且应立即失败时才用 `!`；首次读取前无法保证赋值时避免 `late`，改用可空类型或构造注入。必传的具名参数加 `required`。
- Dart 3+ 用 `sealed` 类型表示封闭状态（如 Loading、Success、Failure），用无通配分支的穷尽 `switch`，新增状态时由分析器指出遗漏。使用新语法前核对包的语言版本；3.14 修正了模式的类型提升，子模式匹配不保证整个列表、映射或记录属性获得提升。[语言演进](https://dart.dev/resources/language/evolution)

## 错误与异步

- 可预期的业务失败可用 sealed Result 表达。捕获能恢复的异常时用 `on SomeException`；统一日志等边界捕获未知异常后用 `rethrow` 保留堆栈。避免无类型捕获后吞错，也不把 `Error` 子类当成可恢复异常。
- Future 要 `await`、返回给调用者，或在明确负责后台错误处理时用 `unawaited()` 标示。选 `Future.wait` 等全部、`Future.any` 等首个完成；后者不会取消其他操作。省去无作用的 `async`，需将同步抛错转为 Future 失败时保留其语义。
- 跨越异步间隙后，先确认将使用的对象仍挂载：Flutter 3.7+ 的局部 BuildContext 查 `context.mounted`，使用当前 State 的 context 时可查该 State 的 `mounted`。

## 代码组织

- `dart format` 决定换行与尾逗号（默认行宽 80）；现行格式化器会添加或移除尾逗号。项目若要用尾逗号强制换行，语言版本 ≥ 3.8 时可配置 `trailing_commas: preserve`。[工具链](flutter-tools.md)
- 导入按 `dart:`、第三方 `package:`、本包分组，移除未使用项。本规范跨特性或跨层优先本包的 `package:` 路径，同包内部可遵循既有相对导入风格；不要用相对路径跨入或跨出 `lib/`。
- 注解写在源文件，生成的 `.g.dart` / `.freezed.dart` 按项目约定统一纳管或忽略，禁止手改。
- 采用三层结构时，`domain/` 保持纯 Dart，独立于 Flutter 与 data；`data/` 实现领域接口并在边界映射 DTO；`presentation/` 的 widget 与状态管理经 use case 操作领域。已有较简单的 MVVM 项目可由 ViewModel 调 repository，跨功能复用或复杂领域逻辑才增设 use case。[Flutter 架构指南](https://docs.flutter.dev/app-architecture/guide)
- widget 用小组件和 `child` 组合，避免为复用行为深继承。状态管理统一采用 BLoC/Cubit、Riverpod 或 ChangeNotifier ViewModel 等一种主要方案，依赖经构造注入，必要时用 get_it / Riverpod provider 装配。
