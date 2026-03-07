const { chunkText } = require("./chunk")
const { getEmbedding } = require("./embed")
const { getCollection } = require("./chroma")

async function ingestText(text, sourceName = "unknown") {

  const chunks = chunkText(text)

  const collection = await getCollection()

  // Deduplication: remove all existing chunks for this source before re-ingesting
  try {
    const existing = await collection.get({ where: { source: sourceName } })
    if (existing.ids.length > 0) {
      await collection.delete({ ids: existing.ids })
      console.log(`Removed ${existing.ids.length} existing chunks for source: ${sourceName}`)
    }
  } catch (err) {
    // If no existing data, ChromaDB may throw — safe to ignore
    console.warn("Deduplication check skipped:", err.message)
  }

  const ids = []
  const embeddings = []
  const documents = []
  const metadatas = []

  for (let i = 0; i < chunks.length; i++) {

    const chunk = chunks[i]

    const embedding = await getEmbedding(chunk)

    ids.push(`${sourceName}_${Date.now()}_${i}`)
    embeddings.push(embedding)
    documents.push(chunk)
    metadatas.push({ source: sourceName })

  }

  await collection.add({
    ids,
    embeddings,
    documents,
    metadatas
  })

  return chunks.length
}

module.exports = { ingestText }