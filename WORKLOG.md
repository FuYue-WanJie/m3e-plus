# m3e × androidx WORKLOG

## 当前状态

- 分支：`astra/progress-loading-fixes`。
- 项目已于 2026-12-09 停止维护和开发；本次仅按用户要求提交并推送既有 Progress/Loading 改动。
- 当前结果：既有 Progress/Loading 改动已完成构建、类型检查和 27 项相关测试，随本日志提交保存。
- 下一步：本次提交推送完成后保留归档，不推进历史开发待办。
- 卡住 / 待用户决定：无。

## 约定

- 未经用户明确要求，不推送、不合入 main、不改写已推送历史。
- 构建：`npm run build`。
- 类型检查：`node node_modules/.bin/tsc --noEmit -p packages/web/tsconfig.json`。
- 相关测试：`packages/web` 下的 `loading-indicator.spec.ts`、`progress-indicator.spec.ts`；本容器使用本地临时配置指定 `/usr/bin/chromium`。
- 私钥与其他凭据仅保存在仓库之外的本地配置目录，不进入提交。
- 既有详细调研日志仍保留在本地被忽略的 `notes/` 目录；此根日志记录随代码提交的状态和结果。

## 记录

### 2026-12-09 Progress/Loading 既有改动收尾

- 做了什么：保留形状 morph 与波形算法，调整 LoadingIndicator 连接、断开和 pull 状态同步；修复线性/环形不确定进度下修改 value 时的 ARIA 状态；缓存线性宽度并调整环形几何测量；更新相关行为测试；忽略本地笔记及截图。
- 提交：本条随实现提交；仅推送 `astra/progress-loading-fixes`。
- 验证：首次构建因迁移后缺少依赖而失败；执行 `npm ci --ignore-scripts --no-audit --no-fund` 恢复 250 个锁定依赖，退出码 0。随后 `npm run build`（web/react/icons 全仓构建）及 `node node_modules/.bin/tsc --noEmit -p packages/web/tsconfig.json` 均退出码 0；`node node_modules/.bin/playwright test --config notes/playwright.commit-check.config.ts loading-indicator.spec.ts progress-indicator.spec.ts` → `27 passed (12.7s)`，退出码 0，系统 Chromium。
- 待办 / 风险：此前全量套件存在已知 ButtonGroup、Ripple、Slider 失败，本次仅重新验证构建、类型和本次涉及的组件；项目保持停止维护状态。
