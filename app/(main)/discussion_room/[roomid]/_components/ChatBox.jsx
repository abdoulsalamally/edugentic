import { Button } from '@/components/ui/button'
import { AImodelToGenerateFeedbackAndNotes } from '@/services/GlobalServices'
import { LoaderCircle } from 'lucide-react'
import { useParams } from 'next/navigation'
import React, { useContext, useState } from 'react'
import { toast } from 'sonner'
import { UserContext } from '@/app/_context/UserContext'

function ChatBox({ conversation = [],enableFeedbackNotes }) {
 
  const [loading,setLoading]=useState(false)
 const {setUserData} = useContext(UserContext)
 const {roomid}=useParams();
 
 const generateNotes = async()=>{
    setLoading(true)
  try{
    const result = await AImodelToGenerateFeedbackAndNotes(roomid)
    setUserData(prev => ({ ...prev, credits: result.credits }));
    setLoading(false)
    toast('Feedback/Notes Saved!')
  }
  catch(err){
  setLoading(false)
  toast.error(err.message || 'Unable to generate feedback. Try again.')
  
  }
  }
  
  
  return (
    <div>
          <div className=' h-[60vh] bg-secondary border rounded-4xl
       flex flex-col relative p-4 overflow-auto scrollbar-hide'>
       
          <div className="bg-[#eef2e9] mb-4 p-3 rounded-xl border border-[#d9e3ca] flex items-center gap-2">
            <h2 className="text-sm text-[#385543]">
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