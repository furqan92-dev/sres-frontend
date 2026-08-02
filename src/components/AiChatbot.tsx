import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Brain, Sparkles, HelpCircle } from 'lucide-react';
import './AiChatbot.css';

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

const SUGGESTIONS = [
  'Tax rates in Pak',
  'DHA vs Bahria',
  'Transfer process details',
  'Verify property documents',
  'Average rental yields'
];

export const AiChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: 'Hello! I am your SRES Smart Real Estate Assistant. Ask me anything about Pakistan\'s property market, taxes, transfer processes, or investment advice!'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Listen for external requests to open the chatbot with a property context
  useEffect(() => {
    const handler = (e: any) => {
      const prop = e?.detail?.property;
      if (!prop) return;
      setIsOpen(true);

      const summary = `Please analyze this property:\nTitle: ${prop.title}\nLocation: ${prop.location}, ${prop.city}\nPrice: ${prop.price} ${prop.currency}\nType: ${prop.propertyType}\nSize: ${prop.areaSize} ${prop.areaUnit}\nAmenities: ${prop.amenities && prop.amenities.length ? prop.amenities.join(', ') : 'N/A'}\nProvide investment advice, fair price estimate and short selling points.`;

      // Delay slightly so UI opens before sending
      setTimeout(() => {
        handleSend(summary);
      }, 300);
    };

    window.addEventListener('sres-open-ai', handler as EventListener);
    return () => window.removeEventListener('sres-open-ai', handler as EventListener);
  }, []);

  const handleSend = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      const data = await response.json();
      if (data.success) {
        setMessages(prev => [...prev, { sender: 'ai', text: data.reply }]);
      } else {
        setMessages(prev => [...prev, { sender: 'ai', text: 'I encountered an error. Please try again.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: 'Failed to connect to AI Assistant. Please check your connection.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="aic-widget">
      {/* Floating Action Button */}
      <button 
        type="button" 
        className={`aic-trigger-btn ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="AI Real Estate Assistant"
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="aic-window">
          {/* Header */}
          <div className="aic-header">
            <div className="aic-header-info">
              <div className="aic-avatar-container">
                <Brain size={18} className="aic-brain-icon" />
                <div className="aic-online-dot" />
              </div>
              <div>
                <h4>SRES AI Advisor</h4>
                <span>Real Estate Assistant</span>
              </div>
            </div>
            <button type="button" className="aic-close-btn" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div className="aic-body">
            <div className="aic-messages-container">
              {messages.map((msg, idx) => (
                <div key={idx} className={`aic-message-row ${msg.sender}`}>
                  <div className="aic-message-bubble">
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="aic-message-row ai">
                  <div className="aic-message-bubble aic-loading-bubble">
                    <div className="aic-typing-dots">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Suggestions & Input Footer */}
          <div className="aic-footer">
            {messages.length === 1 && !loading && (
              <div className="aic-suggestions-box">
                <span className="aic-suggest-title">Suggested Questions:</span>
                <div className="aic-suggestions">
                  {SUGGESTIONS.map((s, idx) => (
                    <button 
                      key={idx} 
                      type="button" 
                      onClick={() => handleSend(s)}
                      className="aic-suggest-btn"
                    >
                      <Sparkles size={11} /> {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(input); }} 
              className="aic-input-form"
            >
              <input
                type="text"
                placeholder="Ask me about DHA, taxes, processes..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button type="submit" disabled={!input.trim() || loading} className="aic-send-btn">
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
