# 12　输入 1.5 件 T 恤仍可按小数数量加购

**黑盒测试**。以 1 件和 2 件作为相邻的有效件数，选择介于两者之间的 1.5，观察输入控件的约束和购物车是否一致。

## 需求与预期依据

[REQ-3.2](../../requirements/requirements.yaml#L692)规定商品详情提供数量输入和按件加减操作。[REQ-4.1](../../requirements/requirements.yaml#L1019)规定购物车按商品件数计数。课程用例使用整数件数，商品页数量控件也按默认整数步长校验。本例以该页面约束以及离散商品的件数语义作为预期依据。

## 与已有测试的区别

[REQ-3.2.spec.ts](../baseline/REQ-3.2.spec.ts)覆盖加减、输入 3 和输入 999。[REQ-4.1.spec.ts](../baseline/REQ-4.1.spec.ts)核对单件商品和金额。本例使用大于 1 且低于库存的非整数，检查从商品详情到购物车的数量校验是否一致。

## 前置条件

全新匿名浏览器、空购物车和默认种子商品。Hummingbird cart t-shirt 的 M / White 规格单价为 $25.00，库存 50 件。

## 复现步骤

1. 首页悬停 CLOTHES，点 Men，打开 **Hummingbird cart t-shirt**，保留 M / White。
2. 在 **Quantity** 输入 1.5，点击 **Add to cart**。
3. 在成功弹窗中点 **Proceed to checkout**，记录页头 Cart、商品行 Quantity、行小计和购物车总额。

## 预期与实际

**预期**　不符合数量控件步长的小数应被拒绝，或转换成明确的合法件数后才入车。购物车按合法件数计数和计价。

**实测**　浏览器报告数量控件的 `stepMismatch=true`，页面仍显示加购成功。页头是 Cart (1.5)，商品行数量为 1.5，小计 $37.50，配送费 $5.00，总额 $42.50。

## 证据与重跑

[输入时截图](assets/case-12-before.png) · [购物车截图](assets/case-12-actual.png) · [A 轮 JSON](assets/case-12-A.json) · [B 轮 JSON](assets/case-12-B.json)。

按[运行说明](README.md#重跑)准备环境，在小组目录执行 `node reproduce-extra.cjs $url replay 12`。
