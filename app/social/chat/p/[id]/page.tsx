import PrivateChatWrapper from "./PrivateChatWrapper";

export default async function PrivateChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PrivateChatWrapper userId={id} />;
}
