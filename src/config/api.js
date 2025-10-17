// API配置文件
export const API_CONFIG = {
  // OpenAI API配置
  OPENAI_API_KEY: process.env.REACT_APP_OPENAI_API_KEY || 'your-api-key-here',
  OPENAI_API_URL: 'https://api.openai.com/v1/chat/completions',
  
  // 备用API配置（如果OpenAI不可用）
  BACKUP_API: {
    // 可以使用其他API如Claude、文心一言等
    ENABLED: false,
    URL: '',
    API_KEY: ''
  }
};

// 员工绩效数据作为知识库
export const KNOWLEDGE_BASE = `
员工绩效考核数据：
- 张三（技术部-前端工程师）：2024Q1，85分，良好，工作积极主动，代码质量较高
- 李四（技术部-后端工程师）：2024Q1，92分，优秀，技术能力强，项目完成度高
- 王五（产品部-产品经理）：2024Q1，78分，合格，需求分析清晰，但执行效率有待提升
- 赵六（设计部-UI设计师）：2024Q1，88分，良好，设计创意丰富，用户体验考虑周到
- 钱七（运营部-运营专员）：2024Q1，95分，优秀，数据驱动决策，运营效果显著

绩效等级标准：
- 优秀：90分以上
- 良好：80-89分
- 合格：80分以下

部门分布：
- 技术部：2人（张三、李四）
- 产品部：1人（王五）
- 设计部：1人（赵六）
- 运营部：1人（钱七）
`;

// 系统提示词
export const SYSTEM_PROMPT = `你是一个专业的HR数据分析助手，专门帮助分析员工绩效数据。

知识库信息：
${KNOWLEDGE_BASE}

请基于以上数据回答用户关于员工绩效的问题。回答要准确、专业，并包含具体的数据支撑。

如果用户问的问题无法从现有数据中找到答案，请诚实说明并提供可能的分析方向。`;
