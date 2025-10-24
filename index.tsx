import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Chat } from '@google/genai';
import { marked } from 'marked';

const physicsChapters = [
    'Electric Charges and Fields',
    'Electrostatic Potential and Capacitance',
    'Current Electricity',
    'Moving Charges and Magnetism',
    'Magnetism and Matter',
    'Electromagnetic Induction',
    'Alternating Current',
    'Electromagnetic Waves',
    'Ray Optics and Optical Instruments',
    'Wave Optics',
    'Dual Nature of Radiation and Matter',
    'Atoms',
    'Nuclei',
    'Semiconductor Electronics: Materials, Devices and Simple Circuits',
];

const App = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Array<{ role: 'user' | 'model'; parts: string }>>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [sidebarTab, setSidebarTab] = useState<'chapters' | 'history'>('chapters');
    const chatEndRef = useRef<HTMLDivElement>(null);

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

    const handleChapterSelect = (chapter: string) => {
        sendMessage(`Summarize the chapter: "${chapter}"`);
        setIsSidebarOpen(false);
    };

    const parseMessage = (text: string) => {
        const rawHtml = marked.parse(text);
        return { __html: rawHtml };
    };

    return (
        <div className="app-shell">
            <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h2>Menu</h2>
                    <button className="close-btn" onClick={() => setIsSidebarOpen(false)} aria-label="Close menu">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
                <nav className="sidebar-nav">
                    <button 
                        className={`sidebar-nav-button ${sidebarTab === 'chapters' ? 'active' : ''}`}
                        onClick={() => setSidebarTab('chapters')}>
                        Chapters
                    </button>
                    <button 
                        className={`sidebar-nav-button ${sidebarTab === 'history' ? 'active' : ''}`}
                        onClick={() => setSidebarTab('history')}>
                        History
                    </button>
                </nav>
                <div className="sidebar-content">
                    {sidebarTab === 'chapters' && (
                        <ul className="chapter-list">
                            {physicsChapters.map((chapter, index) => (
                                <li key={index} className="chapter-item" onClick={() => handleChapterSelect(chapter)}>
                                    {index + 1}. {chapter}
                                </li>
                            ))}
                        </ul>
                    )}
                    {sidebarTab === 'history' && (
                        <ul className="history-list">
                            {messages.filter(msg => msg.role === 'user').map((msg, index) => (
                                <li key={index} className="history-item" title={msg.parts}>
                                    {msg.parts}
                                </li>
                            )).reverse()}
                        </ul>
                    )}
                </div>
            </aside>
            <div className="container">
                <header className="header">
                    <button className="menu-button" onClick={() => setIsSidebarOpen(true)} aria-label="Open menu">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    </button>
                    <div>
                        <h1 className="title">CBSE 12th Physics AI Tutor</h1>
                        <p className="subtitle">Physics Chatbot</p>
                    </div>
                </header>
                <main className="chat-window">
                    {messages.map((msg, index) => (
                        <div key={index} className={`message ${msg.role === 'user' ? 'user-message' : 'model-message'}`}>
                        <div className="avatar">
                            {msg.role === 'user' ? '🧑‍🎓' : '🤖'}
                        </div>
                        <div className={`message-content ${msg.role === 'user' ? 'user-message-content' : 'model-message-content'}`} dangerouslySetInnerHTML={parseMessage(msg.parts)}></div>
                        </div>
                    ))}
                    {isLoading && messages[messages.length - 1]?.role === 'user' && (
                        <div className="message model-message">
                            <div className="avatar">🤖</div>
                            <div className="typing-indicator">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </main>
                <footer className="footer">
                    {error && <p className="error-text">{error}</p>}
                    <form onSubmit={handleFormSubmit} className="input-form">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Ask a physics question..."
                            className="input"
                            disabled={isLoading}
                            aria-label="Chat input"
                        />
                        <button type="submit" className="send-button" disabled={isLoading} aria-label="Send message">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </button>
                    </form>
                </footer>
            </div>
        </div>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
