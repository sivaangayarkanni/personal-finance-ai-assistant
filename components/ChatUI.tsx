"use client";
import { useEffect, useMemo, useState } from "react";
import { textGeneration } from "@huggingface/inference";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { useSpeechSynthesis } from "react-speech-kit";
import { Transaction, formatCurrency, getCategoryById } from "../types/transaction";

// Simple currency intent detection
function tryCurrencyIntent(text: string) {
  const match = text.match(/convert\s+(\d+(?:\.\d+)?)\s+(\w{3})\s+to\s+(\w{3})/i);
  if (match) {
    return { amount: parseFloat(match[1]), from: match[2].toUpperCase(), to: match[3].toUpperCase() };
  }
  return null;
}

// Fallback responses for common financial questions
function getFallbackResponse(text: string): string | null {
  const lowerText = text.toLowerCase();

  // Budgeting questions
  if (lowerText.includes('budget') || lowerText.includes('budgeting')) {
    return "💰 Here's how to create a budget: 1) Track your income and expenses for a month 2) Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings 3) Use apps like YNAB or Mint 4) Review and adjust monthly. For women, I recommend keeping an extra emergency fund due to potential career breaks.";
  }

  // Investment questions
  if (lowerText.includes('invest') || lowerText.includes('investment') || lowerText.includes('sip')) {
    return "📈 Investment tips for women: 1) Start with SIPs in diversified mutual funds 2) Invest at least 15% of income 3) Consider women-specific schemes like Mahila Bachat Gat 4) Build emergency fund first (6-12 months expenses) 5) Use Section 80C benefits. Start small but start early!";
  }

  // Government schemes
  if (lowerText.includes('government') || lowerText.includes('scheme') || lowerText.includes('mudra') || lowerText.includes('quota')) {
    return "🏛️ Key government schemes for women: 1) MUDRA loans up to ₹10 lakhs (priority for women) 2) Sukanya Samriddhi Yojana (8.2% returns) 3) PM Awas Yojana (joint ownership benefits) 4) 33% reservation in Panchayati Raj 5) 50% quota in SHG loans. Visit your nearest bank for applications!";
  }

  // Emergency fund
  if (lowerText.includes('emergency') || lowerText.includes('emergency fund')) {
    return "🚨 Emergency fund for women: Keep 6-12 months of expenses (higher than men due to potential career breaks). Store in: 1) High-yield savings account 2) Liquid mutual funds 3) Fixed deposits. Aim to build this before any other investments. Start with ₹1000/month if needed!";
  }

  // Salary negotiation
  if (lowerText.includes('salary') || lowerText.includes('negotiate') || lowerText.includes('raise')) {
    return "💼 Salary negotiation tips: 1) Research market rates on Glassdoor/PayScale 2) Document your achievements 3) Practice your pitch 4) Ask for the meeting at the right time 5) Consider total compensation, not just salary. Women often under-negotiate - be confident in your worth!";
  }

  // Savings
  if (lowerText.includes('save') || lowerText.includes('saving')) {
    return "💎 Smart saving strategies: 1) Automate savings on salary day 2) Use the 'pay yourself first' principle 3) Try the 52-week challenge 4) Open a separate savings account 5) Use women-specific schemes like Mahila Bachat Yojana. Even ₹500/month compounds to lakhs over time!";
  }

  // Transaction tracking
  if (lowerText.includes('track') || lowerText.includes('expense') || lowerText.includes('spending')) {
    return "📊 Track your expenses effectively: 1) Use our Transaction Tracker to log all income and expenses 2) Categorize spending to identify patterns 3) Set monthly budgets for each category 4) Review analytics weekly 5) Use the 50/30/20 rule as a guide. Start tracking today to take control of your finances!";
  }

  // Transaction analysis
  if (lowerText.includes('analyze') || lowerText.includes('analysis') || lowerText.includes('spending pattern')) {
    const transactions = getStoredTransactions();
    if (transactions.length > 0) {
      return analyzeTransactions(transactions);
    } else {
      return "📈 To analyze your spending patterns, start by adding transactions in our Transaction Tracker. Once you have some data, I can provide personalized insights about your spending habits, suggest budget optimizations, and help you identify areas for savings!";
    }
  }

  // Home loans
  if (lowerText.includes('home loan') || lowerText.includes('house') || lowerText.includes('property')) {
    return "🏠 Home loan benefits for women: 1) 0.5-2% lower interest rates 2) Reduced stamp duty in many states 3) Joint ownership gives tax benefits 4) PM Awas Yojana subsidies 5) Higher loan eligibility. Always compare rates from multiple banks!";
  }

  // Retirement
  if (lowerText.includes('retirement') || lowerText.includes('pension')) {
    return "👵 Retirement planning for women: 1) Start early due to longer life expectancy 2) Account for career breaks 3) Maximize EPF contributions 4) Consider NPS for tax benefits 5) Build a corpus 25x your annual expenses. Women need 20-30% more retirement savings than men!";
  }

  return null;
}

// Generic financial advice when no specific match
function getGenericFinancialAdvice(): string {
  const advice = [
    "💡 Financial tip: Start investing early, even small amounts compound significantly over time. Consider starting a SIP with just ₹500/month!",
    "🌟 Remember: Financial independence gives you choices. Build your emergency fund, invest regularly, and don't let anyone else control your financial future.",
    "📊 The 50/30/20 rule is a great starting point: 50% for needs, 30% for wants, 20% for savings and investments. Adjust based on your goals!",
    "💰 For women, I always recommend having a slightly larger emergency fund (6-12 months vs 3-6 months) due to potential career breaks and responsibilities.",
    "🏛️ Don't forget to explore government schemes! There are many benefits specifically for women - from business loans to housing subsidies."
  ];

  return advice[Math.floor(Math.random() * advice.length)];
}

// Get stored transactions from localStorage
function getStoredTransactions(): Transaction[] {
  try {
    const stored = localStorage.getItem('transactions');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading transactions:', error);
    return [];
  }
}

// Analyze transactions and provide insights
function analyzeTransactions(transactions: Transaction[]): string {
  const now = new Date();
  const thisMonth = transactions.filter(t =>
    new Date(t.date).getMonth() === now.getMonth() &&
    new Date(t.date).getFullYear() === now.getFullYear()
  );

  const income = thisMonth.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenses = thisMonth.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const net = income - expenses;

  // Category analysis
  const categorySpending = new Map<string, number>();
  thisMonth.filter(t => t.type === 'expense').forEach(t => {
    categorySpending.set(t.category, (categorySpending.get(t.category) || 0) + t.amount);
  });

  const topCategory = Array.from(categorySpending.entries())
    .sort((a, b) => b[1] - a[1])[0];

  const topCategoryName = topCategory ? getCategoryById(topCategory[0])?.name || topCategory[0] : 'Unknown';

  let insight = `📊 **Your Financial Analysis:**\n\n`;
  insight += `💰 This month: Income ${formatCurrency(income)}, Expenses ${formatCurrency(expenses)}\n`;
  insight += `📈 Net: ${net >= 0 ? '+' : ''}${formatCurrency(net)}\n\n`;

  if (net > 0) {
    insight += `🎉 Great job! You're saving ${formatCurrency(net)} this month. `;
  } else if (net < 0) {
    insight += `⚠️ You're overspending by ${formatCurrency(Math.abs(net))} this month. `;
  }

  if (topCategory) {
    insight += `Your biggest expense category is ${topCategoryName} (${formatCurrency(topCategory[1])}). `;
  }

  // Recommendations
  insight += `\n\n💡 **Recommendations:**\n`;
  if (expenses > income * 0.8) {
    insight += `• Consider reducing expenses in ${topCategoryName}\n`;
  }
  if (income > 0 && (income - expenses) / income < 0.2) {
    insight += `• Try to save at least 20% of your income\n`;
  }
  insight += `• Track daily expenses to identify spending patterns\n`;
  insight += `• Set category-wise budgets for better control`;

  return insight;
}

export default function ChatUI() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("en-IN");
  const [voiceMode, setVoiceMode] = useState(false);
  const [continuousListening, setContinuousListening] = useState(false);
  const [autoRead, setAutoRead] = useState(false);
  const [voiceSpeed, setVoiceSpeed] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();
  const { speak, cancel, speaking, supported, voices } = useSpeechSynthesis();

  const voice = useMemo(() => voices.find((v: any) => v.lang?.toLowerCase().startsWith(lang.split("-")[0].toLowerCase())) ?? voices[0], [voices, lang]);

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      setMessages((prev: any) => [...prev, { role: "system", text: "Speech recognition not supported in this browser." }]);
    }
  }, [browserSupportsSpeechRecognition]);

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const tts = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = voiceSpeed;
    if (voice) {
      utterance.voice = voice as SpeechSynthesisVoice;
    }
    speechSynthesis.speak(utterance);
  };

  // Voice command processing
  const processVoiceCommand = (command: string): boolean => {
    const lowerCommand = command.toLowerCase().trim();

    // Voice commands for accessibility
    if (lowerCommand.includes('enable voice mode') || lowerCommand.includes('voice mode on')) {
      setVoiceMode(true);
      tts("Voice mode enabled. You can now interact hands-free.");
      return true;
    }

    if (lowerCommand.includes('disable voice mode') || lowerCommand.includes('voice mode off')) {
      setVoiceMode(false);
      tts("Voice mode disabled.");
      return true;
    }

    if (lowerCommand.includes('start continuous listening')) {
      setContinuousListening(true);
      tts("Continuous listening enabled. I'll keep listening after each response.");
      return true;
    }

    if (lowerCommand.includes('stop continuous listening')) {
      setContinuousListening(false);
      tts("Continuous listening disabled.");
      return true;
    }

    if (lowerCommand.includes('read last message') || lowerCommand.includes('repeat that')) {
      const lastBotMessage = messages.filter(m => m.role === 'bot').pop();
      if (lastBotMessage) {
        tts(lastBotMessage.text);
      } else {
        tts("No previous message to read.");
      }
      return true;
    }

    if (lowerCommand.includes('clear chat') || lowerCommand.includes('clear messages')) {
      setMessages([]);
      tts("Chat cleared.");
      return true;
    }

    if (lowerCommand.includes('help') || lowerCommand.includes('what can you do')) {
      const helpText = "I'm Priya, your AI financial advisor. I can help with budgeting, investments, government schemes, and currency conversion. You can also use voice commands like 'enable voice mode', 'start continuous listening', or 'read last message'.";
      setMessages((prev: any) => [...prev, { role: "bot", text: helpText }]);
      tts(helpText);
      return true;
    }

    return false;
  };

  const send = async (text: string) => {
    if (!text.trim()) return;

    setIsProcessing(true);

    // 1) Check for voice commands first
    if (processVoiceCommand(text)) {
      setIsProcessing(false);
      if (continuousListening && voiceMode) {
        setTimeout(() => startVoice(), 1000);
      }
      return;
    }

    setMessages((prev: any) => [...prev, { role: "user", text }]);
    setInput("");

    // 2) Live currency intent
    const intent = tryCurrencyIntent(text);
    if (intent) {
      const res = await fetch(`/api/convert?amount=${intent.amount}&from=${intent.from}&to=${intent.to}`);
      const data = await res.json();
      const reply = data?.result != null
        ? `${intent.amount} ${intent.from} ≈ ${data.result} ${intent.to} (rate ${data.rate})`
        : "Sorry, I couldn't fetch that conversion.";
      setMessages((prev: any) => [...prev, { role: "bot", text: reply }]);
      tts(reply);
      setIsProcessing(false);
      if (continuousListening && voiceMode) {
        setTimeout(() => startVoice(), 2000);
      }
      return;
    }

    // 3) Check for common financial questions first (fallback)
    const fallbackResponse = getFallbackResponse(text);
    if (fallbackResponse) {
      setMessages((prev: any) => [...prev, { role: "bot", text: fallbackResponse }]);
      tts(fallbackResponse);
      setIsProcessing(false);
      if (continuousListening && voiceMode) {
        setTimeout(() => startVoice(), 2000);
      }
      return;
    }

    // 4) Try Hugging Face model
    try {
      const result = await textGeneration({
        model: "ibm-granite/granite-3.3-2b-instruct",
        inputs: `You are Priya, a friendly and knowledgeable financial advisor who specializes in helping women achieve financial independence. You understand the unique financial challenges women face and are well-versed in government schemes, investment strategies, and women-centric financial benefits.

Key areas of expertise:
- Women-specific government schemes and quotas
- Investment strategies for different life stages
- Emergency fund planning for career breaks
- Tax benefits and savings options
- Salary negotiation and career financial planning

Always provide practical, actionable advice with specific examples and numbers when possible. Be encouraging and empowering in your responses.

User: ${text}
Priya:`,
        accessToken: process.env.NEXT_PUBLIC_HF_API_KEY || "",
        parameters: {
          max_new_tokens: 200,
          temperature: 0.7,
          return_full_text: false,
          stop: ["User:", "\n\nUser:", "Human:"]
        }
      });
      const reply = result?.generated_text?.trim() || "I couldn't generate a response.";
      setMessages((prev: any) => [...prev, { role: "bot", text: reply }]);
      tts(reply);
      setIsProcessing(false);
      if (continuousListening && voiceMode) {
        setTimeout(() => startVoice(), 2000);
      }
    } catch (e) {
      console.error("AI Error:", e);
      // Use fallback response for any question if AI fails
      const emergencyResponse = getFallbackResponse(text) || getGenericFinancialAdvice();
      setMessages((prev: any) => [...prev, { role: "bot", text: emergencyResponse }]);
      tts(emergencyResponse);
      setIsProcessing(false);
      if (continuousListening && voiceMode) {
        setTimeout(() => startVoice(), 2000);
      }
    }
  };

  const startVoice = () => {
    resetTranscript();
    SpeechRecognition.startListening({ continuous: false, language: lang });
  };

  const stopAndSend = () => {
    SpeechRecognition.stopListening();
    if (transcript.trim()) {
      send(transcript);
      resetTranscript();
    }
  };

  return (
    <>
      {/* Listening Indicator */}
      {listening && voiceMode && (
        <div className="listening-indicator">
          🎙️ Listening... {continuousListening ? '(Continuous Mode)' : ''}
        </div>
      )}

      {/* Processing Indicator */}
      {isProcessing && (
        <div className="listening-indicator" style={{ background: 'var(--gradient-secondary)' }}>
          🤖 Processing your request...
        </div>
      )}

      <div className={`chat-container ${voiceMode ? 'voice-mode-active' : ''}`}>
        {/* Chat Header */}
        <div className="chat-header">
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          🤖 Priya - Your AI Financial Advisor
        </h3>
        <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontSize: '0.9rem' }}>
          Specialized in women's financial empowerment & government schemes
        </p>
        
        {/* Voice & Language Settings */}
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '0.9rem' }}>Language:</label>
            <select
              value={lang}
              onChange={(e: any) => setLang(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                borderRadius: '6px',
                padding: '4px 8px'
              }}
            >
              <option value="en-IN" style={{ color: 'black' }}>English (India)</option>
              <option value="en-US" style={{ color: 'black' }}>English (US)</option>
              <option value="hi-IN" style={{ color: 'black' }}>हिंदी</option>
              <option value="ta-IN" style={{ color: 'black' }}>தமிழ்</option>
            </select>
          </div>

          {/* Voice Mode Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={voiceMode}
                onChange={(e) => setVoiceMode(e.target.checked)}
                style={{ transform: 'scale(1.2)' }}
              />
              🎤 Voice Mode
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={autoRead}
                onChange={(e) => setAutoRead(e.target.checked)}
                style={{ transform: 'scale(1.2)' }}
              />
              🔊 Auto-Read
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={continuousListening}
                onChange={(e) => setContinuousListening(e.target.checked)}
                disabled={!voiceMode}
                style={{ transform: 'scale(1.2)' }}
              />
              🔄 Continuous
            </label>
          </div>

          {/* Voice Speed Control */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.9rem', minWidth: '80px' }}>Speed: {voiceSpeed}x</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={voiceSpeed}
              onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
              style={{ flex: 1, maxWidth: '120px' }}
            />
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--gray-600)', padding: '40px 20px' }}>
            <h4>👋 Hello! I'm Priya, your AI financial advisor</h4>
            <p>Ask me about:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '16px' }}>
              <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>💰 Budgeting tips</span>
              <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>📈 Investment advice</span>
              <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>🏛️ Government schemes</span>
              <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>💱 Currency conversion</span>
            </div>

            {voiceMode && (
              <div style={{
                marginTop: '24px',
                padding: '16px',
                background: 'var(--secondary-amber)',
                borderRadius: '12px',
                border: '2px solid var(--primary-gold)'
              }}>
                <h5 style={{ color: 'var(--primary-gold)', margin: '0 0 8px 0' }}>🎤 Voice Commands Available:</h5>
                <div style={{ fontSize: '0.8rem', textAlign: 'left' }}>
                  <p>• "Enable voice mode" / "Voice mode on"</p>
                  <p>• "Start continuous listening"</p>
                  <p>• "Read last message" / "Repeat that"</p>
                  <p>• "Clear chat" / "Clear messages"</p>
                  <p>• "Help" / "What can you do"</p>
                </div>
              </div>
            )}
          </div>
        )}
        
        {messages.map((m: any, i: any) => (
          <div key={i} className={`chat-message ${m.role}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '600', opacity: 0.8 }}>
                {m.role === "user" ? "👤 You" : m.role === "bot" ? "🤖 Priya" : "ℹ️ System"}
              </span>
              {m.role === "bot" && (
                <button 
                  onClick={() => tts(m.text)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer', 
                    fontSize: '0.8rem',
                    opacity: 0.7
                  }}
                  title="Read aloud"
                >
                  🔊
                </button>
              )}
            </div>
            <div>{m.text}</div>
          </div>
        ))}
        
        {listening && (
          <div className="chat-message bot" style={{ background: 'var(--secondary-lavender)', border: '2px solid var(--primary-purple)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>🎙️ Listening...</span>
            </div>
          </div>
        )}
        
        {!!transcript && (
          <div className="chat-message" style={{ background: 'var(--secondary-amber)', border: '1px solid var(--primary-gold)' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--primary-gold)' }}>🎤 Voice Input:</div>
            <div>"{transcript}"</div>
          </div>
        )}
      </div>

      {/* Chat Input Area */}
      <div className="chat-input-area">
        <input
          type="text"
          placeholder='Ask about budgeting, investments, government schemes, or say "Convert 100 USD to INR"'
          value={input}
          onChange={(e: any) => setInput(e.target.value)}
          onKeyDown={(e: any) => e.key === "Enter" && send(input)}
          className="chat-input"
        />
        <button className="btn primary" onClick={() => send(input)} disabled={!input.trim()}>
          📤 Send
        </button>
        <button 
          className={`btn ${listening ? 'women-special' : 'secondary'}`}
          onClick={startVoice}
          disabled={listening}
        >
          🎤 Speak
        </button>
        <button 
          className="btn women-special"
          onClick={stopAndSend}
          disabled={!listening && !transcript}
        >
          ⏹ Stop & Send
        </button>
        <button className="btn secondary" onClick={() => cancel()} title="Stop speech">
          🔇
        </button>
      </div>
    </div>
    </>
  );
}
