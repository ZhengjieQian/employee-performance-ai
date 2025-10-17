# 员工绩效考核系统 with RAG AI智能分析

一个现代化的员工绩效管理系统，集成了真实的RAG AI智能分析功能。

## 🚀 功能特色

- **📊 员工绩效数据管理**：直观的表格展示员工绩效信息
- **🤖 真实RAG AI分析**：基于OpenAI GPT-3.5-turbo的智能问答
- **📱 响应式设计**：支持桌面和移动设备
- **🔄 智能备用系统**：API不可用时自动切换
- **⚡ 实时状态监控**：API连接状态实时显示

## 🛠️ 技术栈

- **前端**：React 19.2.0
- **AI模型**：OpenAI GPT-3.5-turbo
- **HTTP客户端**：Axios
- **样式**：CSS3 + 响应式设计

## 📦 安装和运行

### 1. 克隆项目
```bash
git clone https://github.com/ZhengjieQian/employee-performance-ai.git
cd employee-performance-ai
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置API密钥
创建 `.env` 文件并添加你的OpenAI API密钥：
```bash
# 在项目根目录创建 .env 文件
echo "REACT_APP_OPENAI_API_KEY=你的API密钥" > .env
```

### 4. 启动项目
```bash
npm start
```

访问 `http://localhost:3000` 查看应用。

## 🔧 API配置

### 获取OpenAI API密钥
1. 访问 [OpenAI官网](https://platform.openai.com/)
2. 注册/登录账户
3. 进入API Keys页面
4. 创建新的API密钥

### 配置方法
在项目根目录创建 `.env` 文件：
```
REACT_APP_OPENAI_API_KEY=你的API密钥
```

## 💡 使用说明

### AI智能分析
在右侧AI助手区域，你可以询问：
- "分析一下技术部的整体表现"
- "谁是最优秀的员工？"
- "各部门的绩效分布情况如何？"
- "给出一些提升团队绩效的建议"

### 状态指示器
- ✅ **真实AI已连接**：使用OpenAI API
- ⚠️ **使用模拟AI**：API未配置或不可用
- ❌ **错误信息**：显示具体错误原因

## 📁 项目结构

```
src/
├── components/          # React组件
├── config/             # 配置文件
│   └── api.js         # API配置
├── services/           # 服务层
│   └── aiService.js   # AI服务
├── App.js             # 主应用组件
├── App.css            # 样式文件
└── index.js           # 入口文件
```

## 🔒 安全说明

- API密钥通过环境变量配置，不会提交到代码仓库
- 项目包含完整的错误处理机制
- 支持API调用失败时的自动降级

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📞 联系方式

如有问题，请通过GitHub Issues联系。