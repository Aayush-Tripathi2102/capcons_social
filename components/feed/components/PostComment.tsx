import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group';
import { EyeOffIcon, EyeIcon, ArrowUp } from 'lucide-react';
import React from 'react'

export default function PostComment() {
  return (
    <InputGroup>
      <InputGroupInput
        aria-label="Post your comment"
        placeholder="Post your comment"
        type={"text"}
        className={"text-xs sm:text-sm *:[input]:text-xs"}
      />
      <InputGroupAddon align="inline-end" className='py-1 -ms-1!'>
        <Button size={"icon-sm"}>
          <ArrowUp className='size-4' />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}
