"use client";
import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { CalendarIcon } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export default function DescriptionPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  return (
    <>
      <section className="flex w-full max-w-md flex-col items-center gap-8 py-16">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <h1 className="text-base font-medium leading-tight tracking-tight text-foreground">
            Tell us about yourself
          </h1>
          <p className="text-sm text-muted-foreground">
            Add your date of birth and a short description.
          </p>
        </div>

        <div className="flex flex-col gap-4 max-w-sm w-full mx-auto">
          <InputGroup>
            <Popover>
              <PopoverTrigger className={"flex w-full! justify-between"}>
                <InputGroupInput
                  aria-label="Date of Birth"
                  placeholder="Date of Birth"
                  type="search"
                  readOnly
                  value={date ? date.toLocaleDateString() : ""}
                  className="*:[input]:cursor-pointer w-full!"
                />
                <InputGroupAddon align="inline-end">
                  <button className="flex items-center justify-center gap-2 mr-2 cursor-pointer">
                    <CalendarIcon aria-hidden="true" className="size-5!" />
                  </button>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      captionLayout="dropdown"
                      endMonth={new Date(2030, 11)}
                      mode="single"
                      onSelect={setDate}
                      selected={date}
                      startMonth={new Date(1930, 0)}
                    />
                  </PopoverContent>
                </InputGroupAddon>
              </PopoverTrigger>
            </Popover>
          </InputGroup>
          <Textarea placeholder="Description" />
          {/* <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => ( */}
          <Button type="submit" className="rounded-full px-8 text-white self-center">
            Next
          </Button>
          {/* )}
        </form.Subscribe> */}
        </div>
      </section>
    </>
  );
}
