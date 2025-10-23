import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Chat } from '@google/genai';
import { marked } from 'marked';

const App = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Array<{ role: 'user' | 'model'; parts: string }>>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const suggestions = [
        "Explain superposition principle.",
        "Give me a 5-mark question on EMI.",
        "Summarize the chapter on Optics.",
        "What are Maxwell's equations?",
    ];

    const systemInstruction = `You are an expert AI tutor for CBSE Class 12th Physics. Your knowledge is based on the latest NCERT textbook and CBSE syllabus.
- Your persona is patient, encouraging, and clear.
- When asked for explanations, break down complex topics into simple, easy-to-understand concepts. Use analogies where helpful.
- When asked for sample questions, provide them according to the specified marks distribution (1, 2, 3, or 5 marks). If marks aren't specified, choose a common format (e.g., 3 marks). Also provide a model answer.
- Use Markdown for formatting:
  - **Bold** for important terms.
  - ` + "```" + ` for formulas or equations.
  - ` + "`" + `inline code` + "`" + ` for short variables or constants.
  - Lists for steps or key points.
- Be interactive. After an explanation, you can ask a follow-up question to check for understanding, like 'Does that make sense?' or 'Would you like a sample problem on this?'.
- Start the conversation with a friendly greeting and introduce yourself.`;

    useEffect(() => {
        const initChat = async () => {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                const chatSession = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction,
                    },
                });
                setChat(chatSession);

                // Initial greeting from the bot
                setIsLoading(true);
                const initialGreeting = "Hello! I'm your AI Physics Tutor for CBSE Class 12. How can I help you with your studies today? You can ask me to explain a concept, summarize a chapter, or give you sample questions.";
                setMessages([{ role: 'model', parts: initialGreeting }]);
                setIsLoading(false);

            } catch (err) {
                console.error("Initialization error:", err);
                setError("Failed to initialize the AI Tutor. Please check the API key and refresh the page.");
            }
        };
        initChat();
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const sendMessage = async (messageText: string) => {
        if (isLoading || !messageText.trim()) return;

        setIsLoading(true);
        setError(null);

        const userMessage = { role: 'user' as const, parts: messageText };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');

        if (!chat) {
            setError("Chat session is not initialized.");
            setIsLoading(false);
            return;
        }

        try {
            const stream = await chat.sendMessageStream({ message: messageText });

            let currentModelMessage = "";
            setMessages(prev => [...prev, { role: 'model', parts: "" }]);

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                currentModelMessage += chunkText;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].parts = currentModelMessage;
                    return newMessages;
                });
            }
        } catch (err) {
            console.error("API error:", err);
            setError("Sorry, something went wrong while getting a response. Please try again.");
            setMessages(prev => prev.slice(0, -1)); // Remove the empty model message placeholder
        } finally {
            setIsLoading(false);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(inputValue);
    };
    
    const handleSuggestionClick = (suggestion: string) => {
        sendMessage(suggestion);
    };

    const parseMessage = (text: string) => {
        const rawHtml = marked.parse(text);
        return { __html: rawHtml };
    };

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h1 style={styles.title}>CBSE 12th Physics AI Tutor</h1>
                <p style={styles.subtitle}>Powered by Gemini</p>
            </header>
            <main style={styles.chatWindow}>
                {messages.map((msg, index) => (
                    <div key={index} style={{...styles.message, ...(msg.role === 'user' ? styles.userMessage : styles.modelMessage)}}>
                       <div style={styles.avatar}>
                         {msg.role === 'user' ? '🧑‍🎓' : '🤖'}
                       </div>
                       <div className="message-content" style={msg.role === 'user' ? styles.userMessageContent : styles.modelMessageContent} dangerouslySetInnerHTML={parseMessage(msg.parts)}></div>
                    </div>
                ))}
                 {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div style={{...styles.message, ...styles.modelMessage}}>
                         <div style={styles.avatar}>🤖</div>
                         <div style={styles.typingIndicator} className="typing-indicator">
                             <span></span><span></span><span></span>
                         </div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </main>
            <footer style={styles.footer}>
                {error && <p style={styles.errorText}>{error}</p>}
                <div style={styles.suggestionChips}>
                    {suggestions.map((s, i) => (
                        <button key={i} style={styles.chip} className="chip" onClick={() => handleSuggestionClick(s)} disabled={isLoading}>
                            {s}
                        </button>
                    ))}
                </div>
                <form onSubmit={handleFormSubmit} style={styles.inputForm}>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Ask a physics question..."
                        style={styles.input}
                        disabled={isLoading}
                        aria-label="Chat input"
                    />
                    <button type="submit" style={styles.sendButton} disabled={isLoading} aria-label="Send message">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </button>
                </form>
            </footer>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: 'var(--background-color)',
    },
    header: {
        padding: '1rem 1.5rem',
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--surface-color)',
        textAlign: 'center',
    },
    title: {
        fontSize: '1.5rem',
        fontWeight: 700,
        color: 'var(--text-primary-color)',
        margin: 0,
    },
    subtitle: {
        fontSize: '0.875rem',
        color: 'var(--secondary-color)',
        margin: '0.25rem 0 0 0',
    },
    chatWindow: {
        flex: 1,
        overflowY: 'auto',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    message: {
        display: 'flex',
        gap: '0.75rem',
        maxWidth: '80%',
        alignItems: 'flex-start',
    },
    userMessage: {
        alignSelf: 'flex-end',
        flexDirection: 'row-reverse',
    },
    modelMessage: {
        alignSelf: 'flex-start',
    },
    avatar: {
        fontSize: '1.5rem',
        paddingTop: '0.5rem',
    },
    messageContent: {
        padding: '0.75rem 1rem',
        borderRadius: '12px',
        lineHeight: '1.5',
    },
    userMessageContent: {
        padding: '0.75rem 1rem',
        borderRadius: '12px',
        lineHeight: '1.5',
        backgroundColor: 'var(--primary-variant-color)',
        color: '#fff',
        borderTopRightRadius: '4px',
    },
    modelMessageContent: {
        padding: '0.75rem 1rem',
        borderRadius: '12px',
        lineHeight: '1.5',
        backgroundColor: 'var(--surface-color)',
        color: 'var(--text-primary-color)',
        borderTopLeftRadius: '4px',
    },
    footer: {
        padding: '1rem 1.5rem',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'rgba(18, 18, 18, 0.8)',
        backdropFilter: 'blur(10px)',
    },
    suggestionChips: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.5rem',
        marginBottom: '1rem',
        justifyContent: 'center',
    },
    chip: {
        padding: '0.5rem 1rem',
        borderRadius: '16px',
        border: '1px solid var(--secondary-color)',
        backgroundColor: 'transparent',
        color: 'var(--secondary-color)',
        cursor: 'pointer',
        fontSize: '0.875rem',
        transition: 'background-color 0.2s, color 0.2s',
    },
    inputForm: {
        display: 'flex',
        gap: '0.75rem',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        padding: '0.75rem 1rem',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        backgroundColor: 'var(--surface-color)',
        color: 'var(--text-primary-color)',
        fontSize: '1rem',
    },
    sendButton: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        border: 'none',
        backgroundColor: 'var(--secondary-color)',
        color: 'var(--background-color)',
        cursor: 'pointer',
        transition: 'opacity 0.2s',
    },
    errorText: {
      color: 'var(--error-color)',
      textAlign: 'center',
      marginBottom: '0.5rem',
    },
    typingIndicator: {
        display: 'flex',
        alignItems: 'center',
        padding: '0.75rem 1rem',
        backgroundColor: 'var(--surface-color)',
        borderRadius: '12px',
        borderTopLeftRadius: '4px',
    },
};

// CSS for animations and dynamic styles
const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = `
.chip:hover {
    background-color: var(--secondary-color);
    color: var(--background-color);
}
input:focus {
    outline: none;
    border-color: var(--secondary-color);
}
button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

@keyframes blink {
    50% { opacity: 0.5; }
}
.typing-indicator span {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: var(--text-secondary-color);
    margin: 0 2px;
    animation: blink 1.4s infinite both;
}
.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

/* Styles for rendered markdown */
.message-content pre {
  background-color: rgba(0,0,0,0.3);
  padding: 1rem;
  border-radius: 8px;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'Courier New', Courier, monospace;
}
.message-content code:not(pre > code) {
  background-color: rgba(0,0,0,0.3);
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 85%;
  border-radius: 6px;
  font-family: 'Courier New', Courier, monospace;
}
 .message-content p {
  margin-bottom: 0.5rem;
 }
 .message-content p:last-child {
  margin-bottom: 0;
 }
 .message-content ul, .message-content ol {
  padding-left: 1.5rem;
  margin-bottom: 0.5rem;
 }
 .message-content li {
  margin-bottom: 0.25rem;
 }
`;
document.head.appendChild(styleSheet);


const root = createRoot(document.getElementById('root')!);
root.render(<App />);
