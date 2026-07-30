# Poster Workflow

本地海报批量生成工作流。用户选择设计类型与图像比例并输入文案后，系统会：

1. 从对应设计类型的本地参考图库中随机抽取 10 张内容不重复的图片。
2. 使用大语言模型整理用户参数和原始文案。
3. 为每张参考图分别创建一个生图任务，共生成 10 张图片。
4. 参考图仅影响色调、字体气质、排版、留白、构图、纹理和光影；画面内容由用户输入决定。
5. 中文文案保持中文，英文文案保持英文，不自动添加额外可见文字。

## 环境要求

- Windows 10/11
- Python 3.10 或更高版本
- Node.js 18 或更高版本（仅修改前端时需要）

## 安装

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

复制本地配置示例：

```powershell
Copy-Item local-config.example.bat local-config.bat
```

编辑 `local-config.bat`，填写海报参考图库路径：

```bat
set "POSTER_DESIGN_REFERENCE_LIBRARY=D:\海报素材库"
```

参考图库至少需要 10 张内容不同的 `.png`、`.jpg`、`.jpeg` 或 `.webp` 图片。

## 启动

双击 `run.bat`，或运行：

```powershell
python main.py
```

访问 [http://127.0.0.1:3000/](http://127.0.0.1:3000/)。

## API 设置

大语言模型和生图模型 API 仅保存在当前浏览器的本地存储中，不写入仓库。请在网页右上角的“API 设置”中配置：

- API 地址
- API Key
- 模型名称

请勿提交 `API/`、`.env`、`local-config.bat`、生成图片或运行日志。

## 前端开发

```powershell
cd frontend
npm install
npm run build
```

构建结果输出到 `static/landing/`。

## 隐私说明

本仓库不包含 API Key、访问令牌、本机素材库、用户上传图片、生成图片、生成记录或日志。
