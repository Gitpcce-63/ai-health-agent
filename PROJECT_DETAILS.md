# 📘 Comprehensive Project Details: WellBeing Companion

This document contains everything from scratch about the "WellBeing Companion" project. It includes an in-depth look at the architecture, the development journey, a complete technical breakdown, testing methodology, and common interview questions for developers working on this project.

---

## 1. Project Overview from Scratch

The goal of this project was to build a fully functional, personalized AI Health Assistant. The user needed an application that acted as a virtual wellness companion capable of discussing sleep, stress, mindfulness, and healthy habits.

### Iteration Timeline:
1. **Initial Setup:** We started by scaffolding an Express.js backend and building a simple frontend interface.
2. **AI Integration:** Originally planned with OpenAI, we migrated to the **Google Gemini API** (`generativelanguage.googleapis.com`) to leverage its fast and reliable generation capabilities. We created a proxy service (`llmService.js`) to secure the API key on the backend.
3. **UI/UX Overhaul:** The frontend was styled using vanilla CSS but heavily utilized modern CSS variables for a dark/light mode toggle. We added "glassmorphism" (frosted glass) effects to the UI, particularly the sidebar and message inputs, to give it a premium feel.
4. **Chat History System:** We implemented a ChatGPT-style sidebar history. Every time the AI responds, the entire conversation thread is captured and saved to the browser's `localStorage`. We grouped the chats chronologically (Today, Yesterday, Previous 7 Days).
5. **Aesthetics Expansion:** We incorporated generative minimalist background art (meditative silhouettes with mandalas) that automatically swaps based on the selected theme (light/dark mode) as a blurred pseudo-layer behind the chat text.

---

## 2. In-Depth Tech Stack Breakdown

### Frontend (Client-Side)
*   **HTML:** Semantic HTML layout leveraging a primary `.app-container` with a flex-based `.sidebar` and `.main-content`.
*   **CSS:** Pure CSS (No Tailwind or SASS). Relies entirely on custom CSS Custom Properties (`:root`) for color tokens. Implements modern Flexbox/CSS Grid, `backdrop-filter` for glass effects, and `::-webkit-scrollbar` styling.
*   **Vanilla JS:** Handles DOM manipulation.
    *   `fetch()` API for reaching the local Node.js server.
    *   `localStorage` for persistent JSON storing of chat history.
    *   Custom string-replacement algorithms to parse Markdown returned by Gemini into HTML nodes (Bold, Italic, lists, etc).

### Backend (Server-Side)
*   **Node.js / Express.js:** A lightweight server framework used to serve the `public/` folder statically AND act as a routing proxy to the Google servers to prevent API key exposure on the client side.
*   **Axios:** Used in `llmService.js` to dispatch POST requests to the Gemini REST API.
*   **Dotenv:** Injects `.env` secrets safely into `process.env`.
*   **CORS:** Middleware to ensure local dev functionality across different ports if needed.

---

## 3. Testing Methodology

Because this project relies heavily on frontend interactions combined with a backend API proxy, end-to-end testing was mostly manual user acceptance testing (UAT). The areas actively tested included:

1.  **State Management UI Testing:** Creating a new chat, typing a message, and immediately seeing the "Your Chats" list increment. Switching between old chats and confirming `innerHTML` replaced elements correctly from memory.
2.  **API Rate Limiting & Error Handling:** The backend handles failed Axios calls and returns `{ error: "message" }`. The frontend JS expects this and renders a fallback UI error bubble instead of crashing.
3.  **UI Layout Testing:** Shrinking the window width to trigger the mobile CSS `@media (max-width: 768px)` breakpoints, ensuring the hamburger `.menu-toggle` brings the sidebar in via an `.overlay`.
4.  **Security Testing:** Ensuring the Gemini key is never sent to the browser via Headers or standard payloads, keeping all authentication strictly in `llmService.js`.

---

## 4. Interview Preparation (Q&A based on this project)

If you are displaying this project in a portfolio, here are common technical questions an interviewer might ask and how to answer them:

### Q1: Why did you use `localStorage` for chat history instead of a database like MongoDB?
**Answer:** For an MVP lightweight application, `localStorage` is perfect because it requires zero backend overhead, gives immediate read/write access synchronously in the browser, and ensures data privacy (the user's health queries never persist on my server). If the app were to scale to support multi-device syncing or user authentication accounts, I would migrate state to a database like PostgreSQL or MongoDB using user IDs.

### Q2: How did you securely implement the AI API? Why not just call Gemini from the frontend?
**Answer:** Calling an external paid API (like Gemini or OpenAI) from the frontend means hardcoding the private API Key into the client-side JavaScript, exposing it to malicious actors who could rack up bills. Instead, I built a backend proxy in Express. The frontend essentially asks my backend (`/ai/chat`), and my backend, reading the key securely from the `.env` file, proxies the request to Google.

### Q3: Explain how the dark mode / light mode toggle works.
**Answer:** I used CSS Variables extensively. I declared a `:root` scope with default dark mode variables (`--bg-primary`, `--text-primary`), and a subsequent `[data-theme="light"]` scope with overridden light mode variables. The toggle button runs JavaScript that reads the current `data-theme` attribute on the `<html>` root element, swaps it, and simultaneously saves the preference in `localStorage` so the theme persists on reload.

### Q4: How is the chat history structured internally in JavaScript?
**Answer:** The history is maintained as an Array of JSON objects. Each object represents a conversation containing an `id` (a randomly generated string + timestamp), a `title` (derived from the first message sent), a `messages` array containing `{role: 'user'|'ai', text: '...'}` objects, and timestamp keys (`createdAt`, `updatedAt`).

### Q5: How did you implement Markdown parsing in vanilla JS without a library like `marked.js`?
**Answer:** To keep the bundle size zero and use strictly vanilla JS, I wrote a custom `formatMarkdown()` function utilizing Chained Regular Expressions (Regex). It safely escapes HTML tags first (to prevent XSS attacks), then maps bold syntaxes `**text**` to `<strong>` tags, ordered lists starting with digits to `<ol><li>`, and paragraphs partitioned by double newlines `\n\n` into `<p>` elements. While not exhaustive, it covers the standard formatting returned by Gemini.

### Q6: How does the application implement the glassmorphism effect?
**Answer:** The effect is achieved using CSS `backdrop-filter: blur()`. To work, the elements (like the sidebar or chat input area) are given a translucent CSS variable background, such as `rgba(255, 255, 255, 0.05)`, combined with the blur. I also added a subtle 1px border (`var(--border)`) to define the shape's edges against the blur.
