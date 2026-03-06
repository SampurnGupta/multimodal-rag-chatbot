const { getEmbedding } = require("./embed")
const { getCollection } = require("./chroma")

async function test() {

  const text = "RAG stands for retrieval augmented generation"

  const embedding = await getEmbedding(text)

  const collection = await getCollection()

  await collection.add({
    ids: ["test1"],
    embeddings: [embedding],
    documents: [text],
    metadatas: [{ source: "test" }]
  })

  console.log("Stored in Chroma!")

}

test()