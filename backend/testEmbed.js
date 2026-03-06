const { getEmbedding } = require("./embed")

async function test() {
  const emb = await getEmbedding("This is a test sentence")
  console.log("Embedding length:", emb.length)
}

test()