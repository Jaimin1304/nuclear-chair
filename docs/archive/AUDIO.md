# 音乐与音效资源

现在可以把找到的素材放入下列目录。当前游戏只有 Web Audio 合成的发布爆炸声，尚未播放音频文件；放入文件不会自动改变播放行为。素材齐备后再接入播放管理器。

## 放到哪里

| 路径                   | 用途                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------ |
| public/audio/music/    | 游戏使用的背景音乐成品，例如 title-theme.mp3、office-loop.mp3                        |
| public/audio/sfx/      | 游戏使用的短音效成品，例如 ui-confirm.wav、research-complete.wav、release-blast.wav  |
| assets/audio-source/   | 原始下载、无损母带、音频工程、尚未决定采用的候选素材；不会随网页发布，默认不进入 Git |
| docs/audio-credits.csv | 记录成品文件、作者、来源、授权链接、署名文字及剪辑说明                               |

以上文件名是命名示例，不代表已附带音频。两个发布目录已建立，只有用于保留空目录的 .gitkeep。

浏览器地址从 /audio/ 开始：public/audio/music/title-theme.mp3 对应 /audio/music/title-theme.mp3。不要在播放地址中加 public/，也不要使用本机磁盘路径。

## 整理素材

- 文件名统一用小写英文、数字和连字符，避免空格。名字描述用途，而不是“最终版2”。
- 背景音乐先准备 MP3 成品；短音效可以保留体积较小的 PCM WAV。需要更小体积时再评估 Ogg/Opus，并确认目标浏览器对编码和容器的支持。格式选择依据见 [MDN 音频编码指南](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)。
- 循环音乐应剪好起止点、记录循环区间，并在接入后试听接缝。短音效去掉无意义的前后静音，保留需要的混响尾音。统一各素材的听感音量，避免突兀跳变。
- 发布目录只放实际采用的文件；长篇无损母带和工程文件留在 assets/audio-source/。原始目录不进入版本控制，需要自行保留备份。
- 每个实际使用的文件，在 docs/audio-credits.csv 添加一行。可以先记录来源，再填写采用版本和改动。此表是素材台账；正式接入时再据此生成玩家可见的署名。
- 以后替换已上线资源时使用新文件名，例如 office-loop-v2.mp3，并同步更新资源清单，避免旧缓存。

## 后续接入方式

这些是下一步播放系统的约定，本次只建立资源位置和文档，不引入占位音频请求或额外依赖。

1. 在 src/services/audio/ 建立统一的资源清单和播放管理器。界面按 title、researchComplete 等语义标识请求声音，文件 URL、循环设置、单素材音量在清单中集中管理。
2. 长背景音乐用 HTMLAudioElement 按需流式播放；短音效用共享 AudioContext 解码、缓存为 AudioBuffer，再为每次播放新建 source 节点。不要把长音乐全部预先解码进内存，也不要每次点击都重新下载音效。[MDN Web Audio 最佳实践](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
3. 由玩家点击“开启声音”等手势创建或恢复音频上下文；处理 play() 的 Promise 拒绝。浏览器阻止播放时，游戏仍可继续。[MDN 自动播放指南](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
4. 保留总静音，并分别控制音乐和音效音量；设置存在本地偏好中，不进入种子或决策回放。切歌淡入淡出，限制短音效重叠数量，页面进入后台时暂停音乐。
5. 播放只响应一次真实界面操作或发布揭晓。加载存档、重放历史、查看只读分享和组件重新渲染都不补播历史声音。
6. 将 Game.tsx 现有 boom() 迁入管理器，作为尚无爆炸素材或加载失败时的轻量后备；不要在纯规则引擎 src/game/ 中加载文件或操纵音频。
