# 14　使用 Create new address 新建同名地址会覆盖旧地址

**白盒测试**。连续执行两次新建操作，保持别名相同并只改变街道，触发保存接口按别名命中的分支。第一条地址的街道是观察其身份是否被改写的标记。

## 需求与预期依据

[REQ-7.3](../../requirements/requirements.yaml#L1847)将 Create new address 定义为创建地址。[REQ-7.4](../../requirements/requirements.yaml#L1899)通过既有地址上的 Update 更新选中的地址。课程未规定地址别名能否重复。本例断言新建操作应保留已有地址的值；别名唯一时，可以明确提示冲突。

## 与已有测试的区别

[REQ-7.3.spec.ts](../baseline/REQ-7.3.spec.ts)从空地址簿创建 Office，[REQ-7.4.spec.ts](../baseline/REQ-7.4.spec.ts)使用 Update 修改已有的 Home。原提交用例 04 是结账中的收货地址编辑。本例两次都从账号地址簿点 Create new address，第二次刻意复用别名。

## 白盒定位

[backend/src/slices/store.ts，第 406–424 行](../../backend/src/slices/store.ts#L406-L424)。创建请求查找当前账号下的同名地址。命中时沿原地址 ID 更新记录，并返回成功。查不到同名记录时插入新地址。

## 前置条件

默认种子内存实例，`prestashop_address_create_user@example.com` 的地址簿为空。密码为课程种子的 `ShopPass123!`。

## 复现步骤

1. 登录后依次点 **My account → Addresses → Create new address**。
2. 输入 Alias `Office`，First name `Store`，Last name `User`，Address `1 Commerce Road`，Postal code `200000`，City `Shanghai`，Country `China`，Phone `13800000020`。保存并确认显示原街道。
3. 再点 **Create new address**。输入同样的资料，只把 Address 改为 `88 Market Street`，然后保存。
4. 数一数可见的 Office 地址卡片并查看各自街道。

## 预期与实际

**预期**　原有 Office 地址保留 `1 Commerce Road`。允许重名时，第二次应创建独立地址。要求别名唯一时，页面应提示冲突。

**实测**　第二次提交成功，地址簿仍只有一个 Office，街道被改为 `88 Market Street`。两次提交的响应返回同一个地址 ID。该响应由正常页面操作触发，脚本只读取响应作佐证。

## 证据与重跑

[第一次保存后](assets/case-14-before.png) · [第二次保存后](assets/case-14-actual.png) · [A 轮 JSON](assets/case-14-A.json) · [B 轮 JSON](assets/case-14-B.json)。

按[运行说明](README.md#重跑)启动新的内存实例，在小组目录执行 `node reproduce-extra.cjs $url replay 14`。
