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

  // Remove navigation, scripts, and boilerplate
  $("script, style, nav, footer, header, aside").remove()

  let text = ""

  // Scrape meaningful content tags, not just <p>
  $("h1, h2, h3, h4, p, li, article, section, td, th").each((i, el) => {
    const t = $(el).text().trim()
    if (t.length > 20) { // skip tiny noise fragments
      text += t + "\n"
    }
  })

  if (!text.trim()) {
    throw new Error("No readable content found at this URL")
  }

  const chunks = await ingestText(text, url)

  return chunks
}

module.exports = { ingestUrl }