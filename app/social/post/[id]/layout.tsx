import { HomeSidebar } from "../../_components/HomeSidebar";

interface ProfileLayoutProps {
  children: React.ReactNode;
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return (
    <>
      <div className="bg-card md:max-w-150! w-full min-w-0 min-h-svh">
        {children}
      </div>
      <div className="w-90 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
