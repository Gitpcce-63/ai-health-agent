import express from "express";
import mockUserData from "../data/mockUserData.js";
import systemPrompt from "../config/SystemPrompt.js";
import buildPrompt from "../utils/promptBuilder.js";
import callLLM from "../services/llmService.js";

const router = express.Router();

router.post("/chat", async (req, res) => {
  try {

    const { message } = req.body;

    // Step 1: Get user data (mock for now)
    const userData = mockUserData;

    // Step 2: Build prompt
    const userPrompt = buildPrompt(userData, message);

    // Step 3: Call AI
    const aiResponse = await callLLM(systemPrompt, userPrompt);

    // Step 4: Send response
    res.json({ reply: aiResponse });

  } catch (error) {
    console.error("AI Error:", error.response?.data || error.message || error);
    res.status(500).json({ error: "AI error", details: error.response?.data || error.message });
  }
});

export default router;