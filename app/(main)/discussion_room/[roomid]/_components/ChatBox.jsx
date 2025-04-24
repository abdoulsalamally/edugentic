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
       
          <div className="bg-blue-50/50 mb-4 p-3 rounded-xl border border-blue-200 flex items-center gap-2">
            {/* <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
              <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
            </svg> */}
            <h2 className="text-sm text-blue-600">
             🤖 The AI voice agent is only available in English at the time being. Say 🎙️ Hello once connected to start!
            </h2>
          </div>
     
      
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