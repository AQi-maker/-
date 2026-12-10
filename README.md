# 纸上两年

《纸上两年》是一部由 15 幕组成的二周年立体纪念书。网页使用原生 JavaScript、Three.js 和 Papercraft。

## 本地预览

在仓库根目录启动一个静态服务器。

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

在浏览器打开 [本地预览](http://127.0.0.1:8000/)。手机上点击右下角「下一景」继续，右上角控制背景音乐。电脑上也可以按空格继续。

## 工程文件

| 目录或文件 | 用途 |
| --- | --- |
| `docs/index.html` | 全屏入口 |
| `docs/*.mjs` | 场景、镜头、动作和音乐 |
| `docs/assets/` | 纸景、人物、照片和音频 |
| `docs/papercraft/` 与 `docs/vendor/` | 本地依赖 |

## GitHub Pages

站点从 `main` 分支的 `/docs` 目录发布。将网页改动提交到该目录后，GitHub Pages 会重新发布。
