import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, HelpCircle, ArrowRight } from "lucide-react";
import { UserProfile } from "../types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AICoachProps {
  profile: UserProfile;
}

export default function AICoach({ profile }: AICoachProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello beautiful! 🌸 I am your personal BloomHer AI health coach, trained in clinical women's endocrinology, holistic nutrition, and PCOS management. Ask me anything about your symptoms, cravings, workouts, or recipes! How are you feeling today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sampleQuestions = [
    "Can I eat mango?",
    "Why am I craving sugar?",
    "Is banana good for PCOS?",
    "What exercise should I do?",
    "What should I eat during periods?",
    "Why am I gaining weight?"
  ];

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedHistory, profile })
      });
      const data = await response.json();
      if (response.ok) {
        setMessages(prev => [...prev, { role: "assistant", content: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: "I'm experiencing a small connection bump. Focus on keeping your hydration up while I retry!" }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: "assistant", content: "Apologies, sweet pea! I had a brief network timeout. Let's try again in a second!" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[520px] bg-white rounded-3xl border border-bloom-purple-light overflow-hidden shadow-xs animate-fadeIn">
      {/* Bot Header info */}
      <div className="p-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light border-b border-bloom-purple/20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 bg-white rounded-xl border border-bloom-pink flex items-center justify-center shadow-xs">
            <Bot className="w-5 h-5 text-bloom-pink-dark animate-bounce" />
          </div>
          <div>
            <span className="font-serif text-sm font-bold text-bloom-charcoal">BloomHer AI Coach</span>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span className="text-[9px] font-semibold text-bloom-charcoal/50 uppercase tracking-widest">Active & Ready</span>
            </div>
          </div>
        </div>
        <div className="text-xs font-bold text-bloom-pink-dark bg-white border border-bloom-pink/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> PCOS Expert
        </div>
      </div>

      {/* Messages Box */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => {
          const isBot = msg.role === "assistant";
          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 max-w-[85%] ${
                isBot ? "self-start mr-auto" : "self-end ml-auto flex-row-reverse"
              }`}
            >
              {/* Avatar circle */}
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                isBot 
                  ? "bg-bloom-pink-light border-bloom-pink text-bloom-pink-dark" 
                  : "bg-bloom-purple-light border-bloom-purple text-bloom-purple-dark"
              }`}>
                {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Msg bubble card */}
              <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                isBot 
                  ? "bg-bloom-lavender-light border border-bloom-purple-light text-bloom-charcoal shadow-2xs whitespace-pre-line" 
                  : "bg-linear-to-br from-bloom-pink-dark to-bloom-purple-dark text-white font-medium"
              }`}>
                {msg.content}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2.5 self-start mr-auto max-w-[85%]">
            <div className="w-8 h-8 rounded-lg bg-bloom-pink-light border border-bloom-pink text-bloom-pink-dark flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3 bg-bloom-lavender-light border border-bloom-purple-light rounded-2xl flex gap-1 items-center py-4 px-5">
              <span className="w-1.5 h-1.5 bg-bloom-pink-dark rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-bloom-pink-dark rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-bloom-pink-dark rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Recommended Clickable Questions Rail */}
      {messages.length < 3 && !loading && (
        <div className="px-4 py-2 bg-linear-to-b from-transparent to-bloom-lavender-light border-t border-bloom-purple/10">
          <span className="text-[9px] font-bold text-bloom-charcoal/50 uppercase tracking-widest flex items-center gap-1 mb-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-bloom-pink-dark" /> Tap to Ask Coach
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar scroll-smooth">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="shrink-0 px-3 py-1.5 bg-white hover:bg-bloom-pink-light/30 border border-bloom-purple/40 hover:border-bloom-pink rounded-xl text-[10px] font-semibold text-bloom-charcoal/80 transition-all flex items-center gap-1 cursor-pointer"
              >
                {q} <ArrowRight className="w-2.5 h-2.5 text-bloom-pink-dark" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="p-3 bg-white border-t border-bloom-purple-light flex gap-2 items-center"
      >
        <input
          id="chat-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about spearmint tea, acne swaps..."
          disabled={loading}
          className="flex-1 px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl text-xs text-bloom-charcoal focus:outline-none focus:ring-1 focus:ring-bloom-pink"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className={`p-3 rounded-xl transition-all cursor-pointer ${
            !input.trim() || loading
              ? "bg-bloom-purple-light/50 text-bloom-charcoal/20 cursor-not-allowed"
              : "bg-bloom-pink-dark hover:bg-opacity-90 active:scale-95 text-white shadow-md"
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
