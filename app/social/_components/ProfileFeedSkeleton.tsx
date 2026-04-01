import PostLoader from "@/app/social/_components/PostLoader";

export function ProfileFeedSkeleton() {
  return (
   <>
   {Array.from({ length: 3 }).map((_, i) => (
    <PostLoader key={i}/>
   ))}
   </>
  );
}
