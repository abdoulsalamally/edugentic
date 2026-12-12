"use client"
import { CoachingOptions } from '@/services/Options'
import { getDiscussionRoom } from '@/services/GlobalServices'
import moment from 'moment'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import ChatBox from '../../discussion_room/[roomid]/_components/ChatBox'
import SummeryBox from './_components/SummeryBox'

function ViewSummery() {
  
  const {roomid} = useParams()

const [DiscussionRoomData, setDiscussionRoomData] = useState()

useEffect(() => {
  let active = true;
  getDiscussionRoom(roomid)
    .then(room => {
      if (active) setDiscussionRoomData(room);
    })
    .catch(error => {
      if (active) toast.error(error.message || "Unable to load session summary.");
    });
  return () => {
    active = false;
  };
}, [roomid])
  
const GetAbstractImages = (option) => {
      const coachingOption=CoachingOptions?.find((item)=>item.name==option)
   
   return coachingOption?.abstract ?? '/ab1.jpg';
    }
  


    return (
        <div className='-mt-10'> 
    <div className='flex justify-between items-end'>
        <div className='flex gap-7 items-center'>
            <Image src={GetAbstractImages(DiscussionRoomData?.coachingOption)} alt='abstract'
            width={100}
            height={100}
            className='w-[70px] h-[70px] rounded-full'
            />
 <div>
          <h2 className='font-bold'>{DiscussionRoomData?.topic}</h2>
          <h2 className='text-gray-400'>{DiscussionRoomData?.coachingOption}</h2>
          </div>
           
        </div>
        <h2 className='text-gray-400 text-sm'>{moment(DiscussionRoomData?._creationTime).fromNow()}</h2>
    </div>

<div className='grid grid-cols-1 lg:grid-cols-4 gap-5 mt-5'>
    <div className='col-span-2'>
        <h2 className='text-lg font-bold mb-6'>Summary of your conversation</h2>
        <SummeryBox summery={DiscussionRoomData?.summery} />
    </div>

    <div className='col-span-2'>
    <h2 className='text-lg font-bold mb-6'>Your conversation</h2>

     {DiscussionRoomData?.conversation && <ChatBox conversation={DiscussionRoomData?.conversation}
            enableFeedbackNotes={false}
        />
    }
    </div>
</div>

    </div>

  )
}

export default ViewSummery