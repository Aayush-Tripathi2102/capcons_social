import SettingWrapper from "./SettingWrapper";

export default async function ChatSettingsForParticularId({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SettingWrapper userId={id} />;
}
