import React, { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { MessageSquare, X, Send, Sparkles, Loader2 } from "lucide-react";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

interface Message {
  id: string;
  role: "user" | "model";
  text: string;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      text: "Hello pet parent! I'm your PetPulse AI Assistant. Ask me anything about your pet's emotions, anxiety patterns, behavior, training, or wellness metrics!",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const systemInstruction = 
        "You are PetPulse AI Assistant, an advanced behavioral and wellness telemetry companion chatbot for pet owners. " +
        "Help owners understand their dog or cat's emotions, anxiety levels, health trends, and vocal analysis. " +
        "Keep answers concise, insightful, empathetic, and professional. State that you complement, not replace, real veterinary care.";

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [...messages, userMessage].map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        })),
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      const replyText = response.text || "I couldn't process that telemetry data point. Please try again.";
      
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "model", text: replyText },
      ]);
    } catch (error) {
      console.error("Gemini API Error:", error);
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "model", text: "Connection error. Please check your network or configuration." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans text-white pointer-events-auto">
      {isOpen && (
        <div className="w-[90vw] sm:w-[400px] h-[500px] bg-[#0E0E15] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col mb-4 transition-all duration-300 transform translate-y-0 scale-100">
          {/* Chat Window Header */}
          <div 
            className="p-4 flex items-center justify-between border-b border-white/5 text-white"
            style={{ background: "linear-gradient(to bottom right, var(--theme-color-subtle), rgba(0,0,0,0.4))" }}
          >
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-white/5 text-white">
                <Sparkles className="w-4 h-4" style={{ color: "var(--theme-color)" }} />
              </div>
              <div>
                <h4 className="text-xs font-bold">PetPulse AI Assistant</h4>
                <span className="text-[9px] text-gray-400 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> TELEMETRY ANALYST
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition-all bg-white/5 hover:bg-white/10 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Message Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-white/10 text-white border border-white/10"
                      : "bg-[#14141F] text-gray-300 border border-white/5"
                  }`}
                  style={msg.role === "user" ? { borderColor: "var(--theme-glow-vibrant)" } : {}}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[#14141F] border border-white/5 rounded-2xl px-4 py-2.5 text-xs text-gray-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: "var(--theme-color)" }} />
                  Analyzing behavior telemetry...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 bg-[#0A0A0F] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about vitals, anxiety or triggers..."
              className="flex-1 h-10 bg-white/5 border border-white/10 rounded-xl px-4 text-xs text-white focus:outline-none focus:border-[var(--theme-color)] transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              style={{
                backgroundColor: "var(--theme-color)",
                color: "var(--theme-text-color)",
              }}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Action Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 px-5 rounded-full font-bold text-xs tracking-wide shadow-xl flex items-center gap-2 border cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200"
        style={{
          backgroundColor: "var(--theme-color)",
          color: "var(--theme-text-color)",
          borderColor: "var(--theme-color)",
          boxShadow: "0 4px 20px var(--theme-glow-vibrant)",
        }}
      >
        <MessageSquare className="w-4 h-4" />
        <span>Ask PetPulse AI</span>
      </button>
    </div>
  );
}
