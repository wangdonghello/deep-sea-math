# 2–4 年级题库补充实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 按批准的数量为二至四年级数学/语文题库追加新题，所有题目通过项目结构校验并逐条核验答案。

**架构：** 只增补按年级隔离的 JSON 内容与对应内容测试，不改运行时组题和判分。数学题保留现有 schema 和标准标签；语文题保留题型、技能、选项、答案、解释与提示字段，新增选择题答案必须能映射到唯一选项。

**技术栈：** TypeScript、Vitest、现有 JSON 题库、`assertValidQuestionBank`、`validateChineseContent`。

---

## 文件与职责

- 修改 `tests/data/content/grade2Bank.test.ts`：二年级数学总数 241、年级/索引正确，新加 25 道通过完整 schema，保持乘除范围。
- 修改 `tests/data/content/grade3Bank.test.ts`：三年级数学总数 346、索引与选择题检查正确，新加题答案选项有效。
- 修改 `tests/data/content/grade4-6Banks.test.ts`：四年级旧 216 道的平衡矩阵仍正确；新 20 题另验均为四年级、难度 1、格式有效且答案与正确选项一致。
- 修改 `tests/data/content/gradeQuestionBank.test.ts`：锁定二/三/四年级新的严格题量配额。
- 修改 `tests/data/content/questionBank.test.ts`：将三年级总量、分布索引、规律题量与新增乘除题量级断言更新为扩容后的契约。
- 修改 `tests/data/content/curriculumMix.test.ts`：校验新的总量，同时只对原始二年级题集断言既有主题约定。
- 修改 `tests/data/content/arithmeticAudit.test.ts`：逐题核对新增二年级乘除题的运算结果与单位。
- 修改 `tests/domain/chinese/schema.test.ts`：二年级 65 题、三年级 100 题（写入 `grade3-challenge.json`，该文件是当前三年级挑战题实际校验入口）、四年级 62 题；新选项题的答案文本必须等于 `optionId` 指向的选项。
- 修改 `src/data/content/schema.ts`：将严格每年级配额从基线调整为二年级 241、三年级 346、四年级 236，保留其余年级原数量和分层下限。
- 修改 `README.md`：同步展示变更后的数学各年级数量和本次补充的语文题量。
- 修改 `src/data/content/questionBank.grade2.json`：追加 25 道二年级数学题，ID `g2-217` 至 `g2-241`。
- 修改 `src/data/content/questionBank.grade3.json`：追加 100 道三年级数学题，ID `q247` 至 `q346`。
- 修改 `src/data/content/questionBank.grade4.json`：追加 20 道简单四年级数学题，ID `g4-217` 至 `g4-236`，全部基础难度。
- 修改 `src/data/content/chinese/grade2.json`：追加 25 道二年级语文题，使用 `cn2-extra-001` 至 `cn2-extra-025`。
- 修改 `src/data/content/chinese/grade3-challenge.json`：追加 50 道三年级语文挑战题，使用 `cn3x-extra-001` 至 `cn3x-extra-050`。
- 修改 `src/data/content/chinese/grade4.json`：追加 10 道四年级语文题，使用 `cn4-extra-001` 至 `cn4-extra-010`。

## 任务 1：用精确计数与映射断言锁定新增范围

- [ ] 在五个测试文件中先把年级总数更新为预期的 241、346、236、65、100、62，并为新增数据添加如下断言：数学新增 ID 数量分别为 25/100/20；四年级新增题全部 `difficulty === 1`；所有数学选择题 `optionId` 指向选项且选项 label 等于 `answer.value + unit`；中文新增 ID 数量精确、没有重复 ID、所有选项题的 `answer.value` 等于 `optionId` 指向的 label；严格校验配额为 241/346/236。
- [ ] 运行 `npm run test -- tests/data/content/grade2Bank.test.ts tests/data/content/grade3Bank.test.ts tests/data/content/grade4-6Banks.test.ts tests/domain/chinese/schema.test.ts`。预期：失败且失败点是新增题数量/年级总数仍未达到已批准的数量，不是配置或导入错误。

## 任务 2：追加数学题数据

- [ ] 向三个数学 JSON 的 `questions` 数组末尾追加准确数量的题目；保留题库既有字段、来源标准和主题语气。每题包含年级匹配的 `standard:<grade>.<domain>.*` 标签和对应来源 URL，干扰项互不相同且不等于正确答案。
- [ ] 二年级题使用年级内已覆盖的加减、表内乘除、简单规律与一步情境；答案均为非负整数，乘除结果不超过 81。
- [ ] 三年级题覆盖适龄的三位数加减、乘除、长度/时间等一步应用题；表达式和单位与题意一致。
- [ ] 四年级新增题仅用基础难度，限整数四则、简单分数/小数概念或一步计算，不引入高难多步题。
- [ ] 逐题按题干重算答案，检查单位、选项 ID、选项文本与答案数值；复查新增题 ID 和题干无重复。
- [ ] 重跑任务 1 的四个测试文件。预期：相关测试全部通过，数学新增量精确。

## 任务 3：追加语文题数据并核验内容

- [ ] 向三个中文 JSON 的 `questions` 数组末尾追加准确数量的题目，字段齐全（`subject`、`grade`、`difficulty`、`kind`、`skill`、`prompt`、`answer`、`explanation`、至少两个 `hints`、`tags`）。新增题使用选择题时提供 2–4 个不同选项，且答案唯一。
- [ ] 题型覆盖拼音、字词、句子/阅读等既有题型；所有新增题避免引用不存在的 passage。若用阅读题，只能引用同文件当前已加载并校验的年级 passage。
- [ ] 逐题核对规范读音、词义/句意、标点语境、答案和解释；易混读音注明具体词语语境，避免多音字歧义。
- [ ] 运行 `npm run test -- tests/domain/chinese/schema.test.ts`，预期通过且中文新增总数精确。

## 任务 4：全量验证与内容审计

- [ ] 运行 `npm run test`，预期所有 Vitest 文件通过。
- [ ] 运行 `npm run type-check`，预期通过。
- [ ] 解析六个 JSON，独立核对计数为数学 +25/+100/+20、语文 +25/+50/+10；新增 ID 唯一、年级准确、选择题答案对应正确选项、四年级数学全部简单基础难度。
- [ ] 检查 `git diff --check` 和 `git status --short`，确保只改计划列出的文件，先前四张未跟踪预览图保持未暂存未修改。

## 任务 5：提交题库实现

- [ ] 暂存仅本计划列出的测试和六个题库 JSON 文件。
- [ ] 使用仓库要求格式提交：`[DSM2001] feat: add grade 2-4 math and Chinese questions`。
- [ ] 记录测试、数量和逐题答案审计结果供交付说明。

## 计划自检

- 范围覆盖设计说明中的精确数量、严格配额同步、现有题目 schema、年级范围、四年级简单难度、正确选项映射、重复检查、完整测试与类型检查。
- 三年级语文目标文件使用 `grade3-challenge.json`，因为现有 `schema.test.ts` 的 50 道三年级题从该文件导入；不会误改未被该入口校验的 `grade3.json`。
- 新增数学题不改变现有四年级 216 题的六类 × 三难度平衡基线；测试需把旧基线与新附加部分分开断言。
