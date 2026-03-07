const axios = require("axios")

async function getEmbedding(text) {
  try {
    // Ollama current API: POST /api/embed with `input` field
    const response = await axios.post("http://localhost:11434/api/embed", {
      model: "nomic-embed-text",
      input: text
    })

    return response.data.embeddings[0]

  } catch (err) {
    if (err.code === "ECONNREFUSED") {
      throw new Error(
        "Ollama is not running. Start it with: ollama serve"
      )
    }
    throw err
  }
}

module.exports = { getEmbedding }