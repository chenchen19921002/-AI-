import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Plus, 
  MessageSquare, 
  Clock, 
  ChevronRight, 
  Send, 
  Hash, 
  AtSign, 
  Slash,
  FileText,
  CheckCircle2,
  Brain,
  Workflow,
  Bot,
  Quote,
  History,
  LayoutDashboard,
  Settings,
  User,
  MoreVertical,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isToday, isYesterday, isPast } from 'date-fns';
import { cn } from './lib/utils';
import { ChatMessage, ChatSession, Stage, RequirementDoc } from './types';

// Mock Data
const MOCK_HISTORY: ChatSession[] = [
  { id: '1', title: '5G基站扩容需求分析', lastMessage: '好的，我已经完成了初步分析...', timestamp: new Date(), stage: 'Analysis' },
  { id: '2', title: '新版移动营业厅UI设计评审', lastMessage: '关于色彩规范，建议参考...', timestamp: new Date(Date.now() - 86400000), stage: 'Review' },
  { id: '3', title: '测试用例自动生成方案', lastMessage: '正在为您生成测试用例...', timestamp: new Date(Date.now() - 172800000), stage: 'Testing' },
  { id: '4', title: '日常咨询', lastMessage: '请问有什么可以帮您？', timestamp: new Date(Date.now() - 259200000), stage: 'None' },
];

const MOCK_DOC: RequirementDoc = {
  id: 'doc-1',
  title: '5G基站扩容需求文档 v1.2',
  content: `
# 5G基站扩容需求文档

## 1. 项目背景
随着5G用户量的快速增长，现有基站容量已接近饱和，需要进行扩容。

## 2. 业务目标
- 提升网络覆盖质量
- 支撑高并发流量需求

## 3. 详细需求
- 增加Sub-6G频段支持
- 优化波束赋形算法
  `,
  status: 'Reviewing',
  updatedAt: new Date(),
};

const STAGE_LABELS: Record<Stage, string> = {
  Proposal: '需求提出',
  Analysis: '需求分析',
  Review: '需求评审',
  Design: '需求设计',
  Testing: '需求测试',
  None: '通用会话'
};

const STAGE_COLORS: Record<Stage, string> = {
  Proposal: 'bg-blue-100 text-blue-700 border-blue-200',
  Analysis: 'bg-purple-100 text-purple-700 border-purple-200',
  Review: 'bg-orange-100 text-orange-700 border-orange-200',
  Design: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Testing: 'bg-rose-100 text-rose-700 border-rose-200',
  None: 'bg-gray-100 text-gray-700 border-gray-200'
};

export default function App() {
  console.log('App rendering...');
  useEffect(() => {
    console.log('App mounted');
  }, []);
  const [sessions] = useState<ChatSession[]>(MOCK_HISTORY);
  const [activeSessionId, setActiveSessionId] = useState('1');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'user',
      content: '帮我分析一下5G基站扩容的需求重点。',
      timestamp: new Date(),
      stage: 'Analysis'
    },
    {
      id: 'm2',
      role: 'assistant',
      content: '根据您的要求，我已对5G基站扩容需求进行了深度分析。重点包括频谱利用率提升、高负载场景下的稳定性以及与现有4G网络的协同。',
      timestamp: new Date(),
      stage: 'Analysis',
      steps: {
        intent: '需求分析与重点提取',
        thinking: '用户关注5G扩容，需要从技术指标、业务影响和实施难度三个维度进行拆解。',
        decomposition: ['提取核心技术指标', '分析业务增长趋势', '评估网络协同成本'],
        agent: '需求分析专家智能体'
      },
      references: [
        { title: '中国移动5G技术白皮书', url: '#' },
        { title: '2024基站扩容指导意见', url: '#' }
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsProcessing(true);

    // Simulate AI Flow
    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '我已经收到了您的请求，正在为您处理中。基于目前的分析，建议关注QoS保障机制。',
        timestamp: new Date(),
        steps: {
          intent: '意图识别：技术咨询',
          thinking: '用户询问QoS，需要结合5G切片技术进行回答。',
          decomposition: ['检索QoS规范', '匹配业务场景', '生成优化建议'],
          agent: '网络优化智能体'
        }
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsProcessing(false);
    }, 2000);
  };

  const groupSessions = () => {
    const groups: { title: string; items: ChatSession[] }[] = [
      { title: '今天', items: sessions.filter(s => isToday(s.timestamp)) },
      { title: '昨天', items: sessions.filter(s => isYesterday(s.timestamp)) },
      { title: '更早之前', items: sessions.filter(s => isPast(s.timestamp) && !isToday(s.timestamp) && !isYesterday(s.timestamp)) },
    ];
    return groups.filter(g => g.items.length > 0);
  };

  const [showSuggestions, setShowSuggestions] = useState<'none' | 'agent' | 'stage' | 'function'>('none');

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    const lastChar = value.slice(-1);
    if (lastChar === '@') setShowSuggestions('agent');
    else if (lastChar === '#') setShowSuggestions('stage');
    else if (lastChar === '/') setShowSuggestions('function');
    else if (!value || !['@', '#', '/'].includes(value.trim().slice(-1))) setShowSuggestions('none');
  };

  const insertSuggestion = (suggestion: string) => {
    setInputValue(prev => prev + suggestion + ' ');
    setShowSuggestions('none');
  };

  return (
    <div className="flex h-screen w-full bg-[#f8f9fa] font-sans text-gray-900 overflow-hidden">
      {/* Left Sidebar: History */}
      <aside className="w-72 flex-shrink-0 border-r border-gray-200 bg-white flex flex-col">
        <div className="p-4 border-bottom border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-cm-blue rounded-lg flex items-center justify-center text-white font-bold">M</div>
            <span className="font-semibold text-lg tracking-tight">需求AI助手</span>
          </div>
          <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
            <Plus className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="px-4 py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="搜索会话..." 
              className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-cm-blue/20 outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 space-y-6 py-4">
          {groupSessions().map(group => (
            <div key={group.title} className="space-y-1">
              <h3 className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{group.title}</h3>
              {group.items.map(session => (
                <button
                  key={session.id}
                  onClick={() => setActiveSessionId(session.id)}
                  className={cn(
                    "w-full text-left px-3 py-3 rounded-xl transition-all group relative",
                    activeSessionId === session.id ? "bg-cm-blue/5 text-cm-blue" : "hover:bg-gray-50 text-gray-600"
                  )}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-md border font-medium",
                        STAGE_COLORS[session.stage]
                      )}>
                        {STAGE_LABELS[session.stage]}
                      </span>
                      <span className="text-[10px] text-gray-400">{format(session.timestamp, 'HH:mm')}</span>
                    </div>
                    <h4 className="text-sm font-medium truncate pr-4">{session.title}</h4>
                    <p className="text-xs text-gray-400 truncate">{session.lastMessage}</p>
                  </div>
                  {activeSessionId === session.id && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-cm-blue rounded-r-full" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center">
            <User className="w-5 h-5 text-gray-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">陈工</p>
            <p className="text-xs text-gray-400 truncate">需求分析师</p>
          </div>
          <Settings className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600" />
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col bg-white relative">
        {/* Header */}
        <header className="h-16 border-b border-gray-100 flex items-center justify-between px-6 bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="font-semibold text-gray-800">5G基站扩容需求分析</h2>
            <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[11px] font-medium border border-blue-100">
              <Workflow className="w-3 h-3" />
              需求分析阶段
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-[10px] font-bold">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 custom-scrollbar">
          {messages.map((msg, idx) => (
            <div key={msg.id} className={cn(
              "flex flex-col max-w-4xl mx-auto",
              msg.role === 'user' ? "items-end" : "items-start"
            )}>
              <div className={cn(
                "flex gap-4 w-full",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}>
                <div className={cn(
                  "w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm",
                  msg.role === 'user' ? "bg-cm-blue text-white" : "bg-white border border-gray-200 text-cm-blue"
                )}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                
                <div className={cn(
                  "flex flex-col gap-2 max-w-[85%]",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "px-4 py-3 rounded-2xl text-[15px] leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-cm-blue text-white shadow-lg shadow-cm-blue/10" 
                      : "bg-gray-50 text-gray-800 border border-gray-100"
                  )}>
                    {msg.content}
                  </div>

                  {/* AI Processing Steps */}
                  {msg.role === 'assistant' && msg.steps && (
                  <div 
                    className="w-full mt-2 space-y-3 bg-gray-50/50 rounded-2xl p-4 border border-dashed border-gray-200"
                  >
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        <Brain className="w-3.5 h-3.5 text-cm-blue" />
                        <span>AI 思考路径</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-gray-400 flex items-center gap-1">
                            <Search className="w-3 h-3" /> 意图识别
                          </p>
                          <p className="text-xs font-medium text-gray-700">{msg.steps.intent}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-gray-400 flex items-center gap-1">
                            <Bot className="w-3 h-3" /> 智能体调用
                          </p>
                          <p className="text-xs font-medium text-gray-700">{msg.steps.agent}</p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-gray-200/50">
                        <p className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Workflow className="w-3 h-3" /> 任务拆分
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.steps.decomposition?.map((step, i) => (
                            <span key={i} className="px-2 py-1 bg-white border border-gray-200 rounded-md text-[11px] text-gray-600">
                              {i + 1}. {step}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2">
                        <p className="text-[10px] text-gray-400 flex items-center gap-1 mb-1">
                          <History className="w-3 h-3" /> 思考过程
                        </p>
                        <p className="text-xs text-gray-500 italic leading-relaxed">
                          "{msg.steps.thinking}"
                        </p>
                      </div>
                    </div>
                  )}

                  {/* References */}
                  {msg.role === 'assistant' && msg.references && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {msg.references.map((ref, i) => (
                        <a 
                          key={i} 
                          href={ref.url} 
                          className="flex items-center gap-1.5 px-2 py-1 bg-white border border-gray-200 rounded-lg text-[11px] text-cm-blue hover:bg-gray-50 transition-colors"
                        >
                          <Quote className="w-3 h-3" />
                          {ref.title}
                        </a>
                      ))}
                    </div>
                  )}
                  
                  <span className="text-[10px] text-gray-400 mt-1">
                    {format(msg.timestamp, 'HH:mm')}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="flex gap-4 max-w-4xl mx-auto">
              <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-cm-blue flex items-center justify-center">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-cm-blue/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-cm-blue/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-cm-blue/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs text-gray-400 font-medium italic">AI 正在思考中...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-gray-100">
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute -top-10 left-0 flex gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs text-gray-600 hover:border-cm-blue hover:text-cm-blue transition-all shadow-sm">
                <Slash className="w-3.5 h-3.5" />
                功能选择
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs text-gray-600 hover:border-cm-blue hover:text-cm-blue transition-all shadow-sm">
                <AtSign className="w-3.5 h-3.5" />
                智能体
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs text-gray-600 hover:border-cm-blue hover:text-cm-blue transition-all shadow-sm">
                <Hash className="w-3.5 h-3.5" />
                环节定位
              </button>
            </div>

            <div className="relative group">
                {showSuggestions !== 'none' && (
                  <div
                    className="absolute bottom-full mb-2 left-0 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-20 overflow-hidden"
                  >
                    <div className="p-2 border-b border-gray-100 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {showSuggestions === 'agent' ? '选择智能体' : showSuggestions === 'stage' ? '切换环节' : '快捷功能'}
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {showSuggestions === 'agent' && [
                        { name: '需求分析专家', icon: <Brain className="w-3.5 h-3.5" /> },
                        { name: '架构设计助手', icon: <Workflow className="w-3.5 h-3.5" /> },
                        { name: '测试用例生成器', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
                      ].map(item => (
                        <button 
                          key={item.name}
                          onClick={() => insertSuggestion(item.name)}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-cm-blue/5 flex items-center gap-3 transition-colors"
                        >
                          <span className="text-cm-blue">{item.icon}</span>
                          {item.name}
                        </button>
                      ))}
                      {showSuggestions === 'stage' && Object.entries(STAGE_LABELS).map(([key, label]) => (
                        <button 
                          key={key}
                          onClick={() => insertSuggestion(label)}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-cm-blue/5 flex items-center gap-3 transition-colors"
                        >
                          <div className={cn("w-2 h-2 rounded-full", STAGE_COLORS[key as Stage].split(' ')[0])} />
                          {label}
                        </button>
                      ))}
                      {showSuggestions === 'function' && [
                        { name: '生成文档摘要', icon: <FileText className="w-3.5 h-3.5" /> },
                        { name: '发起审批流程', icon: <Workflow className="w-3.5 h-3.5" /> },
                        { name: '导出需求报告', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
                      ].map(item => (
                        <button 
                          key={item.name}
                          onClick={() => insertSuggestion(item.name)}
                          className="w-full text-left px-4 py-2.5 text-sm hover:bg-cm-blue/5 flex items-center gap-3 transition-colors"
                        >
                          <span className="text-gray-400">{item.icon}</span>
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              <textarea
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="输入 # 切换环节, / 开启功能, @ 召唤智能体..."
                className="w-full min-h-[100px] max-h-[300px] p-4 pr-14 bg-gray-50 border border-gray-200 rounded-2xl text-[15px] focus:ring-2 focus:ring-cm-blue/10 focus:border-cm-blue/30 outline-none transition-all resize-none"
              />
              <button 
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className={cn(
                  "absolute right-3 bottom-3 p-2.5 rounded-xl transition-all",
                  inputValue.trim() ? "bg-cm-blue text-white shadow-lg shadow-cm-blue/20" : "bg-gray-200 text-gray-400 cursor-not-allowed"
                )}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-2 text-[11px] text-gray-400 text-center">
              AI 助手可能会产生错误信息，请核实关键内容。
            </p>
          </div>
        </div>
      </main>

      {/* Right Sidebar: Requirement Management */}
      <aside className="w-96 flex-shrink-0 border-l border-gray-200 bg-gray-50 flex flex-col">
        <div className="h-16 border-b border-gray-200 bg-white flex items-center px-6 gap-4">
          <button className="flex-1 py-2 text-sm font-semibold border-b-2 border-cm-blue text-cm-blue">
            需求文档
          </button>
          <button className="flex-1 py-2 text-sm font-semibold text-gray-400 hover:text-gray-600">
            审批流程
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Document Preview */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cm-blue" />
                <span className="text-sm font-semibold truncate max-w-[180px]">{MOCK_DOC.title}</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full font-medium">
                审批中
              </span>
            </div>
            <div className="p-6 prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-sm text-gray-600 leading-relaxed font-mono">
                {MOCK_DOC.content}
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50/30 flex justify-end">
              <button className="text-xs font-medium text-cm-blue hover:underline flex items-center gap-1">
                查看完整文档 <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Workflow Status */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Workflow className="w-3.5 h-3.5" />
              当前审批进度
            </h3>
            <div className="space-y-0 relative">
              <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-200" />
              
              {[
                { label: '需求提出', user: '张三', status: 'Completed', time: '2024-03-20' },
                { label: '需求分析', user: '李四', status: 'Completed', time: '2024-03-21' },
                { label: '需求评审', user: '王五', status: 'Current', time: '进行中' },
                { label: '需求定稿', user: '赵六', status: 'Pending', time: '-' },
              ].map((step, i) => (
                <div key={i} className="relative pl-8 pb-6 last:pb-0">
                  <div className={cn(
                    "absolute left-0 top-1 w-6 h-6 rounded-full border-4 border-gray-50 flex items-center justify-center z-10",
                    step.status === 'Completed' ? "bg-emerald-500" : 
                    step.status === 'Current' ? "bg-cm-blue animate-pulse" : "bg-gray-300"
                  )}>
                    {step.status === 'Completed' && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex flex-col">
                    <span className={cn(
                      "text-sm font-medium",
                      step.status === 'Current' ? "text-cm-blue" : "text-gray-700"
                    )}>
                      {step.label}
                    </span>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-xs text-gray-400">{step.user}</span>
                      <span className="text-[10px] text-gray-400">{step.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button className="flex flex-col items-center justify-center p-4 bg-white border border-gray-200 rounded-2xl hover:border-cm-blue hover:bg-cm-blue/5 transition-all group">
              <LayoutDashboard className="w-6 h-6 text-gray-400 group-hover:text-cm-blue mb-2" />
              <span className="text-xs font-medium text-gray-600">看板视图</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 bg-white border border-gray-200 rounded-2xl hover:border-cm-blue hover:bg-cm-blue/5 transition-all group">
              <Filter className="w-6 h-6 text-gray-400 group-hover:text-cm-blue mb-2" />
              <span className="text-xs font-medium text-gray-600">版本管理</span>
            </button>
          </div>
        </div>
      </aside>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
      `}</style>
    </div>
  );
}
