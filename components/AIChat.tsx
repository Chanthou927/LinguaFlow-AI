import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage, analyzeAudio } from '../services/gemini';
import { ChatMessage } from '../types';
import { Mic, Send, Bot, User, Volume2, Loader2, X } from 'lucide-react';
import { startRecording, blobToBase64 } from '../utils/audio';

export const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hi there! I'm your English tutor. What would you like to talk about today?", timestamp: Date.now() }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text: string, audioUrl?: string) => {
    if (!text.trim() && !audioUrl) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: Date.now(),
      audioUrl
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      // Prepare history for the API
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      history.push({ role: 'user', parts: [{ text }] });

      const responseText = await sendChatMessage(history, text);

      const newAiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, newAiMsg]);
    } catch (error) {
      console.error(error);
      // Fallback error message
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Sorry, I'm having trouble connecting right now. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const startVoiceRecording = async () => {
    try {
      const recorder = await startRecording();
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' }); // Use wav or webm
        const audioUrl = URL.createObjectURL(audioBlob);
        const base64 = await blobToBase64(audioBlob);

        // Temporary message showing we are analyzing audio
        setIsTyping(true);
        try {
            const transcriptionAndFeedback = await analyzeAudio(base64);
            handleSend(transcriptionAndFeedback, audioUrl);
        } catch(e) {
            console.error(e);
            setIsTyping(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error("Error starting microphone:", e);
      alert("Could not access microphone.");
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-3xl mx-auto bg-white rounded-t-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex items-center gap-3 text-white shadow-md z-10">
        <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
            <Bot className="w-6 h-6" />
        </div>
        <div>
            <h2 className="font-bold text-lg leading-tight">AI Tutor</h2>
            <p className="text-xs text-blue-100">Online • Conversation Practice</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[80%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-indigo-100' : 'bg-blue-100'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-indigo-600" /> : <Bot className="w-5 h-5 text-blue-600" />}
              </div>
              
              <div className={`p-4 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
              }`}>
                {msg.audioUrl && (
                    <div className="mb-2 p-2 bg-black/10 rounded-lg flex items-center gap-2">
                        <Volume2 className="w-4 h-4" />
                        <span className="text-xs uppercase font-bold tracking-wider">Audio Input</span>
                    </div>
                )}
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex w-full justify-start">
             <div className="flex max-w-[80%] gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-blue-600" />
                </div>
                <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm flex gap-2 items-center">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
        {isRecording ? (
            <div className="flex flex-col items-center justify-center py-4 gap-3">
                <div className="w-16 h-16 rounded-full bg-red-50 border-4 border-red-100 flex items-center justify-center animate-pulse">
                    <Mic className="w-8 h-8 text-red-500" />
                </div>
                <p className="text-slate-600 font-medium">Listening...</p>
                <button 
                    onClick={stopVoiceRecording}
                    className="px-6 py-2 bg-slate-800 text-white rounded-full text-sm font-bold hover:bg-slate-700 transition-colors"
                >
                    Stop & Send
                </button>
            </div>
        ) : (
            <div className="flex gap-2">
                <button
                    onClick={startVoiceRecording}
                    className="p-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors flex-shrink-0"
                    title="Hold to record (Click for now)"
                >
                    <Mic className="w-6 h-6" />
                </button>
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend(inputText)}
                    placeholder="Type a message..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                    onClick={() => handleSend(inputText)}
                    disabled={!inputText.trim()}
                    className={`p-3 rounded-xl transition-all flex-shrink-0 ${
                        inputText.trim() 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' 
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                >
                    <Send className="w-5 h-5" />
                </button>
            </div>
        )}
      </div>
    </div>
  );
};