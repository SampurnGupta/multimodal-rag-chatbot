const Groq = require("groq-sdk")
require("dotenv").config()

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

async function streamAnswer(context, question, res) {

  const prompt = `
Answer the question using the provided context.
If the context is insufficient, answer using general knowledge.

Context:
${context}

Question:
${question}
`

  const stream = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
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