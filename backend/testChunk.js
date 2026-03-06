const { chunkText } = require("./chunk")

const text = `
Retrieval Augmented Generation is a method that improves large language models
by retrieving relevant information from external sources before generating answers.
This allows the model to ground its responses in real data rather than relying only
on its training data.
`

const chunks = chunkText(text)

console.log("Chunks:", chunks.length)
console.log(chunks)