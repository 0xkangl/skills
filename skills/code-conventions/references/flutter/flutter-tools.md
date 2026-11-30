# Dart 与 Flutter 工具链

在项目已有任务入口提供 `fmt`、`lint`、`test`、`check`；采用代码生成时加 `gen`。CI 的 `check` 依次验证格式、分析结果和测试。

| 任务 | 纯 Dart | Flutter 应用或插件 |
|---|---|---|
| 取依赖 / 查过时包 | `dart pub get` / `dart pub outdated` | `flutter pub get` / `flutter pub outdated` |
| 格式化 / CI 只检查 | `dart format .` / `dart format --output=none --set-exit-if-changed .` | 同左 |
| 分析 / 测试 | `dart analyze` / `dart test` | `flutter analyze` / `flutter test --coverage` |
| 自动修复 | `dart fix --dry-run` 查看适用修复，`dart fix --apply` 应用 | 同左 |

- 在 `analysis_options.yaml` 用适用的严格规则，CI 阻断分析告警。纯 Dart 沿用 Dart 规则集，Flutter 可用 `package:flutter_lints/flutter.yaml` 或更严格的 very_good_analysis。按项目启用 `strict-casts`、`strict-raw-types`、`avoid_print`、`prefer_const_constructors`；格式交给 SDK。仅在所用生成器版本确有误报时局部抑制 `invalid_annotation_target`。
- 使用 freezed、json_serializable、Riverpod 或 go_router_builder 的注解生成时，修改源定义后执行 `dart run build_runner build`。旧版需 `--delete-conflicting-outputs` 时先核实冲突目标均为可再生文件。按[代码组织约定](flutter-style.md)处理生成结果。
- 在 `pubspec.yaml` 声明支持的 SDK / 关键依赖版本范围，区分运行依赖和 `dev_dependencies`。可部署应用提交 `pubspec.lock` 以重现版本；发布供其他项目依赖的库通常不提交自身锁文件，应验证支持的依赖范围。[Pub 锁文件约定](https://dart.dev/tools/pub/private-files)
- 纯 Dart 的覆盖率复用项目已采用的收集方式；Flutter 的分类与覆盖门槛见[测试规范](flutter-testing.md)。
