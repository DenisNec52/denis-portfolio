export default function SectionTitle({ children, as: Heading = "h2" }: { children: string; as?: "h1" | "h2" }) {
  return (
    <div className="mb-12">
      <Heading className="text-3xl font-bold text-text-main">{children}</Heading>
      <span className="mt-3 block h-1 w-12 rounded bg-skin" />
    </div>
  );
}
