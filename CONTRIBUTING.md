# 参与开发

完整解压后直接用浏览器打开 `index.html`。编辑源码、保存并刷新，可用新战局验证采购、选区、出战与存档。无需安装工具或构建。

- `js/bootstrap.js` 建立共享命名空间 `TwentyWar`。各文件使用独立函数作用域，只将需要共享的接口挂在 core、systems 或 ui 上。
- `index.html` 中的普通脚本用 defer 按文档次序执行。新模块要放在依赖项之后、使用方之前。`js/main.js` 最后启动游戏。
- 游戏规则放入 `js/systems/`，界面放入 `js/ui/`，基础能力放入 `js/core/`。样式位于 `css/base.css`。
- 数据在 `data/*.js`，每份文件直接赋值给 `TwentyWar.data`。地图是 `data/map.js` 中的 SVG 字符串。修改地图须保留署名与许可说明。
- 新增界面文字时同步 `locales/` 下的十二个语言目录，保留各词条的 {0}、{1} 等占位符。英语文件为缺词时的回退来源。新增语言需同步 index.html 的选项与脚本引用、js/core/i18n.js 的语言列表和匹配规则。调整存档格式请保留旧档迁移逻辑。未确定数值继续标记 provisional。
- 使用相对路径和普通脚本，以便本地文件与网站都可运行。不要依赖需要服务器读取的资源。

提交时说明改动目的、测试结果及存档兼容性。请勿提交个人存档或密钥。

## 增加一张卡

1. 复制 `data/cards/` 下同类卡牌的 JS 文件，修改 `id`、名称、规则和各项属性。ID 采用小写字母开头，可包含数字与下划线。既有 ID 不可改作其他用途。使用 `provisional: true` 标明尚未确定的数值。
2. 在 `index.html` 和 `tests/abilities.html` 中，紧跟同类卡牌添加 defer 引用。先加载注册表 `data/cards.js`，再加载各张卡牌。画稿脚本放在画稿区。
3. 将 ID 加入 `data/pools/classic.js` 的 ids 并更新版本。新开战局检查采购、编组、图鉴、战斗和存档。已开的战局沿用卡池快照。旧卡退出时保留定义和历史引用。
4. 填写画稿标识和十二种语言的名称、描述。打开 `tests/abilities.html` 运行回归测试。该页面会在内存中临时注册组合能力测试卡，结束后移除。

## 属性与能力

- `economy` 提供 basePrice、depreciation、depreciationExempt，按需配置 sellable、saleRatio、dismissRefund、barterEligible 和 purchasable。折旧按持有回合计算。配方卡的现价按材料计算。
- `availability.status` 支持 active、rotated、craftOnly、hidden、experimental。轮换后默认不能采购或合成，craftWhenRotated 可单独开启合成。experimental 仅开发模式可获取。卡池快照保留获取资格，不复制整套卡牌定义。
- `combat` 维护 baseStats、variation、rideSpeed 或 equipmentBonus。通用命中、伤害、回合和难度仍在 `data/combat-config.js`。
- `abilities` 的键清单见 `data/abilities.js`。组合已有能力时可参考老蒋的 command、provideSupport 和 eventSusceptibility，美龄的 requireSupport、heal、repair、sharedUses 和 eventResistance。辅助名额按 pool 分配，priority 较高者优先，同优先级按持有顺序。恢复量可设 amount 或 ratio，独立 uses 优先于共享次数。
- `deathConversion` 的 pool、users、amount 决定被动阵亡产生的额度。使用者在 conversion 里声明对应 pool、sources、target、cost 和 refundRatio。多个来源可共用池，每次死亡对每个池只发一次额度。池内额度通用。目标人物可与来源不同。转化后的槽位、区域和乘坐关系仍须合法，校验失败会回滚。
- `modifiers` 支持按 mount、equipment、region、ally、turn、tiger、belowHp 组合条件，对 attack、defense、speed 先 add 后 rate。行动顺序沿用战斗开始时的速度。regionalImmunity 可限定 detention 区域、self、types 与 reduction。
- `restrictions` 可设置 deploymentRegions、excludedRegions、purchaseRegions 和 environment。tags 可用于部队筛选、图鉴检索、自动后勤和配件匹配。显示名称由 tagLabels 映射到翻译词条。
- `transport` 提供 seats、over、min。乘员防护、独立行动、指挥资格、摧毁时损失由 abilities 控制。equipment.slots 覆盖人物默认槽位。配件 hosts 与宿主 accepts 按 ID 或标签双向匹配。
- `crafting` 包含 recipe、returns、splittable。材料保留原实例，按返还数量拆解。狗拉车的 draftAnimal.part 指向配方中的动物，继承实际攻击与误伤规则。
- `consumable` 复用现有临时攻击效果、过期副作用与失效机制，可设置 types、duration、stackable。默认不叠加。全新效果需在规则层实现。
- 修改存档时同步检查 `js/core/save-manager.js`。v4 升级旧档时使用 data/abilities.js 中的旧额度池和消耗品映射。

## 更换卡牌插画

每幅画保存在 `assets/cards/` 下的独立 JS 文件中。卡牌和虎种分别使用 `data/cards/` 下各定义文件 和 `data/tigers.js` 中的 `art` 指定画稿。标识对应分类目录和文件名，省略扩展名。

- 修改老蒋肖像时编辑 `assets/cards/characters/lao.js`，保留注册名 `characters/lao`。保存后刷新页面。林森沿用内部编号 `tyson`。
- 复用已有画稿时，只需把同类卡牌的 `art` 改成已注册的标识。新建画稿时复制同类文件、修改注册名，在 `index.html` 的画稿区添加对应的 defer 脚本，再更新 `art`。
- 人物和普通卡牌使用 80 × 64 画布。人物可使用 `js/ui/portraits.js` 中的画笔。普通图标使用 `registerIcon` 添加底纹。狗拉车和马车复用动物图案，动物脚本应排在载具脚本前。
- 老虎使用独立的完整画布，修改 `assets/cards/tigers/` 中的配色和纹样即可。请在虎种之间复用画稿。
- 画稿只从本地脚本注册。缺失画稿显示问号。仅使用可信的 JS 文件。

## 地区与语言包

- `data/regions-1945.js` 建立注册表。每个地区位于 `data/regions/<分类>/<id>.js`，沿用存档 ID。地图的 data-area 与该 ID 对应。新增脚本需同步加入入口和测试页。
- `locales/<语言代码>/` 下的 common、battle、cards 保存旧界面词条。atlas.js 提供图鉴栏目和地貌名。`regions/<id>.js` 只保存该地的 place、summary、geography、history。以 `locales/zh-CN/regions/sichuan.js` 为例。按语言动态加载普通脚本，缺少文件时尝试英语、简体中文。无需为每份地区译文添加 script 标签。
- 战略地图使用 summary，图鉴显示完整内容。对其他语言的短版条目可逐地区扩写。资料来源标识在 js/ui/region-guide.js 中映射到参考链接。
- 卡牌 restrictions.regionTags 匹配任一地区标签。mongolCulture 仅供规则使用，普通图鉴不列出。地貌标签本身不改变战斗属性。
- 新战报的 encounters、peopleLost 均为可选字段。保留旧档回退逻辑，确保旧战局可继续读取。运行 tests/abilities.html 检查地区、探索、卡牌及存档。

## 事件、人物传记和履历

- 人物关联在 `data/cards/characters/` 维护，传记和栏目译文在 `locales/<语言代码>/chronicle.js` 维护。新增语言时同步更新入口与测试页。
- `js/systems/chronicle.js` 按单位 instanceId 汇总战报，`js/ui/chronicle.js` 负责展示。请保留旧档缺字段时的回退处理，避免根据当前编号合并单位。
- 直接打开 `tests/abilities.html` 检查履历连续性、旧战报、纪念册及多语言内容。
