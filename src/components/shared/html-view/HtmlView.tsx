export default function HtmlView({ content }: { content: any }) {
  return <div className="html-view max-w-full overflow-hidden wrap-break-word" dangerouslySetInnerHTML={{ __html: content }} />
}
