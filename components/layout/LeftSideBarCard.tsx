import React from 'react'
import { Card } from '../ui/card'
import { useGetProfile } from '@/hooks/api';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';

export function LeftSideBarCard() {
    const {data: user} = useGetProfile();
  return (
    <Card className="p-4! flex-col items-center gap-2!">
      <Avatar className='size-10'>
        <AvatarImage src={user?.profile_picture} />
        <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <p className='text-xs text-center'>Get verified on Capcons to boost your <b>search ranking</b>.</p>
      <Button size={"xs"} className='w-full text-white text-xs! font-semibold'>Get Verified</Button>
    </Card>
  );
}
