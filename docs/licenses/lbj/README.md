# 机车资料来源

两份 CSV 取自 [LBJ Console 的 Android 数据目录](https://github.com/undef-i/LBJ_Console/tree/2686d50ef33a1ffc35a465666d65a7f4c025bf22/app/src/main/assets)，作者 undef-i 及贡献者，按上游 GPL-3.0 分发，许可证见 LICENSE。资料是历史参考，机车调拨、重号或车型子系列都可能导致差异。插件只把前三位车型代码转换为参考系列名，完整四位代码仍可查看。网页资料查询使用同一快照中的配属范围。

在插件仓库执行 python3 build.py 和 python3 build_ais49.py。构建时由 ports.py 将东风、韶山、东方红系列前缀分别缩为 DF、SS、DFH，并以差分编码存入扩展扇区尾部。原始资料独立于插件代码，未引入上游应用代码。
