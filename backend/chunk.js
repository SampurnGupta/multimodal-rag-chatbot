function chunkText(text, chunkSize = 600, overlap = 100) {

  // Split into sentences on . ? ! followed by whitespace or end of string
  const sentenceRegex = /[^.?!]+[.?!]+(\s|$)/g
  const sentences = []
  let match

  while ((match = sentenceRegex.exec(text)) !== null) {
    sentences.push(match[0].trim())
  }

  // If the text has no sentence-ending punctuation (e.g. raw data dumps),
  // fall back to naive character chunking
  if (sentences.length === 0) {
    const chunks = []
    let start = 0
    while (start < text.length) {
      chunks.push(text.slice(start, start + chunkSize))
      start += chunkSize - overlap
    }
    return chunks
  }

  const chunks = []
  let current = ""
  let overlapBuffer = []

  for (const sentence of sentences) {
    if ((current + sentence).length > chunkSize && current.length > 0) {
      chunks.push(current.trim())
      // Start next chunk with overlap sentences
      current = overlapBuffer.join(" ") + " "
      overlapBuffer = []
    }
    current += sentence + " "

    // Track sentences for overlap
    overlapBuffer.push(sentence)
    const overlapLength = overlapBuffer.join(" ").length
    // Trim overlap buffer to stay within overlap size
    while (overlapBuffer.length > 1 && overlapBuffer.join(" ").length > overlap) {
      overlapBuffer.shift()
    }
  }

  if (current.trim().length > 0) {
    chunks.push(current.trim())
  }

  return chunks
}

module.exports = { chunkText }