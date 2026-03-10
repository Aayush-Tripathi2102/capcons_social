"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SplashScreen() {

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground transition-colors duration-500 overflow-hidden px-4 md:px-8 relative">
      <div className="grid w-full max-w-6xl items-center text-center z-10">
        {/* Screen 1 */}
        <div
          className={`col-start-1 row-start-1 flex flex-col items-center animate-[screen1_1s_ease-in-out_forwards] delay-1000`}
        >
          <div className="mb-10 md:mb-14 px-4">
            <h1 className="text-sm md:text-base font-medium mb-2 text-foreground tracking-tight">
              Experience the Future of Networking.
            </h1>
            <p className="text-muted-foreground text-sm max-w-2xl mx-auto leading-relaxed">
              Capcons lets you own an{" "}
              <span className="italic font-medium">ecosystem</span> with your{" "}
              <span className="italic font-medium">brand</span>,
              <br className="hidden sm:inline" /> your{" "}
              <span className="italic font-medium">economics</span>, and your{" "}
              <span className="italic font-medium">rules</span>.
            </p>
          </div>

          <div className="relative w-full max-w-[95%] md:max-w-5xl aspect-[2/1] xs:aspect-[2.5/1] sm:aspect-[3.5/1] mx-auto">
            {/* Left Flower Decoration */}
            <svg
              viewBox="0 0 200 200"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute hidden sm:block -left-12 -bottom-16 w-48 h-48 sm:left-6 sm:-bottom-1 md:-bottom-4 md:-left-2 lg:left-14 lg:-bottom-8 xl:-left-18 xl:-bottom-14 sm:w-44 sm:h-44 md:w-52 md:h-52 xl:w-72 xl:h-72 z-0 text-primary opacity-60 rotate-5 dark:opacity-50"
            >
              <path
                d="M100 100 C 20 0, -20 80, 100 100 C -20 120, 20 200, 100 100 C 180 200, 220 120, 100 100 C 220 80, 180 0, 100 100 Z"
                fill="currentColor"
                fillOpacity="0.1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.6"
              />
            </svg>

            {/* Right Starburst Decoration */}
            <svg
              viewBox="0 0 200 200"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute hidden sm:block right-12 -top-12 w-38 h-38 sm:right-4 md:-top-20 md:right-8 md:-top-22 lg:right-8 lg:-top-20 xl:-right-24 xl:-top-24 sm:w-44 sm:h-44 md:w-52 md:h-52 xl:w-72 xl:h-72 z-0 text-primary opacity-60 dark:opacity-40"
            >
              <path
                d="M100 10 L115 70 L175 45 L135 90 L195 115 L135 125 L160 180 L115 140 L85 195 L80 140 L20 160 L65 115 L5 85 L70 80 L30 25 L85 65 Z"
                fill="currentColor"
                fillOpacity="0.1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.6"
              />
            </svg>

            <div className="absolute left-1/2 -translate-x-1/2 rounded-full overflow-hidden bg-muted shadow-2xl ring-4 ring-background z-10 transition-transform duration-700 lg:h-[15rem] h-[8rem] md:h-[10rem] w-[22rem] sm:w-[30rem] md:w-[40rem] lg:w-[50rem] xl:w-[60rem]">
              <Image
                src="/splash/screen1.png"
                alt="Networking ecosystem collage"
                className="object-cover"
                priority
                fill
              />
            </div>
          </div>
        </div>

        {/* Screen 2 */}
        <div
          className={`col-start-1 row-start-1 flex flex-col opacity-0 items-center animate-[screen2_1s_ease-in-out_1s_forwards] delay-1000`}
        >
          <div className="mb-10 px-4">
            <h1 className="text-sm md:text-base font-medium mb-2 text-foreground tracking-tight">
              Connect with Friends and Family.
            </h1>
            <p className="text-muted-foreground text-sm max-w-2xl mx-auto leading-relaxed">
              Create a <span className="italic font-medium">profile</span>,
              discover new <span className="italic font-medium">content</span>,
              and <span className="italic font-medium">connect</span>
              <br className="hidden sm:inline" /> with others who share your{" "}
              <span className="italic font-medium">passions</span>.
            </p>
          </div>

          <div className="relative w-full max-w-[95%] md:max-w-5xl aspect-[2/1] xs:aspect-[2.5/1] sm:aspect-[3.5/1] mx-auto">
            {/* Left Flower Decoration */}
            <svg
              viewBox="0 0 200 200"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute hidden sm:block -left-12 -bottom-16 w-48 h-48 sm:left-6 sm:-bottom-1 md:-bottom-4 md:-left-2 lg:left-14 lg:-bottom-8 xl:-left-18 xl:-bottom-14 sm:w-44 sm:h-44 md:w-52 md:h-52 xl:w-72 xl:h-72 z-0 text-primary opacity-60 rotate-5 dark:opacity-50"
            >
              <path
                d="M100 100 C 20 0, -20 80, 100 100 C -20 120, 20 200, 100 100 C 180 200, 220 120, 100 100 C 220 80, 180 0, 100 100 Z"
                fill="currentColor"
                fillOpacity="0.1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.6"
              />
            </svg>

            {/* Right Starburst Decoration */}
            <svg
              viewBox="0 0 200 200"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute hidden sm:block right-12 -top-12 w-38 h-38 sm:right-4 md:-top-20 md:right-8 md:-top-22 lg:right-8 lg:-top-20 xl:-right-24 xl:-top-24 sm:w-44 sm:h-44 md:w-52 md:h-52 xl:w-72 xl:h-72 z-0 text-primary opacity-60 dark:opacity-40"
            >
              <path
                d="M100 10 L115 70 L175 45 L135 90 L195 115 L135 125 L160 180 L115 140 L85 195 L80 140 L20 160 L65 115 L5 85 L70 80 L30 25 L85 65 Z"
                fill="currentColor"
                fillOpacity="0.1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeOpacity="0.6"
              />
            </svg>

            <div className="absolute left-1/2 -translate-x-1/2 rounded-full overflow-hidden bg-muted shadow-2xl ring-4 ring-background z-10 transition-transform duration-700 lg:h-[15rem] h-[8rem] md:h-[10rem] w-[22rem] sm:w-[30rem] md:w-[40rem] lg:w-[50rem] xl:w-[60rem]">
              <Image
                src="/splash/screen2.png"
                alt="Friends and family collage"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          <Link href="/register">
            <Button size={"lg"}>Start now</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
