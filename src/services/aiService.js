import axios from 'axios';
import { API_CONFIG, SYSTEM_PROMPT } from '../config/api';

// 真实的RAG API调用函数
export const callOpenAI = async (userMessage, performanceData) => {
  try {
    // 构建包含员工数据的上下文
    const contextData = performanceData.map(emp => 
      `${emp.name}（${emp.department}-${emp.position}）：${emp.quarter}，${emp.score}分，${emp.level}，${emp.comment}`
    ).join('\n');

    const response = await axios.post(
      API_CONFIG.OPENAI_API_URL,
      {
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT
          },
          {
            role: "user",
            content: `当前员工绩效数据：\n${contextData}\n\n用户问题：${userMessage}`
          }
        ],
        max_tokens: 500,
        temperature: 0.7,
        stream: false
      },
      {
        headers: {
          'Authorization': `Bearer ${API_CONFIG.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10秒超时
      }
    );

    return {
      success: true,
      data: response.data.choices[0].message.content
    };
  } catch (error) {
    console.error('OpenAI API调用失败:', error);
    return {
      success: false,
      error: error.response?.data?.error?.message || error.message || 'API调用失败'
    };
  }
};

// 备用模拟回答（当API不可用时）
export const getFallbackResponse = (userMessage, performanceData) => {
  const message = userMessage.toLowerCase();
  
  if (message.includes('最高分') || message.includes('最好') || message.includes('优秀')) {
    const topPerformer = performanceData.reduce((max, emp) => emp.score > max.score ? emp : max);
    return `根据当前数据，${topPerformer.name}（${topPerformer.department}）表现最优秀，绩效分数为${topPerformer.score}分，评价为"${topPerformer.comment}"。`;
  }
  
  if (message.includes('最低分') || message.includes('最差') || message.includes('需要改进')) {
    const lowPerformer = performanceData.reduce((min, emp) => emp.score < min.score ? emp : min);
    return `${lowPerformer.name}（${lowPerformer.department}）的绩效分数为${lowPerformer.score}分，评价为"${lowPerformer.comment}"，建议关注其工作表现。`;
  }
  
  if (message.includes('技术部') || message.includes('技术')) {
    const techDept = performanceData.filter(emp => emp.department === '技术部');
    const avgScore = (techDept.reduce((sum, emp) => sum + emp.score, 0) / techDept.length).toFixed(1);
    return `技术部共有${techDept.length}名员工，平均绩效分数为${avgScore}分。${techDept.map(emp => `${emp.name}(${emp.score}分)`).join('、')}。`;
  }
  
  if (message.includes('平均分') || message.includes('平均')) {
    const avgScore = (performanceData.reduce((sum, emp) => sum + emp.score, 0) / performanceData.length).toFixed(1);
    return `所有员工的平均绩效分数为${avgScore}分。其中优秀(90分以上)${performanceData.filter(emp => emp.score >= 90).length}人，良好(80-89分)${performanceData.filter(emp => emp.score >= 80 && emp.score < 90).length}人，合格(80分以下)${performanceData.filter(emp => emp.score < 80).length}人。`;
  }
  
  if (message.includes('部门') || message.includes('部门分布')) {
    const deptStats = performanceData.reduce((acc, emp) => {
      if (!acc[emp.department]) {
        acc[emp.department] = { count: 0, totalScore: 0 };
      }
      acc[emp.department].count++;
      acc[emp.department].totalScore += emp.score;
      return acc;
    }, {});
    
    const deptInfo = Object.entries(deptStats).map(([dept, stats]) => 
      `${dept}: ${stats.count}人，平均${(stats.totalScore / stats.count).toFixed(1)}分`
    ).join('；');
    
    return `部门分布情况：${deptInfo}。`;
  }
  
  if (message.includes('帮助') || message.includes('功能')) {
    return `我可以帮你分析以下内容：
1. 查询最高分/最低分员工
2. 分析各部门表现
3. 计算平均绩效分数
4. 查看部门人员分布
5. 分析绩效等级分布
请直接问我相关问题！`;
  }
  
  return `我理解你的问题"${userMessage}"。基于当前的员工绩效数据，我可以帮你分析绩效分数、部门表现、员工评价等信息。请尝试问我更具体的问题，比如"谁的表现最好？"或"技术部表现如何？"`;
};

// 检查API密钥是否配置
export const checkApiKey = () => {
  return API_CONFIG.OPENAI_API_KEY && API_CONFIG.OPENAI_API_KEY !== 'your-api-key-here';
};
