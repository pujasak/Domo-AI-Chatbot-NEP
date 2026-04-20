/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  User, 
  ChevronDown, 
  BookOpen, 
  GraduationCap,
  FileText,
  Loader2,
  Library,
  Info
} from 'lucide-react';
import { handleRagChat } from './services/domoService';
import { cn } from './lib/utils';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  timestamp: Date;
}

const DEFAULT_FILESET_ID = 'b15cb0b2-a58d-40de-a917-2fd4d2d68fe5';

const FILESETS = [
  { id: DEFAULT_FILESET_ID, name: 'National Education Policy' },
  { id: 'implementation-guidelines', name: 'Implementation Guidelines' },
  { id: 'curriculum-framework', name: 'Curriculum Framework' },
  { id: 'higher-education-reforms', name: 'Higher Education Reforms' },
];

const AcademicIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c3 3 9 3 12 0v-5" />
  </svg>
);

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Welcome. I am your National Education Policy (NEP) assistant. How can I help you understand the policy framework today?",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFileSet, setSelectedFileSet] = useState(FILESETS[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await handleRagChat(input, selectedFileSet.id);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.text,
        sources: result.sources,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] text-[#1E293B] font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-[#1E3A8A] text-white p-4 flex items-center justify-between shadow-md z-10">
        <div className="flex items-center gap-3">
          <div className="bg-[#F59E0B] p-2 rounded-lg shadow-lg">
            <GraduationCap className="w-6 h-6 text-[#1E3A8A]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">NEP Assistant</h1>
            <p className="text-xs text-white/70">Policy Knowledge Base</p>
          </div>
        </div>

        <div className="relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors px-3 py-2 rounded-lg text-sm font-medium border border-white/10"
          >
            <Library className="w-4 h-4 text-[#F59E0B]" />
            <span className="hidden sm:inline">{selectedFileSet.name}</span>
            <ChevronDown className={cn("w-4 h-4 transition-transform", isDropdownOpen && "rotate-180")} />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl overflow-hidden z-50 border border-gray-200"
              >
                <div className="p-2">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 px-3 py-2">Select Resource</p>
                  {FILESETS.map((fs) => (
                    <button
                      key={fs.id}
                      onClick={() => {
                        setSelectedFileSet(fs);
                        setIsDropdownOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors mb-1",
                        selectedFileSet.id === fs.id 
                          ? "bg-[#1E3A8A] text-white" 
                          : "text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      {fs.name}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4",
                message.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm border",
                message.role === 'user' ? "bg-[#1E3A8A] border-[#1E3A8A]" : "bg-white border-gray-200"
              )}>
                {message.role === 'user' ? (
                  <User className="w-5 h-5 text-white" />
                ) : (
                  <Bot className="w-5 h-5 text-[#1E3A8A]" />
                )}
              </div>

              <div className={cn(
                "max-w-[85%] p-5 rounded-2xl shadow-sm border",
                message.role === 'user' 
                  ? "bg-white text-[#1E293B] border-gray-200 rounded-tr-none" 
                  : "bg-white text-[#1E293B] border-gray-200 rounded-tl-none"
              )}>
                <div className="prose prose-slate max-w-none text-inherit prose-headings:text-[#1E3A8A]">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
                
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="w-3 h-3 text-[#F59E0B]" />
                      <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Policy References</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {message.sources.map((source, i) => (
                        <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md border border-slate-200 flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {source.split('/').pop()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                <p className="text-[10px] text-gray-400 mt-3 text-right font-medium">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
          
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-[#1E3A8A]" />
              </div>
              <div className="bg-white border border-gray-200 p-5 rounded-2xl rounded-tl-none flex items-center gap-3">
                <div className="flex space-x-1">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-[#F59E0B] rounded-full" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-[#F59E0B] rounded-full" />
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-[#F59E0B] rounded-full" />
                </div>
                <span className="text-sm text-gray-500 font-medium">Analyzing Policy Documents...</span>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-6 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about NEP 2020 reforms, curriculum, or implementation..."
              className="w-full bg-slate-50 border border-gray-200 rounded-2xl py-4 pl-6 pr-16 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] transition-all placeholder:text-gray-400 text-[#1E293B]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-xl transition-all",
                input.trim() && !isLoading 
                  ? "bg-[#1E3A8A] text-white hover:bg-[#1E40AF] shadow-lg" 
                  : "bg-gray-100 text-gray-300 cursor-not-allowed"
              )}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <div className="flex items-center justify-center gap-4 mt-4">
            <div className="h-px bg-gray-100 flex-1" />
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
              Official Policy Knowledge Interface
            </p>
            <div className="h-px bg-gray-100 flex-1" />
          </div>
        </div>
      </footer>

      {/* Background Academic Patterns */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]">
        <motion.div
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, 0]
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 left-10"
        >
          <AcademicIcon className="w-64 h-64 text-[#1E3A8A]" />
        </motion.div>
        <motion.div
          animate={{
            y: [0, 20, 0],
            rotate: [0, -5, 0]
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute bottom-20 right-10"
        >
          <BookOpen className="w-80 h-80 text-[#1E3A8A]" />
        </motion.div>
      </div>
    </div>
  );
}
