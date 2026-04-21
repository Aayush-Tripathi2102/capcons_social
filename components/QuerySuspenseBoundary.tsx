import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { LottieLoader } from "./loader";
import { isAxiosError } from "axios";
import { redirect } from "next/navigation";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import Image from "next/image";
import { NotFoundError, UserNotExistsError } from "@/lib/errors/notFound";
import { IoWarningOutline } from "react-icons/io5";
import { HomeSidebar } from "@/app/social/_components/HomeSidebar";
import CircleHeader from "@/app/social/circle/[circleslug]/_components/CircleHeader";
import { FaUserCircle } from "react-icons/fa";

export const QueryErrorBoundary = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallbackRender={(props) => {
            const error = props.error as Error & { digest?: string };
            // Re-throw Next.js built-in system errors (redirect, notFound)
            if (error?.digest?.startsWith("NEXT_")) {
              throw error;
            }
            if (
              error?.message?.includes("NEXT_REDIRECT") ||
              error?.message?.includes("NEXT_NOT_FOUND")
            ) {
              throw error;
            }

            if (error && isAxiosError(error) && error.status === 401) {
              redirect("/login");
            }
            if (error && error instanceof NotFoundError) {
              return (
                <div className="h-svh w-sch flex justify-center items-center">
                  <Empty className="h-full flex flex-col items-center justify-center">
                    <EmptyHeader className="w-full ">
                      <EmptyMedia
                        variant="default"
                        className="relative mb-0 size-40"
                      >
                        <Image src={"/404.png"} fill alt="empty state" />
                      </EmptyMedia>

                      <EmptyTitle className="text-sm ">
                        User not found
                      </EmptyTitle>

                      <EmptyDescription className="text-xs">
                        The user you&apos;re looking for doesn&apos;t exist in
                        this circle or may have been removed.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </div>
              );
            }
            if (error && error instanceof UserNotExistsError) {
              return (
                <div className="md:max-w-150! w-full min-w-0 pb-20 min-h-svh">
                  <CircleHeader type="user" />

                  <Empty className="h-full flex flex-col items-center justify-center">
                    <EmptyHeader className="w-full ">
                      <EmptyMedia
                        variant="default"
                        className="relative mb-4 size-8"
                      >
                        <FaUserCircle className="size-8"/>
                      </EmptyMedia>

                      <EmptyTitle className="text-sm ">
                        User not found
                      </EmptyTitle>

                      <EmptyDescription className="text-xs">
                        The user you&apos;re looking for doesn&apos;t exist or
                        may have been removed.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </div>
              );
            }
            return (
              <div className="h-svh w-sch flex justify-center items-center">
                <Empty className="h-full flex flex-col items-center justify-center">
                  <EmptyHeader className="w-full ">
                    <EmptyMedia
                      variant="default"
                      className="relative mb-0 size-40"
                    >
                      <Image src={"/404.png"} fill alt="empty state" />
                    </EmptyMedia>

                    <EmptyTitle className="text-sm ">
                      {error?.name || "Error"}
                    </EmptyTitle>

                    <EmptyDescription className="text-xs">
                      {error?.message || "Something went wrong."}
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </div>
            );
          }}
        >
          <Suspense fallback={<LottieLoader />}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};
