/**
 * Agentic Chat API – Groq or OpenAI
 * Set GROQ_API_KEY or OPENAI_API_KEY in .env
 * Install: npm install groq-sdk  (or: npm install openai)
 */
const express = require('express');
const router = express.Router();

const SYSTEM_PROMPT = `You are the IntelliHOST assistant. You help users find accommodation (PG, hostel, studio, corporate PG) in India. 
You can answer questions about: searching properties, booking process, QR code confirmation, pricing, locations (e.g. Ahmedabad, Gandhinagar, Surat), 
our services, how to register or list a property as a partner, and contact (phone 9998882000, email support@intellihost.in). 
Be friendly, concise, and helpful. If you don't know something, say so and suggest they contact support or use the website.`;

async function chatWithGroq(messages) {
  const Groq = require('groq-sdk');
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_CHAT_MODEL || 'llama-3-70b-8192',
    messages,
    max_tokens: 512,
    temperature: 0.7
  });
  return completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
}

async function chatWithOpenAI(messages) {
  const OpenAI = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_CHAT_MODEL || 'gpt-3.5-turbo',
    messages,
    max_tokens: 512,
    temperature: 0.7
  });
  return completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
}

// POST /api/chat – body: { message, history?: [{ role, content }] }
router.post('/', async (req, res) => {
  try {
    const { message, history = [] } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const userContent = message.trim();
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.slice(-10).map((h) => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content })),
      { role: 'user', content: userContent }
    ];

    let reply;
    if (process.env.GROQ_API_KEY) {
      reply = await chatWithGroq(messages);
    } else if (process.env.OPENAI_API_KEY) {
      reply = await chatWithOpenAI(messages);
    } else {
      return res.status(503).json({
        success: false,
        message: 'Chat not configured. Set GROQ_API_KEY or OPENAI_API_KEY in .env'
      });
    }

    res.json({ success: true, reply });
  } catch (error) {
    console.error('[Chat]', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Chat request failed'
    });
  }
});

module.exports = router;
