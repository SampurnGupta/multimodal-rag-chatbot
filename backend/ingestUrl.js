const axios = require("axios")
const cheerio = require("cheerio")

const { ingestText } = require("./ingest")
    
async function ingestUrl(url) {

  if (!url || url.trim() === "") {
    throw new Error("Invalid URL provided")
  }
    
  const response = await axios.get(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    }
  })

  const html = response.data

  const $ = cheerio.load(html)

  let text = ""

  $("p").each((i, el) => {
    text += $(el).text() + "\n"
  })

  const chunks = await ingestText(text, url)

  return chunks
}

module.exports = { ingestUrl }