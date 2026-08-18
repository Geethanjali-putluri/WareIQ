'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useWarehouse } from '@/context/WarehouseContext';
import {
  Bot,
  User,
  Send,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap,
  Boxes,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { generateAssistantResponse, AssistantAnswer } from '@/lib/assistant-logic';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  answerData?: AssistantAnswer;
  timestamp: string;
}

let messageCounter = 1000;
function getNextMessageId(prefix: string): string {
  messageCounter += 1;
  return `${prefix}-${messageCounter}`;
}

export function AiAssistantView() {
  const {
    products,
    orders,
    exceptions,
    bottlenecks,
    alerts,
    reorderRecommendations,
    setActiveTab
  } = useWarehouse();

  const suggestedQuestions = [
    'Which orders are most at risk?',
    'What should I prioritize right now?',
    'Which products need reordering?',
    'Where is the biggest bottleneck?',
    'Why is Order #104 at risk?',
    'What exceptions need immediate attention?'
  ];

  const initialAnswer = generateAssistantResponse('What should I prioritize right now?', {
    orders,
    products,
    exceptions,
    bottlenecks,
    alerts,
    reorderRecommendations
  });

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Hello! I am **WareIQ Intelligence**, your real-time warehouse operational assistant. I monitor current inventory levels, order queues, fulfillment bottlenecks, and exceptions. How can I help you today?`,
      answerData: initialAnswer,
      timestamp: 'Just now'
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleAskQuestion = (questionText: string) => {
    if (!questionText.trim() || isTyping) return;

    const userMessage: Message = {
      id: getNextMessageId('user'),
      sender: 'user',
      text: questionText,
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Fast deterministic answering connected to decision engine state
    setTimeout(() => {
      const response = generateAssistantResponse(questionText, {
        orders,
        products,
        exceptions,
        bottlenecks,
        alerts,
        reorderRecommendations
      });

      const botMessage: Message = {
        id: getNextMessageId('bot'),
        sender: 'assistant',
        text: response.body,
        answerData: response,
        timestamp: 'Just now'
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAskQuestion(inputValue);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'assistant',
        text: `Chat reset. Ask any question regarding live orders, inventory allocations, active bottlenecks, or exceptions.`,
        timestamp: 'Just now'
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-130px)] max-h-[900px] rounded-2xl border border-white/10 bg-[#0F1219] shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-[#0F1219]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-md">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight">WareIQ Intelligence</h1>
              <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                Deterministic Assistant
              </span>
            </div>
            <p className="text-xs text-gray-400">Ask questions about your warehouse operations.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 text-xs text-gray-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="Reset conversation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Main Chat Conversation Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-3.5 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                  isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message Bubble */}
              <div className="flex-1 space-y-2">
                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-tr-none font-medium'
                      : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-none'
                  }`}
                >
                  {msg.answerData?.headline && !isUser && (
                    <h4 className="text-sm sm:text-base font-bold text-white mb-2 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-blue-400 shrink-0" />
                      <span>{msg.answerData.headline}</span>
                    </h4>
                  )}

                  <div className="whitespace-pre-line text-xs sm:text-sm text-gray-200">
                    {msg.text}
                  </div>

                  {/* Telemetry data points if available */}
                  {msg.answerData?.dataPoints && msg.answerData.dataPoints.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-white/10">
                      {msg.answerData.dataPoints.map((dp, i) => (
                        <div key={i} className="bg-[#0F1219] p-2.5 rounded-lg border border-white/5">
                          <span className="text-[10px] uppercase font-semibold text-gray-400 block">{dp.label}</span>
                          <span className={`text-xs font-bold ${dp.color || 'text-white'} block mt-0.5`}>{dp.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Action Link Button */}
                  {msg.answerData?.actionLink && (
                    <div className="mt-4 pt-3 border-t border-white/10 flex justify-end">
                      <button
                        onClick={() => setActiveTab(msg.answerData!.actionLink!.tab)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition shadow-md cursor-pointer active:scale-95"
                      >
                        <span>{msg.answerData.actionLink.label}</span>
                      </button>
                    </div>
                  )}
                </div>
                <div className={`text-[10px] text-gray-500 px-1 ${isUser ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex gap-3 max-w-md">
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4" />
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Suggested Questions Section */}
      <div className="border-t border-white/10 bg-[#080B11]/90 p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-3.5 w-3.5 text-blue-400" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Suggested Questions</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAskQuestion(q)}
              className="text-xs bg-[#0F1219] hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 rounded-lg px-3 py-1.5 transition text-left cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              <span>{q}</span>
              <ArrowRight className="h-3 w-3 text-blue-400 shrink-0" />
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask anything about orders, inventory, bottlenecks, or exceptions..."
            className="flex-1 bg-[#0F1219] border border-white/10 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer shadow-md"
          >
            <span>Send</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
