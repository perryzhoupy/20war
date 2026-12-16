# 军用电报终端

在游戏主界面按反引号或 ~。先关闭主菜单、微操等弹窗。普通电文只在本机模拟发送，不会联网。输入 data/console.js 中配置的 activationCode 并回车后才能执行指令。默认口令为 go，忽略首尾空格与大小写。设 console 为 false 并刷新后，不加载终端脚本和样式。口令仅用于防误触，静态网页中的配置对访问者可见。

- help 显示中英文命令。Tab 补全，↑ ↓ 回看，直接选中文本复制。Esc 收起窗口，exit 退出激活并清空记录，clear 只清屏。刷新、读档、新局和导入都会退出激活。
- stats、cards、regions、inspect #A19 只查询。修改前建议导出备份。首次确认修改后存档永久标记 cheated，退出本地排名。undo 只撤销紧邻的上一次控制台修改，不能恢复参榜资格。
- cash 100、gold 2 增加余额和黄金，可使用负数扣除。budget 100 从下次结算起生效。inflation 0.05 重算当前卡价，下回合恢复随机通胀。price reset 恢复初始卡价及金价。
- give lao 10、give all 直接发卡，单次上限 1000 张，含合成卡。heal all、heal #A19 恢复生命、耐久和行动状态。remove #A19 直接移除，不返款。
- region mongolia 切换选区。zoo rebuild all 重开所有已关闭动物园。event yuan 触发危机，event betrayal 或 event breakdown 随机选一个符合条件的目标。seed 42 设置随机种子。round 50 仅向前设置回合号，不补算跳过的回合。
- 在备战锁定或战报未结算时仅能查询。控制台独立于开发模式。

直接打开 tests/console.html 可运行指令回归测试。测试只使用内存数据。
