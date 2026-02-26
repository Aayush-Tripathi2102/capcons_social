"use client";
import { forwardRef, type JSX, useRef } from "react";
import { DotLottieReact, type Mode } from "@lottiefiles/dotlottie-react";

export type LottieProps = {
  iconMode?: Mode;
  className?: string;
  isAutoPlay?: boolean;
};

export const LottieLoader = forwardRef<HTMLDivElement, LottieProps>(
  ({ iconMode, isAutoPlay, ...props }, ref): JSX.Element => {
    const iconRef = useRef<any>(null);

    return (
      <div className="flex justify-center items-center fixed inset-0 z-[9999999999999999999999999999999999999] overflow-hidden dark:bg-linear-to-tr dark:from-mineshaft-700 dark:via-mineshaft-800 dark:to-bunker-700">
        <div className="relative w-32 aspect-square">
          <div
            onMouseEnter={() => iconRef.current?.play?.()}
            onMouseLeave={() => iconRef.current?.stop?.()}
            {...props}
            ref={ref}
          >
            <DotLottieReact
              dotLottieRefCallback={(instance) => {
                iconRef.current = instance;
              }}
              mode={iconMode}
              src="https://lottie.host/791abb1c-94fa-47f9-9950-3ac3c16a5d9d/rZqgUTsGwz.lottie"
              loop
              autoplay={true}
              className="h-full w-full"
            />
          </div>
        </div>
      </div>
    );
  }
);
