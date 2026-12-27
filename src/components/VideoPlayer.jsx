// Plays YouTube links in an embed and direct files (mp4/webm) in a <video>.
const youtubeId = (url) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)?.[1]

export default function VideoPlayer({ url, title, onWatched }) {
  const yt = youtubeId(url)

  if (yt) {
    return (
      <iframe
        className="aspect-video w-full rounded-xl bg-black"
        src={`https://www.youtube-nocookie.com/embed/${yt}`}
        title={title}
        allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    )
  }

  return (
    <video
      key={url}
      className="aspect-video w-full rounded-xl bg-black"
      src={url}
      controls
      onEnded={onWatched}
    />
  )
}
