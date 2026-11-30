# Dart 与 Flutter 测试

按[通用测试规范](../testing.md)验证可观察行为，用例名描述场景与期望，例如“用户不存在时返回 null”或“表单无效时提交按钮不可用”。

| 范围 | 工具与位置 | 验证目标 |
|---|---|---|
| 单元 | 纯 Dart 用 `package:test/test.dart`、`dart test`，放 `test/unit/` | 领域逻辑、repository 和状态管理 |
| Widget | `flutter_test` 的 `testWidgets`，放 `test/widget/` | 用 `pumpWidget` 挂载含必要 Provider、导航和主题的组件，驱动交互及帧，断言可见行为 |
| Golden | `flutter_test`，放 `test/golden/` | 比对设计关键 UI；仅在预期视觉变更后执行 `flutter test --update-goldens` 并检查差异 |
| 集成 | `integration_test`，放 `integration_test/` | 在真机或模拟器验证关键用户流程 |

- 按实际采用的状态库验证 loading → success、loading → error 及 retry 等迁移。BLoC/Cubit 用 `blocTest` 的 build、act、expect；Riverpod 每测创建独立 `ProviderContainer` 并 override 依赖，结束时销毁。手建容器注册 `addTearDown(container.dispose)`，支持时用自动清理的 `ProviderContainer.test()`。Widget 测试经 `ProviderScope` 注入替身。
- 复杂依赖优先实现接口的内存 fake，简单边界需 mock 时用 mocktail（免生成）或 mockito。定时器用 `fake_async` 的 `elapse` 控制，widget 测试用 `pump` 推进，避免真等。
- 业务逻辑（domain 及状态管理）覆盖率默认 ≥ 80%，低于阈值阻断 CI。Flutter 用 `flutter test --coverage` 生成 `coverage/lcov.info`，纯 Dart 用项目的覆盖工具。
