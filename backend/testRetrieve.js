const { retrieveRelevantChunks } = require("./retrieve")

async function test() {

  const results = await retrieveRelevantChunks(
    "What does RAG stand for?"
  )

  console.log(JSON.stringify(results.documents, null, 2))

}

test()