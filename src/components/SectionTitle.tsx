export default function SectionTitle({ children, as: Heading = "h2" }: { children: string; as?: "h1" | "h2" }) {
  return <Heading className="mb-10 text-3xl font-semibold tracking-tight text-text-main">{children}</Heading>;
}
