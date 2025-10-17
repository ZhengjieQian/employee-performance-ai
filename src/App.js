import React, { useState, useEffect } from 'react';
import './App.css';
import { callOpenAI, getFallbackResponse, checkApiKey } from './services/aiService';

function App() {
  // AI聊天状态
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: '你好！我是AI助手，可以帮你分析员工绩效数据。你可以问我关于绩效分数、部门表现、员工评价等问题。',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState('checking'); // 'checking', 'available', 'unavailable'
  const [apiError, setApiError] = useState('');

  // 检查API状态
  useEffect(() => {
    const checkApi = async () => {
      if (checkApiKey()) {
        setApiStatus('available');
        setApiError('');
      } else {
        setApiStatus('unavailable');
        setApiError('请配置OpenAI API密钥');
      }
    };
    checkApi();
  }, []);

  // 模拟RAG AI回答函数（备用）
  const generateAIResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    
    // 基于员工数据的智能回答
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
    
    // 默认回答
    return `我理解你的问题"${userMessage}"。基于当前的员工绩效数据，我可以帮你分析绩效分数、部门表现、员工评价等信息。请尝试问我更具体的问题，比如"谁的表现最好？"或"技术部表现如何？"`;
  };

  // 发送消息
  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputMessage;
    setInputMessage('');
    setIsLoading(true);
    setApiError('');
    
    try {
      let aiResponse;
      
      if (apiStatus === 'available') {
        // 使用真实的OpenAI API
        const result = await callOpenAI(currentInput, performanceData);
        
        if (result.success) {
          aiResponse = {
            id: Date.now() + 1,
            type: 'ai',
            content: result.data,
            timestamp: new Date()
          };
        } else {
          // API调用失败，使用备用回答
          aiResponse = {
            id: Date.now() + 1,
            type: 'ai',
            content: `API调用失败：${result.error}\n\n${getFallbackResponse(currentInput, performanceData)}`,
            timestamp: new Date()
          };
          setApiError(result.error);
        }
      } else {
        // 使用备用回答
        aiResponse = {
          id: Date.now() + 1,
          type: 'ai',
          content: getFallbackResponse(currentInput, performanceData),
          timestamp: new Date()
        };
      }
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('发送消息失败:', error);
      const errorResponse = {
        id: Date.now() + 1,
        type: 'ai',
        content: `抱歉，发生了错误：${error.message}\n\n${getFallbackResponse(currentInput, performanceData)}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
      setApiError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理回车键发送
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // 员工绩效考核数据
  const performanceData = [
    {
      id: 1,
      name: '张三',
      department: '技术部',
      position: '前端工程师',
      quarter: '2024Q1',
      score: 85,
      level: '良好',
      comment: '工作积极主动，代码质量较高'
    },
    {
      id: 2,
      name: '李四',
      department: '技术部',
      position: '后端工程师',
      quarter: '2024Q1',
      score: 92,
      level: '优秀',
      comment: '技术能力强，项目完成度高'
    },
    {
      id: 3,
      name: '王五',
      department: '产品部',
      position: '产品经理',
      quarter: '2024Q1',
      score: 78,
      level: '合格',
      comment: '需求分析清晰，但执行效率有待提升'
    },
    {
      id: 4,
      name: '赵六',
      department: '设计部',
      position: 'UI设计师',
      quarter: '2024Q1',
      score: 88,
      level: '良好',
      comment: '设计创意丰富，用户体验考虑周到'
    },
    {
      id: 5,
      name: '钱七',
      department: '运营部',
      position: '运营专员',
      quarter: '2024Q1',
      score: 95,
      level: '优秀',
      comment: '数据驱动决策，运营效果显著'
    }
  ];

  return (
    <div className="App">
      <header className="App-header">
        <h1>员工绩效考核记录表 & AI智能分析</h1>
        <div className="main-container">
          {/* 左侧表格区域 */}
          <div className="table-section">
            <div className="table-container">
              <table className="performance-table">
                <thead>
                  <tr>
                    <th>员工ID</th>
                    <th>姓名</th>
                    <th>部门</th>
                    <th>职位</th>
                    <th>考核季度</th>
                    <th>绩效分数</th>
                    <th>等级</th>
                    <th>评价</th>
                  </tr>
                </thead>
                <tbody>
                  {performanceData.map(employee => (
                    <tr key={employee.id}>
                      <td>{employee.id}</td>
                      <td>{employee.name}</td>
                      <td>{employee.department}</td>
                      <td>{employee.position}</td>
                      <td>{employee.quarter}</td>
                      <td className={employee.score >= 90 ? 'excellent' : employee.score >= 80 ? 'good' : 'average'}>
                        {employee.score}
                      </td>
                      <td className={employee.level === '优秀' ? 'excellent' : employee.level === '良好' ? 'good' : 'average'}>
                        {employee.level}
                      </td>
                      <td>{employee.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 右侧AI问答区域 */}
          <div className="ai-section">
            <div className="ai-chat-container">
              <div className="ai-header">
                <h3>🤖 AI智能分析助手</h3>
                <p>基于绩效数据提供智能分析</p>
                <div className="api-status">
                  {apiStatus === 'checking' && <span className="status-checking">🔄 检查API状态...</span>}
                  {apiStatus === 'available' && <span className="status-available">✅ 真实AI已连接</span>}
                  {apiStatus === 'unavailable' && <span className="status-unavailable">⚠️ 使用模拟AI</span>}
                  {apiError && <span className="status-error">❌ {apiError}</span>}
                </div>
              </div>
              
              <div className="chat-messages">
                {messages.map(message => (
                  <div key={message.id} className={`message ${message.type}`}>
                    <div className="message-content">
                      {message.content}
                    </div>
                    <div className="message-time">
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="message ai">
                    <div className="message-content">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="chat-input-container">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="问我关于绩效数据的问题..."
                  className="chat-input"
                />
                <button 
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="send-button"
                >
                  发送
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}

export default App;
