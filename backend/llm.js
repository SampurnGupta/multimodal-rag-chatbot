const Groq = require("groq-sdk")
require("dotenv").config()

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

/**
 * @param {string} context - Retrieved RAG context
 * @param {string} question - Current user question
 * @param {Array<{role: string, content: string}>} history - Prior conversation turns
 * @param {object} res - Express response object (SSE)
 */
async function streamAnswer(context, question, history = [], res) {

  const systemPrompt = `You are a helpful AI assistant.
Answer the question using the provided context.
If the context is insufficient, answer using your general knowledge.

Context:
${context}`

  const messages = [
    { role: "system", content: systemPrompt },
    // Inject prior conversation turns for multi-turn memory
    ...history,
    { role: "user", content: question }
  ]

  const stream = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    stream: true
  })

  for await (const chunk of stream) {

    const token = chunk.choices?.[0]?.delta?.content

    if (token) {
      res.write(`data: ${token}\n\n`)
    }

  }

  res.write("data: [DONE]\n\n")
  res.end()

}

module.exports = { streamAnswer }