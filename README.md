# CBSE 12th Physics AI Tutor

An interactive AI-powered chatbot designed to help CBSE Class 12 students with their physics studies. Built with React, TypeScript, and powered by the Google Gemini API.

## ✨ Features

- **Interactive Chat:** Get instant answers and explanations for any physics concept.
- **Collapsible Sidebar:** Easy navigation through chapters and chat history.
- **Chapter Quick-Start:** Select a chapter from the sidebar to start a conversation about it.
- **Chat History:** Review your previous questions within the current session.
- **Expert Knowledge:** Based on the latest NCERT textbook and CBSE syllabus.
- **Sample Questions:** Ask for practice questions based on CBSE marking schemes.
- **Streaming Responses:** Real-time, word-by-word answers from the AI.
- **Dark Mode UI:** A sleek and modern user interface that's easy on the eyes.

## 🚀 Getting Started

Follow these instructions to get the project running on your local machine.

### Prerequisites

You need a modern web browser like Google Chrome, Firefox, or Safari.

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/your-repo-name.git
    cd your-repo-name
    ```

2.  **Create an Environment File:**
    In the root directory of the project, create a new file named `.env`.

3.  **Add your API Key:**
    - Go to [Google AI Studio](https://aistudio.google.com/app/apikey) to get your Gemini API key.
    - Open the `.env` file you just created and add your API key in the following format:
      ```
      API_KEY="YOUR_GEMINI_API_KEY_HERE"
      ```
    - Replace `"YOUR_GEMINI_API_KEY_HERE"` with your actual key.

4.  **Run the application:**
    Simply open the `index.html` file in your web browser. No local server is needed for this setup.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript
- **AI Model:** Google Gemini API (`@google/genai`)
- **Styling:** Inline CSS & CSS variables
- **Markdown Parsing:** `marked`

---

_This project is intended for educational purposes._
