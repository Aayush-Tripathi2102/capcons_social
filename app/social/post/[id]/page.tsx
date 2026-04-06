import { useGetPostById } from '@/hooks/api/feed/queries';
import React, { use } from 'react'
import PostWrapper from './PostWrapper'

export default function PostDetail({params}: {params: Promise<{id: string}>}) {
  const {id} =  use(params);
  return (
    <PostWrapper id={id} />
  )
}
