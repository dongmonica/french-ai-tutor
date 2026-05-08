import { motion } from "motion/react";
import { Search, BookOpen, PenTool, MessageSquare, GraduationCap, ChevronRight, CheckCircle2, XCircle, Volume2 } from "lucide-react";
import { useState, useEffect } from "react";
import { CEFRLevel, AppView, WordInfo, ExerciseSet } from "./types";
import { geminiService } from "./services/geminiService";
import ReactMarkdown from "react-markdown";

export default function App() {
  const [level, setLevel] = useState<CEFRLevel>('A1');
  const [view, setView] = useState<AppView>('home');
  const [loading, setLoading] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [wordInfo, setWordInfo] = useState<WordInfo | null>(null);
  
  // Practice state
  const [exerciseSet, setExerciseSet] = useState<ExerciseSet | null>(null);
  
  // Chat state
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [chatInput, setChatInput] = useState("");

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    window.speechSynthesis.cancel(); // 停止之前的播放
    window.speechSynthesis.speak(utterance);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setView('search');
    try {
      const info = await geminiService.lookupWord(searchQuery, level);
      setWordInfo(info);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadExercises = async () => {
    setLoading(true);
    setView('practice');
    try {
      const set = await geminiService.generateExercises(level);
      setExerciseSet(set);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput("");
    const newHistory = [...chatHistory, { role: 'user' as const, content: userMsg }];
    setChatHistory(newHistory);
    
    try {
      const response = await geminiService.chatWithTutor(userMsg, chatHistory, level);
      setChatHistory([...newHistory, { role: 'model' as const, content: response }]);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-[#e5e1da] sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setView('home')}
            id="app-logo"
          >
            <div className="w-8 h-8 bg-[#5A5A40] rounded-lg flex items-center justify-center text-white font-serif font-bold italic">
              F
            </div>
            <h1 className="font-serif text-xl font-bold tracking-tight hidden sm:block">Salut! AI Tutor</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex bg-[#f5f2ed] rounded-full p-1 border border-[#e5e1da]">
              {(['A1', 'A2', 'B1', 'B2'] as CEFRLevel[]).map((lv) => (
                <button
                  key={lv}
                  onClick={() => setLevel(lv)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-all ${
                    level === lv 
                      ? 'bg-white text-[#5A5A40] shadow-sm' 
                      : 'text-[#8c8882] hover:text-[#5A5A40]'
                  }`}
                  id={`level-btn-${lv}`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {view === 'home' && (
          <div className="space-y-12 py-8">
            <section className="text-center space-y-4">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl sm:text-5xl font-serif font-bold text-[#5A5A40]"
              >
                Bienvenue! 開始你的法文之旅
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-[#8c8882] text-lg max-w-2xl mx-auto"
              >
                在這裡，AI 老師會陪伴你從零開始，或是更進一步提升法文實力。
                選擇你的程度，現在就開始探索吧！
              </motion.p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { 
                  id: 'card-search',
                  title: '單字查詢', 
                  desc: '深入了解單字用法、發音與例句', 
                  icon: Search, 
                  action: () => setView('search'),
                  color: 'bg-blue-50 text-blue-600'
                },
                { 
                  id: 'card-practice',
                  title: '主題練習', 
                  desc: '挑戰選擇、填空、翻譯等多元題型', 
                  icon: PenTool, 
                  action: loadExercises,
                  color: 'bg-orange-50 text-orange-600'
                },
                { 
                  id: 'card-chat',
                  title: 'AI 導師', 
                  desc: '隨時提問，獲得專業解說與口語建議', 
                  icon: MessageSquare, 
                  action: () => setView('chat'),
                  color: 'bg-green-50 text-green-600'
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.title}
                  id={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                  whileHover={{ y: -5 }}
                  onClick={item.action}
                  className="bg-white p-8 rounded-[32px] border border-[#e5e1da] shadow-sm hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <item.icon size={24} />
                  </div>
                  <h3 className="font-serif text-2xl font-bold mb-2">{item.title}</h3>
                  <p className="text-[#8c8882] text-sm leading-relaxed mb-6">{item.desc}</p>
                  <div className="flex items-center text-[#5A5A40] font-semibold text-sm">
                    開始探索 <ChevronRight size={16} />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {view === 'search' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="輸入法文單字，例如：Liberté"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border-2 border-[#e5e1da] rounded-2xl px-12 py-4 focus:border-[#5A5A40] outline-none transition-colors font-serif text-xl shadow-sm"
                id="search-input"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8c8882]" size={20} />
              <button 
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-[#5A5A40] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#4d4d38] transition-colors"
                id="search-button"
              >
                查詢
              </button>
            </form>

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-12 h-12 border-4 border-[#5A5A40]/20 border-t-[#5A5A40] rounded-full animate-spin"></div>
                <p className="text-[#8c8882] animate-pulse">正在為您準備學習內容...</p>
              </div>
            )}

            {!loading && wordInfo && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
                id="word-info-display"
              >
                <div className="bg-white p-8 rounded-[32px] border border-[#e5e1da] shadow-sm">
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <h2 className="text-4xl font-serif font-bold text-[#5A5A40]">{wordInfo.word}</h2>
                    <button 
                      onClick={() => speak(wordInfo.word)}
                      className="p-2 hover:bg-[#f5f2ed] rounded-full text-[#5A5A40] transition-colors"
                      title="發音"
                    >
                      <Volume2 size={24} />
                    </button>
                    <span className="text-[#8c8882] text-lg font-serif italic mb-1">[{wordInfo.pronunciation}]</span>
                    <span className="bg-[#f5f2ed] px-3 py-1 rounded-full text-xs font-bold text-[#5A5A40] uppercase mb-1 border border-[#e5e1da]">
                      {wordInfo.level}
                    </span>
                  </div>
                  <div className="space-y-2 mb-8">
                    <div className="flex items-center gap-2 text-sm text-blue-600 font-semibold mb-1">
                      <BookOpen size={16} /> {wordInfo.partOfSpeech}
                    </div>
                    <p className="text-xl text-[#2c2c2c]">{wordInfo.meaning}</p>
                  </div>

                  <div className="space-y-6 border-t border-[#e5e1da] pt-8">
                    <h3 className="font-serif text-lg font-bold">常見用法與例句</h3>
                    <div className="grid gap-4">
                      {wordInfo.examples.map((ex, i) => (
                        <div key={i} className="bg-[#fcfbf9] p-4 rounded-2xl border border-[#f5f2ed] flex items-start justify-between group">
                          <div>
                            <p className="font-medium text-[#2c2c2c] mb-1 italic">「 {ex.french} 」</p>
                            <p className="text-sm text-[#8c8882]">{ex.chinese}</p>
                          </div>
                          <button 
                            onClick={() => speak(ex.french)}
                            className="p-2 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#f5f2ed] rounded-lg text-[#5A5A40] transition-all"
                            title="朗讀例句"
                          >
                            <Volume2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mini Quiz */}
                <div className="bg-[#fcfbf9] p-8 rounded-[32px] border border-dashed border-[#e5e1da]">
                  <h3 className="font-serif text-xl font-bold mb-6 flex items-center gap-2">
                    <GraduationCap className="text-orange-500" /> 快速檢測
                  </h3>
                  <div className="space-y-6">
                    <p className="text-[#2c2c2c] text-lg">Q: {wordInfo.miniQuiz.question}</p>
                    <QuizInterface quiz={wordInfo.miniQuiz} />
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {view === 'practice' && (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-serif font-bold text-[#5A5A40]">今日練習題</h2>
              <button 
                onClick={loadExercises}
                className="text-[#8c8882] hover:text-[#5A5A40] text-sm flex items-center gap-1 transition-colors"
                id="refresh-exercises"
              >
                換一組題目
              </button>
            </div>

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-12 h-12 border-4 border-[#5A5A40]/20 border-t-[#5A5A40] rounded-full animate-spin"></div>
                <p className="text-[#8c8882]">正在產生客製化題目...</p>
              </div>
            )}

            {!loading && exerciseSet && (
              <div className="space-y-8" id="exercise-list">
                {exerciseSet.questions.map((q, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-8 rounded-[32px] border border-[#e5e1da] shadow-sm relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1 bg-[#5A5A40] h-full" />
                    <div className="flex items-center gap-2 text-xs font-bold text-[#8c8882] uppercase mb-4 tracking-widest">
                      Question {i + 1} • {q.type === 'multiple-choice' ? '選擇題' : q.type === 'fill-in-the-blank' ? '填空題' : q.type === 'translation' ? '翻譯題' : '動詞變位'}
                    </div>
                    <p className="text-lg text-[#2c2c2c] mb-6">{q.question}</p>
                    <QuizInterface quiz={q} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'chat' && (
          <div className="max-w-3xl mx-auto h-[70vh] flex flex-col bg-white border border-[#e5e1da] rounded-[32px] overflow-hidden shadow-sm">
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#fcfbf9]">
              {chatHistory.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="w-16 h-16 bg-[#f5f2ed] rounded-full flex items-center justify-center text-[#5A5A40]">
                    <MessageSquare size={32} />
                  </div>
                  <h3 className="font-serif text-xl font-bold">與你的專屬法文導師對話</h3>
                  <p className="text-[#8c8882] text-sm">
                    你可以詢問語法問題、要求更多的例句，或者是進行簡單的法文對話練習。<br/>
                    目前教學程度預設為：<span className="font-bold text-[#5A5A40]">{level}</span>
                  </p>
                </div>
              )}
              {chatHistory.map((chat, i) => (
                <div 
                  key={i} 
                  className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-2xl ${
                    chat.role === 'user' 
                      ? 'bg-[#5A5A40] text-white rounded-tr-none' 
                      : 'bg-[#f5f2ed] border border-[#e5e1da] text-[#2c2c2c] rounded-tl-none'
                  }`}>
                    <div className="markdown-body">
                      <ReactMarkdown>{chat.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-[#e5e1da] flex gap-2">
              <input
                type="text"
                placeholder="用中文或法文提問..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-[#f5f2ed] border border-[#e5e1da] rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/10 transition-all font-sans"
                id="chat-input"
              />
              <button 
                type="submit"
                disabled={!chatInput.trim()}
                className="bg-[#5A5A40] text-white p-2 rounded-xl disabled:opacity-50 hover:bg-[#4d4d38] transition-colors"
                id="send-chat"
              >
                <ChevronRight />
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Footer / Nav Rail on small screens */}
      {view !== 'home' && (
        <nav className="sm:hidden fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-md border border-[#e5e1da] rounded-full px-6 py-3 shadow-lg z-50 flex gap-8 items-center">
          <NavItem icon={Search} active={view === 'search'} onClick={() => setView('search')} />
          <NavItem icon={PenTool} active={view === 'practice'} onClick={loadExercises} />
          <NavItem icon={MessageSquare} active={view === 'chat'} onClick={() => setView('chat')} />
        </nav>
      )}
    </div>
  );
}

function NavItem({ icon: Icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`p-2 rounded-full transition-all ${active ? 'bg-[#5A5A40] text-white' : 'text-[#8c8882]'}`}
    >
      <Icon size={20} />
    </button>
  );
}

function QuizInterface({ quiz }: { quiz: any }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const isCorrect = selected === quiz.answer || (quiz.options && selected === quiz.options[quiz.options.indexOf(quiz.answer)]);

  return (
    <div className="space-y-4">
      {quiz.options && (
        <div className="grid gap-2">
          {quiz.options.map((opt: string) => (
            <button
              key={opt}
              disabled={showAnswer}
              onClick={() => setSelected(opt)}
              className={`w-full text-left px-5 py-3 rounded-xl border-2 transition-all ${
                selected === opt 
                  ? 'border-[#5A5A40] bg-[#5A5A40]/5' 
                  : 'border-[#f5f2ed] hover:border-[#e5e1da]'
              } ${showAnswer && opt === quiz.answer ? 'border-green-500 bg-green-50' : ''}`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
      
      {!quiz.options && !showAnswer && (
        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="請輸入答案..."
            className="w-full bg-white border-2 border-[#f5f2ed] rounded-xl px-5 py-3 focus:border-[#5A5A40] outline-none"
            onChange={(e) => setSelected(e.target.value)}
          />
        </div>
      )}

      {!showAnswer ? (
        <button
          onClick={() => setShowAnswer(true)}
          disabled={!selected}
          className="w-full py-3 bg-[#f5f2ed] text-[#5A5A40] font-bold rounded-xl hover:bg-[#e5e1da] transition-colors disabled:opacity-50"
        >
          查看答案
        </button>
      ) : (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white rounded-2xl border border-[#e5e1da] p-6 space-y-3"
        >
          <div className="flex items-center gap-2 font-bold mb-1">
            {selected === quiz.answer ? (
              <><CheckCircle2 className="text-green-500" size={18} /> <span className="text-green-600">答對了！ Très bien!</span></>
            ) : (
              <><XCircle className="text-red-500" size={18} /> <span className="text-red-600">正確答案：{quiz.answer}</span></>
            )}
          </div>
          <div className="text-sm text-[#8c8882] leading-relaxed italic">
            解析：{quiz.explanation}
          </div>
        </motion.div>
      )}
    </div>
  );
}
