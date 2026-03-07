const { YoutubeTranscript } = require("youtube-transcript")
const { ingestText } = require("./ingest")

function extractVideoId(url) {
  // Handles both https://youtu.be/ID and https://www.youtube.com/watch?v=ID
  const watchMatch = url.match(/[?&]v=([^&#]+)/)
  const shortMatch = url.match(/youtu\.be\/([^?&#]+)/)
  return (watchMatch || shortMatch)?.[1] || null
}

async function ingestYoutube(url) {

  const videoId = extractVideoId(url)

  if (!videoId) {
    throw new Error("Invalid YouTube URL — could not extract video ID")
  }

  // FIX BUG 7: Use youtube-transcript package (already installed) instead of broken RapidAPI URL
  const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId)

  if (!transcriptItems || transcriptItems.length === 0) {
    throw new Error("Transcript not available for this video")
  }

  const text = transcriptItems.map(item => item.text).join(" ")

  const chunks = await ingestText(text, url)

  return chunks

}

module.exports = { ingestYoutube }