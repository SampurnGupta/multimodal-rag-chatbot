const { retrieveRelevantChunks } = require("./retrieve")
const { generateAnswer } = require("./llm")

async function test() {

  const question = "What does RAG stand for?"

  const results = await retrieveRelevantChunks(question)

  const context = results.documents[0].join("\n")

  const answer = await generateAnswer(context, question)

  console.log("\nANSWER:\n")
  console.log(answer)

}

test()