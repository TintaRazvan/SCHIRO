
import { useState } from "react";
import "./Chatbot.css";

interface Message {
  question: string;
  answer: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!question.trim() || loading) return;

    const currentQuestion = question.trim();
    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8080/api/ai/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: currentQuestion }),
      });

      if (!response.ok) {
        throw new Error("Eroare la comunicarea cu serverul.");
      }

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          question: currentQuestion,
          answer: data.answer,
        },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          question: currentQuestion,
          answer: "Nu am putut contacta serverul. Încearcă din nou.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div>
              <h3>Asistent SCHIRO</h3>
              <span>Întreabă-mă despre stațiunile montane</span>
            </div>
            <button onClick={() => setIsOpen(false)}>×</button>
          </div>

          <div className="chatbot-messages">
            {messages.length === 0 && (
              <div className="chatbot-welcome">
                <p>Bună! Sunt asistentul SCHIRO.</p>
                <p>Te pot ajuta cu informații despre pârtii, instalații și tarife.</p>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={index} className="chatbot-message-group">
                <div className="chatbot-user-message">
                  {message.question}
                </div>
                <div className="chatbot-ai-message">
                  {message.answer}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chatbot-ai-message">
                Se generează răspunsul...
              </div>
            )}
          </div>

          <div className="chatbot-input-area">
            <input
              type="text"
              placeholder="Scrie o întrebare..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />
            <button onClick={sendMessage} disabled={loading || !question.trim()}>
              ➤
            </button>
          </div>
        </div>
      )}

      <button
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Deschide asistentul SCHIRO"
      >
        {isOpen ? "×" : "💬"}
      </button>
    </div>
  );
}
