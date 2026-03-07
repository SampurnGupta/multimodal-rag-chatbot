require("dotenv").config()

const { streamAnswer } = require("./llm")
const { ingestYoutube } = require("./ingestYoutube")
const { ingestUrl } = require("./ingestUrl")
const { ingestText } = require("./ingest")
const { retrieveRelevantChunks } = require("./retrieve")
const { getCollection } = require("./chroma")

const express = require("express")
const cors = require("cors")
const axios = require("axios")

const app = express()

app.use(cors())
app.use(express.json({ limit: "10mb" }))

app.get("/", (req, res) => {
  res.send("Multimodal RAG backend running")
})

// GET /health — check if Chroma and Ollama are reachable
app.get("/health", async (req, res) => {
  const status = { chroma: "ok", ollama: "ok" }

  try {
    await axios.get("http://localhost:8000/api/v1/heartbeat", { timeout: 2000 })
  } catch {
    status.chroma = "offline"
  }

  try {
    await axios.get("http://localhost:11434", { timeout: 2000 })
  } catch {
    status.ollama = "offline"
  }

  const allOk = Object.values(status).every(v => v === "ok")
  res.status(allOk ? 200 : 503).json(status)
})

app.post("/chat-stream", async (req, res) => {

  // Set SSE headers FIRST, before any async work that can throw
  res.setHeader("Content-Type", "text/event-stream")
  res.setHeader("Cache-Control", "no-cache")
  res.setHeader("Connection", "keep-alive")

  try {

    const { message: question, history = [] } = req.body

    if (!question || question.trim() === "") {
      res.write("event: error\ndata: Message cannot be empty\n\n")
      res.end()
      return
    }

    const results = await retrieveRelevantChunks(question)

    let context = ""
    if (results?.documents?.length && results.documents[0].length) {
      context = results.documents[0].join("\n")
    } else {
      context = "No relevant documents were found in the knowledge base."
    }

    await streamAnswer(context, question, history, res)

  } catch (err) {

    console.error("chat-stream error:", err)
    res.write(`event: error\ndata: ${err.message || "Something went wrong"}\n\n`)
    res.end()

  }

})

app.post("/ingest", async (req, res) => {
  try {

    const { text, sourceName } = req.body

    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Text cannot be empty" })
    }

    const chunks = await ingestText(text, sourceName)

    res.json({
      message: "Document ingested",
      chunksStored: chunks
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: error.message || "Ingestion failed" })
  }
})

app.post("/ingest-url", async (req, res) => {

  try {

    const { url } = req.body

    if (!url || url.trim() === "") {
      return res.status(400).json({ error: "URL cannot be empty" })
    }

    const chunks = await ingestUrl(url)

    res.json({
      message: "URL ingested",
      chunksStored: chunks
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      error: err.message || "URL ingestion failed"
    })

  }

})

app.post("/ingest-youtube", async (req, res) => {

  try {

    const { url } = req.body

    if (!url || url.trim() === "") {
      return res.status(400).json({ error: "YouTube URL cannot be empty" })
    }

    const chunks = await ingestYoutube(url)

    res.json({
      message: "YouTube transcript ingested",
      chunksStored: chunks
    })

  } catch (err) {

    console.error("YouTube ingestion error:", err.message)

    res.status(400).json({
      error: err.message || "YouTube ingestion failed"
    })

  }

})

// DELETE /clear — wipe the entire knowledge base
app.delete("/clear", async (req, res) => {
  try {
    const { ChromaClient } = require("chromadb")
    const client = new ChromaClient({ host: "localhost", port: 8000 })
    await client.deleteCollection({ name: "documents" })
    res.json({ message: "Knowledge base cleared" })
  } catch (err) {
    console.error("clear error:", err)
    res.status(500).json({ error: "Failed to clear knowledge base" })
  }
})

app.get("/sources", async (req, res) => {

  try {

    const collection = await getCollection()

    const data = await collection.get()

    const sources = [...new Set(data.metadatas.map(m => m.source))]

    res.json({ sources })

  } catch (err) {
    console.error("sources error:", err)
    res.status(500).json({ error: "Failed to fetch sources" })
  }

})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})