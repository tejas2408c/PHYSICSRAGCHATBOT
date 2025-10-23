### Prerequisites
Physics chatbot 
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
- **Styling:** Inline CSS-in-JS & CSS variables
- **Markdown Parsing:** `marked`

