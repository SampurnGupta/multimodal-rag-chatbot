const axios = require("axios")
const { ingestText } = require("./ingest")

function extractVideoId(url) {
  const match = url.match(/v=([^&]+)/)
  return match ? match[1] : null
}

async function ingestYoutube(url) {

  const videoId = extractVideoId(url)

  if (!videoId) {
    throw new Error("Invalid YouTube URL")
  }

  const transcriptUrl =
    `https://youtubetranscript.p.rapidapi.com/?id=${videoId}`

  try {

    const response = await axios.get(transcriptUrl)

    const transcript = response.data

    if (!transcript || transcript.length === 0) {
      throw new Error("Transcript not available for this video")
    }

    let text = ""

    transcript.forEach(item => {
      text += item.text + " "
    })

    const chunks = await ingestText(text, url)

    return chunks

  } catch (err) {
    throw new Error("Transcript not available for this video")
  }

}

module.exports = { ingestYoutube }