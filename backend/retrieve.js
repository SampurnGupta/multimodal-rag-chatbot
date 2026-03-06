const { getEmbedding } = require("./embed")
const { getCollection } = require("./chroma")

async function retrieveRelevantChunks(query) {

  const queryEmbedding = await getEmbedding(query)

  const collection = await getCollection()

    const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: 5
    })

    return {
    documents: results.documents,
    metadatas: results.metadatas
    }

}

module.exports = { retrieveRelevantChunks }