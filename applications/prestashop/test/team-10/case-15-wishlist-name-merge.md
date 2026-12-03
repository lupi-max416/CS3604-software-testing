# 15　收藏夹改为已占用名称会合并两份列表

**白盒测试**。保持源列表有商品，目标列表为空，再将源列表改为目标名称。两列表初始内容不同，因此能分别观察源列表是否保留和目标内容是否被改写。

## 需求与预期依据

[REQ-7.7](../../requirements/requirements.yaml#L2047)规定可以创建和查看独立收藏夹。[REQ-7.8](../../requirements/requirements.yaml#L2098)将 Edit 定义为对选中收藏夹的重命名，并将 Delete 作为单独操作。课程未规定重复名称处理策略。本例检验编辑能否保留另一收藏夹及其商品归属。

## 与已有测试的区别

[REQ-7.8.spec.ts](../baseline/REQ-7.8.spec.ts)把 Favorites 改成尚未使用的名称。[REQ-7.11.spec.ts](../baseline/REQ-7.11.spec.ts)明确执行删除并检查另一列表。本例保留两份不同身份的列表，让目标名称发生冲突，再检查目标内容和源列表。

## 白盒定位

[backend/src/slices/store.ts，第 556–575 行](../../backend/src/slices/store.ts#L556-L575)。当重命名目标与另一列表撞名时，代码将商品写入另一列表，删除源列表的原成员及源列表，然后返回既有目标列表的 ID。

## 前置条件

默认种子内存实例，使用 `prestashop_wishlist_view_user@example.com` 和课程种子密码 `ShopPass123!`。种子 Favorites 含 Hummingbird wishlist t-shirt。

## 复现步骤

1. 登录后点 **My account → Wishlist**，打开 **Favorites**，确认可见 **Hummingbird wishlist t-shirt**。
2. 回到收藏夹列表，点 **Create new wishlist** 建立 **Holiday Picks**。打开它，确认页面显示 **This wishlist is empty.**
3. 回到收藏夹列表，点 **Favorites** 行的 **Edit**，把名称改为 **Holiday Picks** 并保存。
4. 检查 Favorites 是否仍在列表中，再打开 Holiday Picks 检查商品。

## 预期与实际

**预期**　既有的 Holiday Picks 保持原有内容。重名若不被允许，保存时应提示名称冲突，并保留含商品的 Favorites。

**实测**　Favorites 从列表中消失，仍可通过原 URL 打开的 Holiday Picks 从空列表变为包含 Hummingbird wishlist t-shirt。保存时未出现名称冲突提示。

## 证据与重跑

[编辑前目标列表为空](assets/case-15-before.png) · [提交后列表页](assets/case-15-list.png) · [目标列表收到商品](assets/case-15-actual.png) · [A 轮 JSON](assets/case-15-A.json) · [B 轮 JSON](assets/case-15-B.json)。

按[运行说明](README.md#重跑)启动新的内存实例，在小组目录执行 `node reproduce-extra.cjs $url replay 15`。
