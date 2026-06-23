# Coding Agent Localhost Exposure Checker

检查 AI 编程代理启动的本地开发服务是否误绑定到了 `0.0.0.0`、`[::]` 或局域网地址，而不是只监听 localhost。

## 为什么现在需要

AI 编程代理越来越常替开发者启动预览服务、模拟 API、MCP 工具和浏览器自动化辅助进程。当前 GitHub Trending 和 Hacker News 的信号集中在 agent harness、Claude/Codex 插件、代码库记忆、本地优先开发工具上。新的痛点很具体：代理启动了有用的本地服务，但这个服务可能比你想象中暴露得更广。

这个工具只做一件事：把 `netstat` 或 `ss` 输出变成清晰的暴露风险报告，方便贴到 PR、CI 日志或 agent 交接记录里。

## 安装

```bash
npm install -g coding-agent-localhost-exposure-checker
```

或在克隆后的目录中运行：

```bash
npm test
node src/cli.js --input examples/netstat.txt
```

## 快速开始

检查已保存的监听列表：

```bash
netstat -ano -p tcp > netstat.txt
coding-agent-localhost-exposure-checker --input netstat.txt --fail-on-high
```

检查当前机器：

```bash
coding-agent-localhost-exposure-checker --live --fail-on-high
```

允许某个确实需要暴露的端口：

```bash
coding-agent-localhost-exposure-checker --live --allow-port 8080
```

## 输出

默认输出 Markdown，也可以输出 JSON：

```bash
coding-agent-localhost-exposure-checker --input examples/netstat.txt --format json
```

## 能发现什么

- `0.0.0.0:<port>` 监听
- `[::]:<port>` 监听
- 非 loopback 的局域网监听
- Windows `netstat` 以及常见 Linux/macOS `ss` 或 `netstat` 输出

## 不做什么

- 不扫描网络
- 不结束进程
- 不判断服务是否恶意

## 路线图

- 根据 PID 补充进程名
- GitHub Actions 注解输出
- 常见 agent 预览服务预设

## 开发

```bash
npm test
npm run check
```

## 许可证

MIT
