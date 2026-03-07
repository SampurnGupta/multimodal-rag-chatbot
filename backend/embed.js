const axios = require("axios")

const OLLAMA_URL = "http://localhost:11434/api/embed"
const MAX_RETRIES = 3
const RETRY_DELAY_MS = 800

async function getEmbedding(text, attempt = 1) {
  try {
    // Ollama current API: POST /api/embed with `input` field
    const response = await axios.post(OLLAMA_URL, {
      model: "nomic-embed-text",
      input: text
    })

    return response.data.embeddings[0]

  } catch (err) {
    if (err.code === "ECONNREFUSED") {
      throw new Error("Ollama is not running. Start it with: ollama serve")
    }

    // Retry on transient errors (timeout, 5xx, etc.)
    if (attempt < MAX_RETRIES) {
      console.warn(`Embedding attempt ${attempt} failed, retrying in ${RETRY_DELAY_MS}ms...`)
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS))
      return getEmbedding(text, attempt + 1)
    }

    throw new Error(`Embedding failed after ${MAX_RETRIES} attempts: ${err.message}`)
  }
}

module.exports = { getEmbedding }