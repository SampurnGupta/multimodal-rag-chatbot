const { chunkText } = require("./chunk")
const { getEmbedding } = require("./embed")
const { getCollection } = require("./chroma")

async function ingestText(text, sourceName = "unknown") {

  const chunks = chunkText(text)

  const collection = await getCollection()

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