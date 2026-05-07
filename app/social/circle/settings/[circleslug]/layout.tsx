import CircleAuthWrapper from "./CircleAuthWrapper";

export default async function CircleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ circleslug: string }>;
}) {
  const { circleslug } = await params;

  return (
    <CircleAuthWrapper circleslug={circleslug}>{children}</CircleAuthWrapper>
  );
}
