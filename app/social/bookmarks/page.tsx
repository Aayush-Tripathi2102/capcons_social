import { HomeSidebar } from "../_components/HomeSidebar";
import BookmarksHeader from "./_components/BookmarksHeader";

export default function BookmarkPage() {
  return (
    <>
      <div className="flex-1 bg-card w-full pb-20 min-h-svh">
        <BookmarksHeader />
      </div>
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
