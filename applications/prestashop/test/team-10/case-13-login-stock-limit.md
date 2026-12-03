# 13　登录合并购物车后，同一规格数量超过库存

**白盒测试**。选择同一规格，让账号购物车中的数量正好达到库存上限，再让游客购物车包含一件。两次操作各自满足库存约束，合并后的数量比上限多一件。

## 需求与预期依据

[REQ-3.2](../../requirements/requirements.yaml#L692)以可用库存为数量约束，[REQ-4.1](../../requirements/requirements.yaml#L1019)要求按规格记录商品件数。[REQ-6.1](../../requirements/requirements.yaml#L1615)提供正常登录路径。这里检验库存上限在登录后是否继续成立。课程需求未规定合并超限时采用提示、拒绝合并还是按库存保留。

## 与已有测试的区别

[REQ-3.2.spec.ts](../baseline/REQ-3.2.spec.ts)在商品详情一次输入 999。[REQ-4.5.spec.ts](../baseline/REQ-4.5.spec.ts)验证 L / Black 加购两件。[REQ-6.1.spec.ts](../baseline/REQ-6.1.spec.ts)验证登录。原提交的用例 01 检查连续两次点 Add to cart。本例通过登录触发账号与游客购物车的同规格合并。

## 白盒定位

[backend/src/slices/store.ts，第 277–290 行](../../backend/src/slices/store.ts#L277-L290)。登录时，若账号已存在同商品、同颜色、同尺码的购物车行，代码直接将游客行的数量累加到账号行；[常规加购路径](../../backend/src/slices/store.ts#L163-L176)则检查规格库存。

## 前置条件

默认种子内存实例、账号与游客购物车均为空。使用课程种子账号 `prestashop_user@example.com`，密码 `ShopPass123!`。

## 复现步骤

1. 登录。进入 Men，打开 **Hummingbird detail t-shirt**，选 **L / Black**，确认商品详情显示 **Available stock: 2**。
2. 数量填 2，点 Add to cart，再点 Proceed to checkout，确认账号购物车有 2 件。
3. 点页头 **Sign out**。重新从 Men 打开同一商品，选 L / Black，以游客身份加购 1 件，确认游客购物车有 1 件。
4. 登录原账号，点页头 Cart，读取同一规格的行数量和订单金额。

## 预期与实际

**预期**　登录完成后，同规格购物车的有效件数应仍受库存 2 件约束。可以提示库存不足并保留用户可处理的状态。

**实测**　页头变为 Cart (3)，L / Black 购物车行数量变为 3，小计 $108.00、配送费 $5.00、总额 $113.00。整个场景停留在购物车。

## 证据与重跑

[商品库存截图](assets/case-13-stock.png) · [合并后截图](assets/case-13-actual.png) · [A 轮 JSON](assets/case-13-A.json) · [B 轮 JSON](assets/case-13-B.json)。

按[运行说明](README.md#重跑)启动新的内存实例，在小组目录执行 `node reproduce-extra.cjs $url replay 13`。
