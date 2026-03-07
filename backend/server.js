require("dotenv").config()

const { streamAnswer } = require("./llm")
const { ingestYoutube } = require("./ingestYoutube")
const { ingestUrl } = require("./ingestUrl")
const { ingestText } = require("./ingest")
const { retrieveRelevantChunks } = require("./retrieve")
const { getCollection } = require("./chroma") // FIX BUG 3: was never imported

const express = require("express")
const cors = require("cors")

const app = express()

app.use(cors())
app.use(express.json({ limit: "10mb" }))

app.get("/", (req, res) => {
  res.send("Multimodal RAG backend running")
})

// NOTE: /chat removed — llm.js only exports streamAnswer (streaming).
// Use /chat-stream from the frontend instead.

app.post("/chat-stream", async (req, res) => {

  // FIX BUG 2: Set SSE headers FIRST, before any async work that can throw
  res.setHeader("Content-Type", "text/event-stream")
  res.setHeader("Cache-Control", "no-cache")
  res.setHeader("Connection", "keep-alive")

  try {

    const question = req.body.message

    // FIX BUG 6 (applied here too): guard empty message
    if (!question || question.trim() === "") {
      res.write("event: error\ndata: Message cannot be empty\n\n")
      res.end()
      return
    }

    // FIX BUG 1: actually call retrieveRelevantChunks so `results` is defined
    const results = await retrieveRelevantChunks(question)

    let context = ""
    if (results?.documents?.length && results.documents[0].length) {
      context = results.documents[0].join("\n")
    } else {
      context = "No relevant documents were found in the knowledge base."
    }

    // FIX BUG 5: streamAnswer takes (context, question, res) — not 4 args
    await streamAnswer(context, question, res)

  } catch (err) {

    console.error("chat-stream error:", err)
    // Send error as an SSE event so the client can handle it gracefully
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
    res.status(500).json({ error: "Ingestion failed" })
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

    // FIX BUG 6: validate URL before calling ingestYoutube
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

// FIX BUG 3: getCollection is now properly imported above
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