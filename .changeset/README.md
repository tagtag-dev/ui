# Changesets

本目录用于记录每个发版周期的用户可见变更，配合 Changesets 自动维护版本号与 CHANGELOG。

- 日常开发：`pnpm changeset`，选择受影响的 `@tagjs/*` 包与变更级别（patch / minor / major），提交生成的 markdown 文件。
- 发版前：`pnpm changeset version` 统一提升版本号并生成各包 `CHANGELOG.md`，四个库包通过 `fixed` 配置保持同版本。
- 发布：按 `docs/RELEASE-READINESS.md` 运行 `pnpm release`（或 CI `Release` 工作流）。

详细规范见 `docs/VERSIONING.md`。
