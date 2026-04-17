"use client";
import { EmptyChatInbox } from "@/app/social/chat/_components/EmptyChatInbox";
import React, { useState, useRef, useEffect } from "react";
import ChatHeader from "../../_components/ChatHeader";
import { ChatBubble } from "../../_components/ChatBubble";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { SendIcon } from "lucide-react";

export default function PrivateChatPage() {
  const [chatArr, setChatArr] = useState<{ id: string; message: string; date: string }[]>([]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatArr]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setChatArr((prev) => [
      ...prev,
      { id: Date.now().toString(), message: input.trim(), date: new Date().toISOString() },
    ]);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full overflow-hidden w-full relative">
      <ChatHeader type="user" username="ConceptKart024" />
      
      <div className="flex-1 overflow-y-auto scrollbar-hidden p-4 flex flex-col gap-1 min-h-0">
        {chatArr.length === 0 ? (
          <EmptyChatInbox type="user" mode="window" />
        ) : (
          chatArr.map((msg, idx) => (
            <ChatBubble
              key={msg.id}
              message={msg.message}
              isFirstMessageInAWhile={idx === 0 || idx % 3 === 0}
              date={msg.date}
            />
          ))
        )}
        <div ref={endRef} className="h-0 shrink-0" />
      </div>

      <div className="p-4 bg-background border-t shrink-0">
        <form onSubmit={handleSend} className="w-full">
          <InputGroup>
            <InputGroupInput 
              placeholder="Write a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <InputGroupAddon align="inline-end" className="pr-2.5!">
              <Button size="icon-sm" variant="ghost" type="submit" disabled={!input.trim()}>
                <SendIcon className="size-4 opacity-70" />
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </div>
  );
}
