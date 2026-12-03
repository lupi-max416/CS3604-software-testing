# 第 10 组补充用例与 baseline 对照

目标应用与基线版本为 `cfacdb1`。本次用例从默认种子创建浏览器状态，使用正常页面操作。用例编号接续[第 10 组原提交](https://github.com/code-philia/CS3604-software-testing/pull/4)。

| 新用例 | 相关需求与基线 | 基线停止点 | 新增输入组合或路径 |
|---|---|---|---|
| [12](case-12-fractional-quantity.md) | [REQ-3.2](../../requirements/requirements.yaml#L692)、[REQ-3.2.spec.ts](../baseline/REQ-3.2.spec.ts)、[REQ-4.1.spec.ts](../baseline/REQ-4.1.spec.ts) | 数量加减、整数 3、超库存 999，以及空购物车加购一件。 | 输入处在库存区间内的非整数 1.5，同时核对控件约束、成功反馈、购物车数量及金额。 |
| [13](case-13-login-stock-limit.md) | [REQ-3.2](../../requirements/requirements.yaml#L692)、[REQ-3.2.spec.ts](../baseline/REQ-3.2.spec.ts)、[REQ-6.1.spec.ts](../baseline/REQ-6.1.spec.ts)、[REQ-4.5.spec.ts](../baseline/REQ-4.5.spec.ts) | 分别测试单次加购超库存、普通登录，以及 L / Black 两件进入购物车。 | 账号车已有两件、游客车已有一件，登录时同规格行相加。原提交用例 01 走的是第二次商品页加购。 |
| [14](case-14-address-alias-overwrite.md) | [REQ-7.3](../../requirements/requirements.yaml#L1847)、[REQ-7.3.spec.ts](../baseline/REQ-7.3.spec.ts)、[REQ-7.4.spec.ts](../baseline/REQ-7.4.spec.ts) | 空地址簿创建 Office，或经 Update 明确修改 Home。 | 两次使用 Create new address，输入相同别名和不同街道，命中按别名更新既有地址的分支。原提交用例 04 走的是结账中的编辑操作。 |
| [15](case-15-wishlist-name-merge.md) | [REQ-7.8](../../requirements/requirements.yaml#L2098)、[REQ-7.7.spec.ts](../baseline/REQ-7.7.spec.ts)、[REQ-7.8.spec.ts](../baseline/REQ-7.8.spec.ts)、[REQ-7.11.spec.ts](../baseline/REQ-7.11.spec.ts) | 创建空列表，将 Favorites 改为未占用名称，或按目标显式删除列表。 | 将含商品的列表改为已存在的空列表名称，同时检查两份列表身份和目标列表内容。 |
