export default function Empty({ text = "空空如也~" }: { text?: string }) {
  return <div className="mogu-empty">{text}</div>;
}
