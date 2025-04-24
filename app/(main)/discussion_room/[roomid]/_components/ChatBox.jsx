import { Button } from '@/components/ui/button'
import { api } from '@/convex/_generated/api'
import { AImodelToGenerateFeedbackAndNotes } from '@/services/GlobalServices'
import { useMutation } from 'convex/react'
import { LoaderCircle } from 'lucide-react'
import { useParams } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'sonner'

function ChatBox({ conversation = [],enableFeedbackNotes,coachingOption,language }) {
 
  const [loading,setLoading]=useState(false)
 const updateSummery = useMutation(api.DiscussionRoom.UpdateSummery)
 
 const {roomid}=useParams();
 
 const generateNotes = async()=>{
    setLoading(true)
  try{
    console.log('conversation sent to AI for feedback :::::::::',conversation);

    const result = await AImodelToGenerateFeedbackAndNotes(coachingOption,conversation,language)
    // console.log(result.content);
    console.log('result from AI as feedback :::::::::',result.content);
    
    await updateSummery({
      id:roomid,
      summery: result.content
    })
    setLoading(false)
    toast('Feedback/Notes Saved!')
  }
  catch(err){
  console.log(err);
  setLoading(false)
  toast('Internal server error, Try again')
  
  }
  }
  
  
  return (
    <div>
          <div className=' h-[60vh] bg-secondary border rounded-4xl
       flex flex-col relative p-4 overflow-auto scrollbar-hide'>

      
        {/* <div> */}
            {
                conversation.map((item, index) => (
                    <div className={`flex ${item?.role == 'user' && 'justify-end'} `} key={index}>
                        {item?.role=="assistant"?
                          <h2 className='p-1 px-2 bg-primary mt-2 text-white inline-block rounded-md'>{item?.content}</h2>
                          :
                          <h2 className='p-1 px-2 bg-gray-200 mt-2 inline-block rounded-md flex justify-end'>{item?.content}</h2>
                          
                    }
                        </div>
                ))
            }
        {/* </div> */}
      </div>
      {!enableFeedbackNotes ? <h2 className='mt-4 text-gray-400 text-sm'>
         {/* At the end of your conversation we will automatically generate feedback/notes from your conversation */}
        </h2>
        :<Button onClick={generateNotes} disabled={loading} className='mt-7 w-full'>
           {loading&&<LoaderCircle className='animate-spin'/>}
          Generate Feedback/Notes</Button>
      }
        </div>
  )
}

export default ChatBox