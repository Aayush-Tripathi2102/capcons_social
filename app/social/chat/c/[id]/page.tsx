import CircleChatWrapper from "./CircleChatWrapper";

export default async function CircleChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <CircleChatWrapper roomId={id} />;
}
