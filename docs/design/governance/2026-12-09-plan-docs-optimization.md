# 规划文档精简与归档载体优化（2026-12-09）

- 授权：用户 2026-12-09 提出五项要求：backlog 只留最终结果（历史归档 / 链接）、recurring 同一执行只记一次、roadmap 阶段排序修正、todo-archive 只保留索引、todo 未完成项迁到 Backlog 引用。
- 性质：载体优化，不改变阶段范围与候选结论。

## 1. 变更

| 载体 | 变更 | 结果 |
| :--- | :--- | :--- |
| `docs/plan/backlog.md` | 删除历史决策链与逐轮取证；新建[Backlog 历史归档](./2026-12-09-backlog-history-archive.md)承接并回链；已登记 / 已交付行移出；补 SEC 豁免与 `caomei-todo` 两行；§3 恢复来源与再评估触发 | 只保留在册候选与最终结论 |
| `docs/plan/recurring.md` | §2「上次执行」只留第 64 轮 + 指 §3；§2.1 逐轮复测合并为最近一次；触发义务段不再逐轮枚举；§3 按轮次排序 | 执行记录只保留 §3 一处 |
| `docs/plan/roadmap.md` | 阶段表按 Phase 编号升序（含 60、40/39、47~49 错位修正）；§5 改为全量深度归档并补 55~59 | 排序与载体一致 |
| `docs/plan/todo-archive.md` | Phase 55 ~ 59 五块机械迁入 `archive/todo-archive-phases-55~59.md`；主文件只保留索引与归档格式 | 93 行（`docs:check:line-count`；`wc -l` 92，仅索引） |
| `docs/plan/todo.md` | 删除未完成项清单，改为「未完成项指针」段，统一指向 Backlog §1.5 / §1.6 / §1.8 / §1.11 | 未完成项单一载体 |
| `docs/standards/planning.md` | §7 归档载体形态改为「主文件只保留索引，完整块入 archive/」；§7 压缩次序第 ⑤ 步同步 | 规范与载体一致 |
| `docs/plan/archive/index.md` | 新增 55~59 五行与第二次机械迁出日志 | 分片索引一致 |
| 16 份历史治理记录 | 指向 `todo-archive.md` 的编号链接改指对应深度分片（07-12 / 13-17 / 22） | 机检指针恢复 |

## 2. 验证

- `pnpm governance:check` exit 0：`archive-index` 44 分片 / `archive-sections` 21 块 / `governance-records` 539 条 / `docs:check` 全链 / `stage-counts` 12 条。
- 五块迁移按链接深度归一后与 HEAD 逐字比较 **0 内容差异**（仅 `../` → `../../`、`./` → `../` 与文件头注记）。
- `docs:check:line-count`：`todo-archive.md` 93 行（`wc -l` 92）；`docs-integrity` 对行数下降给出 warning，原因即「只留索引」的政策变更，非内容截断（H1/H2 骨架保留）。
- 历史指针：机检 909 条规划指针无失效；人工复核 16 个文件、28 处链接均指对分片。

## 3. 回扫口径（三段式）

- **机检面**：`check:governance-records` / `check:planning-numbers` / `check:stage-counts` / `check:stage-progress` / `check:archive-index` / `check:archive-sections` / `check:archive-rg-counts` / `check:governance-counts` / `check:distill-archive` / `docs:check` / `governance:check` 全绿。
- **人工面**：`backlog.md`（精简与 §3 触发回填）/ `recurring.md`（去重与排序）/ `roadmap.md`（排序与 §5）/ `todo-archive.md`（索引化）/ `todo.md`（指针化）/ `archive/index.md`（五行 + 日志）/ 16 份历史治理记录的编号链接（28 处）。
- **未处理面**：带 Phase / M 编号的「待办归档」散文指针已全量改指深度分片（97 份记录 / 125 处链接）。复算命令（单行）：`rg -U "\]\([^)]*todo-archive\.md\)[^|\n]{0,10}Phase [0-9]+" docs/design/governance`；实测残留 4 条，均为引用旧形态的说明性示例——`2026-10-13-phase23-m4-1-todo-archive-compression.md:79`（2 处）、`:92`（1 处）、`2026-10-16-phase25-m1-1-todo-archive-deep-migration.md:106`（1 处），示例保留以说明被定义的形态。历史记录中的时点陈述（如「主窗口 362 行 / 近线窗口」）属出证时点快照，按既有边界不回改。

## 4. 未覆盖边界

- 不改阶段范围、候选结论与发布窗口；`1.7.0` 仍为 2026-12-12。
- `todo-archive.md` 行数下降属预期，`docs-integrity` 的缩减 warning 已在本记录说明。
