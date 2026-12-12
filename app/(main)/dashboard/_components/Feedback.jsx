"use client"
import { UserContext } from '@/app/_context/UserContext';
import { Button } from '@/components/ui/button';
import { getDiscussionRooms } from '@/services/GlobalServices';
import { CoachingOptions } from '@/services/Options';
import moment from 'moment';
import Image from 'next/image';
import Link from 'next/link';
import React, { useContext, useEffect, useState } from 'react'
import { toast } from 'sonner';


function Feedback() {

  const {userData} = useContext(UserContext)
   const [discussionRoomList,setDiscussionRoomList]=useState([]);
  
    useEffect(()=>{
      if (!userData) {
        setDiscussionRoomList([]);
        return;
      }
      let active = true;
      getDiscussionRooms()
        .then(result => {
          if (active) setDiscussionRoomList(result);
        })
        .catch(error => {
          if (active) toast.error(error.message || "Unable to load feedback history.");
        });
      return () => {
        active = false;
      };
    },[userData])
  
    const GetAbstractImages = (option) => {
      const coachingOption=CoachingOptions.find((item)=>item.name==option)
   
   return coachingOption?.abstract ?? '/ab1.jpg';
    }
  
   


  return (
    <div>
         <h2 className='font-bold text-xl'>Your Previous feedbacks</h2>
   {discussionRoomList?.length==0&& <h2 className='text-gray-400'>You don't have any previous feedbacks</h2>}
     
     <div className='mt-5'>
       {discussionRoomList.map((item,index)=> (item?.coachingOption=='Mock Interview'||item?.coachingOption=='Ques Ans Prep')&&
       (
         <div key={index} className='group border-b-[1px] pb-3 mb-4 flex justify-between items-center cursor-pointer'>
           <div className='flex gap-7 items-center'>
             <Image src={GetAbstractImages(item?.coachingOption)} alt='abstract'
             width={70} height={70} className='rounded-full h-[50px] w-[50px]'
             /> 
             <div>
               <h2 className='font-bold'>{item.topic}</h2>
               <h2 className='text-gray-400'>{item.coachingOption}</h2>
               <h2 className='text-gray-400 text-sm'>{moment(item._creationTime).fromNow()}</h2>
             </div>
           </div>
              {
                    item.conversation ?(
                      <Link href={'/view-summery/'+item._id}>
                      <Button variant='outline' className='cursor-pointer'>View Feedback</Button>
                      
                      </Link>
                    ):(
                     
                      <Link href={`/discussion_room/`+item._id}>
                      <Button variant='outline' className='cursor-pointer'>Start discussion</Button>
                      
                      </Link>
                    )
                   }
         </div>
       ))}
     </div>
     </div>
  )
}

export default Feedback