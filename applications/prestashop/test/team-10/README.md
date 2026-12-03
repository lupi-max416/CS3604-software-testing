# PrestaShop 业务缺陷复现测试 · Team 10 补充

组长 **蒙俊豪（JunhaoMeng）**。组员 **朱鑫铭、卢平源**。

本次补充 4 条用例，编号接续第 10 组的[原提交 PR #4](https://github.com/code-philia/CS3604-software-testing/pull/4)。每条用例均在两个独立初始化的实例上复现。预期依据为[课程需求](../../requirements/requirements.yaml)、公开的页面控件及已记录的设计假设。各用例均包含复现步骤、基线差异、两轮原始观测和截图。

| 用例 | 需求 | 方法 | 预期依据 | 实测差异 |
|---|---|---|---|---|
| [12](case-12-fractional-quantity.md) | REQ-3.2、4.1 | 黑盒 | 默认整数步长与件数语义 | 数量控件判定 `1.5` 不符合步长，购物车仍按 1.5 件计价。 |
| [13](case-13-login-stock-limit.md) | REQ-3.2、4.1、6.1 | 白盒 | 将规格库存上限应用到登录后的购物车 | 登录合并后，库存 2 件的 L / Black 规格变成 3 件。 |
| [14](case-14-address-alias-overwrite.md) | REQ-7.3、7.4 | 白盒 | 新建与修改地址的操作语义 | 再次新建 `Office` 时直接覆盖原地址街道。 |
| [15](case-15-wishlist-name-merge.md) | REQ-7.7、7.8 | 白盒 | 修改作用于所选收藏夹 | 将 `Favorites` 改为已存在的名称后，原列表消失，目标列表收到商品。 |

[需求与基线对照](baseline-coverage-extra.md)列出相邻的已有用例及新增路径。用例 13 至 15 分别说明登录合并和重名处理的课程文字边界，便于评审复核。

## 重跑

复测环境为 Windows、Node.js 24.23.0、Playwright 1.64.0、Chrome 158.0.8127.38。先在仓库根目录用 PowerShell 启动一个默认种子的内存实例。

```powershell
Set-Location .\applications\prestashop
npm.cmd ci --include=dev --include=optional
$env:DATABASE_URL = ':memory:'
.\start.bat
```

保留该窗口。另开一个 PowerShell，从仓库根目录进入本组目录：

```powershell
Set-Location .\applications\prestashop\test\team-10
$pwDir = Join-Path $env:TEMP 'cs3604-team10-playwright'
npm.cmd install --prefix $pwDir --no-save --package-lock=false playwright@1.64.0
$env:NODE_PATH = Join-Path $pwDir 'node_modules'
& (Join-Path $pwDir 'node_modules\.bin\playwright.cmd') install chromium
$url = 'http://127.0.0.1:3000'  # 用启动器实际打印的 URL
node reproduce-extra.cjs $url replay
```

使用本机 Chrome 时，可设置 `$env:BROWSER_EXE` 指向其可执行文件，并省去下载 Chromium 的步骤。脚本全部跑完时打印四条 `REPRODUCED`，表示观察到文档描述的差异。运行单条用例可在命令末尾加编号，例如 `node reproduce-extra.cjs $url replay 12`。

每轮复跑前停止旧实例，再在第一个窗口保持 `DATABASE_URL=:memory:` 并执行 `.\start.bat --skip-build`。默认的 `replay` 模式输出到终端。需要重录证据时，在新实例上把 `replay` 换为 `A` 或 `B`；A 轮会同时重录截图。
