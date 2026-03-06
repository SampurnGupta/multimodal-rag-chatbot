require("dotenv").config()

const { streamAnswer } = require("./llm")
const { ingestYoutube } = require("./ingestYoutube")
const { ingestUrl } = require("./ingestUrl")
const { ingestText } = require("./ingest")
const express = require("express")
const cors = require("cors")

const { retrieveRelevantChunks } = require("./retrieve")
const { generateAnswer } = require("./llm")

const app = express()

app.use(cors())
app.use(express.json({ limit: "10mb" }))

app.get("/", (req, res) => {
  res.send("Multimodal RAG backend running")
})

app.post("/chat", async (req, res) => {
  try {

    const question = req.body.message

    const results = await retrieveRelevantChunks(question)

    const context = results.documents[0].join("\n")

    const answer = await generateAnswer(context, question)

    res.json({ answer })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

app.post("/ingest", async (req, res) => {
  try {

    const { text, sourceName } = req.body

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

    const chunks = await ingestYoutube(url)

    res.json({
      message: "YouTube transcript ingested",
      chunksStored: chunks
    })

  } catch (err) {

    console.log("YouTube ingestion error:", err.message)

    res.status(400).json({
      error: err.message
    })

  }

})

app.post("/chat-stream", async (req, res) => {

  try {

    const question = req.body.message


    const sources = results.metadatas?.[0]?.map(m => m.source) || []

    let context = ""
    if (results?.documents?.length && results.documents[0].length) {
      context = results.documents[0].join("\n")
    } else {
      context = "No relevant documents were found in the knowledge base."
    }

    res.setHeader("Content-Type", "text/event-stream")
    res.setHeader("Cache-Control", "no-cache")
    res.setHeader("Connection", "keep-alive")

    await streamAnswer(context, question, sources, res)

  } catch (err) {

    console.error(err)
    res.status(500).end()

  }

})

app.get("/sources", async (req,res)=>{

const collection = await getCollection()

const data = await collection.get()

const sources=[...new Set(data.metadatas.map(m=>m.source))]

res.json({sources})

})

const PORT = 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})