/** Each word in its own mask, so the motion layer can raise them one by one. Plain text without script. */
export default function Words({ text }: { text: string }) {
  const words = text.trim().split(/\s+/)
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="w"><span>{w}</span></span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </>
  )
}
