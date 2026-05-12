import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlinePaperAirplane, HiOutlineXMark } from 'react-icons/hi2';
import API from '../../api/axios';

const AIAssistant = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      role: 'ai', 
      content: "👋 Hi! I'm **Structify AI** — your smart productivity assistant.\n\nI can:\n📊 Analyze your tasks & productivity\n🎯 Recommend what to work on next\n💡 Give personalized tips\n💬 Chat about anything\n\nTry: *\"What should I work on?\"* or *\"Give me a productivity tip!\"*" 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Extract workspace ID from URL (if on a workspace page)
  const workspaceMatch = location.pathname.match(/\/workspace\/([^/]+)/);
  const workspaceId = workspaceMatch ? workspaceMatch[1] : null;

  useEffect(() => { 
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const { data } = await API.post('/ai/chat', {
        message: userMessage,
        workspace: workspaceId,
        history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
      });

      setMessages(prev => [...prev, { role: 'ai', content: data.data.message }]);
    } catch (error) {
      // If API fails, use local fallback
      setMessages(prev => [...prev, { role: 'ai', content: getFallbackResponse(userMessage) }]);
    } finally {
      setLoading(false);
    }
  };

  const getFallbackResponse = (msg) => {
    const lower = msg.toLowerCase();
    if (/hello|hi|hey/i.test(lower)) return "Hello! 👋 How can I help you today?";
    if (/how are you/i.test(lower)) return "I'm doing great! Ready to help! 🚀";
    if (/thank/i.test(lower)) return "You're welcome! 😊";
    if (/joke/i.test(lower)) return "Why do programmers prefer dark mode? Because light attracts bugs! 🐛😂";
    if (/who are you/i.test(lower)) return "I'm Structify AI, your productivity assistant! I can analyze tasks, suggest priorities, and help you stay organized.";
    if (/tip|advice/i.test(lower)) return "💡 **Productivity Tip:** Try the **2-Minute Rule** — if a task takes less than 2 minutes, do it immediately instead of adding it to your list!";
    if (/weather/i.test(lower)) return `🌤️ Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}. A perfect day to be productive!`;
    return `I'm here to help! Try asking:\n• "Show my tasks"\n• "What should I prioritize?"\n• "Give me a tip"\n• "Tell me a joke"\n\nWhat would you like?`;
  };

  return (
    <>
      {/* Floating AI Button - MORE VISIBLE */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-6 right-6 z-40 group"
        title="AI Assistant"
      >
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-full bg-purple-400 animate-ping opacity-30" />
        
        {/* Button */}
        <span className={`
          relative flex items-center gap-2 px-5 py-3.5 rounded-full shadow-2xl
          bg-gradient-to-r from-purple-500 to-indigo-600 text-white
          hover:from-purple-600 hover:to-indigo-700
          transition-all duration-300
        `}>
          {isOpen ? (
            <HiOutlineXMark className="w-5 h-5" />
          ) : (
            <>
              <span className="text-xl">🤖</span>
              <span className="text-sm font-medium hidden sm:inline">AI Assistant</span>
            </>
          )}
        </span>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-[350px] sm:w-[400px] max-h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-40 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-purple-500 to-indigo-600 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🤖</span>
                  <div>
                    <h3 className="text-white font-semibold text-sm">Structify AI</h3>
                    <p className="text-white/70 text-xs">
                      {workspaceId ? 'Analyzing your workspace...' : 'General Assistant'}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <HiOutlineXMark className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[300px] max-h-[400px]">
              {messages.map((msg, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'ai' && (
                    <span className="text-lg mr-1 mt-1">🤖</span>
                  )}
                  <div 
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-line ${
                      msg.role === 'user' 
                        ? 'bg-purple-500 text-white rounded-br-md' 
                        : 'bg-gray-100 text-gray-700 rounded-bl-md'
                    }`}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-sm text-gray-400 pl-2"
                >
                  <span className="text-lg">🤖</span>
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick suggestions */}
            <div className="px-4 py-2 border-t border-gray-100 flex gap-2 overflow-x-auto flex-shrink-0">
              {['📊 Show insights', '🎯 What to work on?', '💡 Give me a tip', '😄 Tell a joke'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInput(suggestion);
                  }}
                  className="px-3 py-1.5 text-xs rounded-full bg-gray-100 hover:bg-purple-100 hover:text-purple-700 text-gray-600 whitespace-nowrap transition-colors flex-shrink-0"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-100 flex-shrink-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && input.trim() && handleSend()}
                  placeholder="Ask anything..."
                  disabled={loading}
                  className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-400 focus:border-transparent outline-none disabled:opacity-50"
                  autoFocus
                />
                <button 
                  onClick={handleSend} 
                  disabled={!input.trim() || loading} 
                  className="p-2.5 rounded-xl bg-purple-500 text-white disabled:opacity-40 hover:bg-purple-600 transition-colors"
                >
                  <HiOutlinePaperAirplane className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;