# WellBeing Companion — AI Health Assistant 🍃

An intelligent, elegant, and responsive web application designed to act as a personal AI wellness companion. Built with Node.js, Express, and powered by the Google Gemini API, this application features a sleek glassmorphic UI, persistent chat history, dark/light theme support, and guided prompt suggestions.

![WellBeing Companion Demo](./public/bg-wellness.png)

## ✨ Features

- **Gemini-Powered AI:** Conversational interface focused on health, stress relief, nutrition, and mindfulness.
- **ChatGPT-Style Chat History:** Automatically saves conversations to `localStorage`. Chats are grouped chronologically (Today, Yesterday, Previous 7 Days) and can be reloaded or deleted at any time from the sidebar.
- **Premium UI/UX:** Features a state-of-the-art glassmorphism design with a dynamic, themed meditation background illustration. 
- **Dark/Light Mode:** Seamless theme toggling that fully adapts colors, chat bubbles, and the background illustration.
- **Quick Prompts:** Pre-defined feature cards (Sleep Health, Stress Relief, Mindfulness, Healthy Habits) to instantly kickstart conversations.
- **Markdown Rendering:** AI responses are formatted on the fly (bold text, bulleted lists, paragraphs) for high readability.

## 🛠️ Tech Stack

**Frontend:**
- HTML5 (Semantic and accessible markup)
- CSS3 (Vanilla CSS with CSS variables for theming, Flexbox/Grid layouts, Glassmorphism effects)
- JavaScript (Vanilla JS for DOM manipulation, `localStorage` state management, and API polling)

**Backend:**
- Node.js
- Express.js (REST API endpoints & Static File Serving)
- Axios (HTTP client for Gemini API)
- Dotenv (Environment variable management)
- CORS (Cross-Origin Resource Sharing)

**AI Model:**
- Google Gemini API (`generativelanguage.googleapis.com` via REST)

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- NPM (Node Package Manager)
- A Google Gemini API Key. Get one from [Google AI Studio](https://aistudio.google.com/).

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd ai-health-agent
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add your port and Gemini API key:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_actual_api_key_here
   ```

4. **Start the application:**
   ```bash
   npm start
   # or
   node server.js
   ```

5. **Open in Browser:**
   Visit `http://localhost:3001` or the port you specified.

## 📂 Project Structure

```text
ai-health-agent/
│
├── public/                 # Static frontend files
│   ├── index.html          # Main user interface structure
│   ├── styles.css          # Theming, layout, animations
│   ├── script.js           # Chat logic, local storage, API calls
│   ├── bg-wellness.png     # Dark theme background image
│   └── bg-wellness-light.png # Light theme background image
│
├── src/
│   ├── routes/
│   │   └── aiRoute.js      # Express router for handling API requests
│   └── services/
│       └── llmService.js   # Gemini API integration service
│
├── server.js               # Express application entry point
├── package.json            # Project metadata and dependencies
└── .env                    # Environment variables (not tracked by git)
```

## 🧪 Testing
The frontend runs entirely independently and dynamically relies on the `server.js` proxy route to reach Gemini. You can test core logic by:
1. Reloading the page (testing `localStorage` persistence).
2. Toggling the theme.
3. Rapidly changing chats to check state management.

## 📜 License
This project is open-source and free to use for personal or educational purposes. Note: The wellness tips provided by the AI do not constitute medical advice.
