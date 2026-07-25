# StarPal — 星星人桌宠 🌟

一只陪你用 VS Code 和 Claude Code 写代码的星星人。

## 功能

- ⭐ 漂亮的五角星造型，在深色宇宙背景中漂浮
- 🎯 点击星星人：随机弹跳/旋转/摇摆动画 + 星星眼
- 💬 随机鼓励话语（状态栏 + 气泡同步显示）
- ⏰ 每 1~2 分钟自动冒泡说一次鼓励的话
- 🖱️ 可拖拽到任意位置

## 安装方式（开发者模式）

```bash
# 1. 打包为 .vsix
cd starpal
npm run package

# 2. 在 VS Code 中安装
# 命令面板 → Extensions: Install from VSIX → 选择生成的 .vsix 文件
```

## 或直接加载（不打包）

1. 用 VS Code 打开 `starpal/` 目录
2. 按 `F5` → 启动扩展开发主机
3. 星星人自动出现在侧边

## 使用

- 安装后自动启动
- 命令面板搜索 `StarPal` 可手动召唤或隐藏
