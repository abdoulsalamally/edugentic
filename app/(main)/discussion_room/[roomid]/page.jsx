"use client"
import { Button } from '@/components/ui/button'
import { api } from '@/convex/_generated/api'
import { AImodel, ConvertTextToSpeech, getToken } from '@/services/GlobalServices'
import { CoachingExpert } from '@/services/Options'
import { UserButton } from '@stackframe/stack'
import { RealtimeTranscriber } from 'assemblyai'
import { useMutation, useQuery } from 'convex/react'
import { Loader, Loader2Icon } from 'lucide-react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import React, { useContext, useEffect, useRef, useState } from 'react'
import ChatBox from './_components/ChatBox'
import { toast } from 'sonner'
import { UserContext } from '@/app/_context/UserContext'
import Webcam from 'react-webcam'

const RecordRTC = dynamic(()=> import('recordrtc'), {ssr:false});
// import RecordRTC from 'recordrtc'

function DiscussionRoom() {
  
    const {roomid} = useParams() 
  const DiscussionRoomData = useQuery(api.DiscussionRoom.GetDiscussionRoom, {id:roomid})
const updateUSerToken = useMutation(api.users.UpdateUserToken)
 const {userData, setUserData} = useContext(UserContext)
  const [expert, setExpert] = useState()
 const [enableMic,setEnableMic] = useState(false)
 const [transcribe,setTranscribe] = useState(null)
 const [loading, setLoading]= useState(false)
 const [audioUrl, setAudioUrl] = useState()
 const [enableFeedback, setEnableFeedback] = useState(false)
 const[conversation,setConversation]=useState([])
 console.log('DiscussionRoom',DiscussionRoomData)
 const recorder = useRef(null)
const realTimeTranscriber = useRef(null)
const UpdateConversation = useMutation(api.DiscussionRoom.UpdateConversation)
 let silenceTimeout;
 let texts={};

  useEffect(() => {
    if (DiscussionRoomData) {
      const Expert = CoachingExpert?.find((item) => item.name == DiscussionRoomData?.expertName);
      console.log('expert',Expert)
      setExpert(Expert)
    }
  }, [DiscussionRoomData])


  const connectToServer = async () => {
    setEnableMic(true);
   setLoading(true);
    //Init Assembly AI
    realTimeTranscriber.current= new RealtimeTranscriber({
      token: await getToken(),
      sample_rate:16_000
    })

    realTimeTranscriber.current.on('transcript', async(transcript) => {
    //  console.log(transcript);
let msg ="";

if(transcript.message_type=="FinalTranscript"){
  console.log('FinalTranscript caught',transcript);
  //If the message is final, we can send it to the AI model

  setConversation(prev=>[...prev,{
    role:'user',
    content:transcript.text
  }]);

  await updateUserTokenMethod(transcript.text);//Update user generated content
}
     texts[transcript.audio_start] = transcript?.text;
     const keys = Object.keys(texts);
     keys.sort((a, b) => a - b);

     for (const key of keys) {
       if (texts[key]) {
         msg+= `${texts[key]}`;
       }
     }


     setTranscribe(msg);

    })

    await realTimeTranscriber.current.connect()
setLoading(false);

    toast('Connected! You may start talking...')

    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      try {
        // Request microphone access
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  
        // Dynamically import RecordRTC to ensure it's loaded
        const RecordRTCInstance = (await import("recordrtc")).default;
  
        // Initialize the recorder
        recorder.current = new RecordRTCInstance(stream, {
          type: "audio",
          mimeType: "audio/webm;codecs=pcm",
          recorderType: RecordRTCInstance.StereoAudioRecorder,
          timeSlice: 250,
          desiredSampRate: 16000,
          numberOfAudioChannels: 1,
          bufferSize: 4096,
          audioBitsPerSecond: 128000,
          ondataavailable: async (blob) => {
            if(!realTimeTranscriber.current) return;
            // Reset the silence detection timer on audio input
            clearTimeout(silenceTimeout);
            const buffer = await blob.arrayBuffer();
            // console.log("Recording", buffer);
            realTimeTranscriber.current.sendAudio(buffer);
  
            // Restart the silence detection timer
            silenceTimeout = setTimeout(() => {
              console.log("Silence detected, stopping talking...");
              // Handle user stopped talking (e.g., send final transcript)
            }, 2000);
          },
        });
  
        // Start recording
        recorder.current.startRecording();
        console.log("Recording started successfully");
      } catch (error) {
        console.error("Error accessing microphone or initializing recorder:", error);
        setEnableMic(false);
      }
    }
  };

  useEffect(() => {
    async function fetchData() {
      // Check if conversation array has items
      if (conversation.length > 0 && conversation[conversation.length - 1]?.role === 'user') {
        //Calling AI text Model to get response
        const lastTwoMsg = conversation.slice(-2);
        const aiResp = await AImodel(
          DiscussionRoomData?.topic,
          DiscussionRoomData?.coachingOption,
          DiscussionRoomData?.language,
          lastTwoMsg
        );
  
        const url = await ConvertTextToSpeech(aiResp.content, DiscussionRoomData.expertName,DiscussionRoomData?.language);
        console.log(url);
        setAudioUrl(url);
  
        setConversation(prev => [...prev, aiResp]);
        await updateUserTokenMethod(aiResp.content); //Update Ai generated content
      }
    }
    fetchData();
  }, [conversation]);

  const disconnect =async (e) => {
    e.preventDefault();
    setLoading(true);
  
   await realTimeTranscriber.current.close()

   recorder.current.pauseRecording();
   recorder.current=null;
   setEnableMic(false);
   await UpdateConversation({
    id:DiscussionRoomData._id,
    conversation: conversation
   })
   setLoading(false);
   setEnableFeedback(true);
   toast('Disconnected! Please generate feedback/notes')

  }


  const updateUserTokenMethod= async(text)=>{
    const tokenCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const result = await updateUSerToken({
    id:userData._id,
    credits:Number(userData.credits)-Number(tokenCount)  
  })

  setUserData(prev=>({
    ...prev,
    credits:Number(userData.credits)-Number(tokenCount)
  }))
  }

    return (
    <div className='-mt-12'>
      <h2 className='text-md font-bold'>{DiscussionRoomData?.coachingOption} ➡️ {DiscussionRoomData?.topic}</h2>
      <div className='mt-3 grid grid-cols-1 lg:grid-cols-3 gap-10'>
    <div className='lg:col-span-2'>

    <div className='lg:col-span-2 h-[60vh] bg-secondary border rounded-4xl
       flex flex-col justify-center items-center relative'>
{expert?.avatar ? (
  <Image src={expert.avatar} alt="Avatar" width={200} height={200} 
  className='h-[80px] w-[80px] rounded-full object-cover animate-pulse' />
) : null}
<h2 className='text-gray-500'>{expert?.name}</h2>
<audio src={audioUrl} type="audio/mp3" autoPlay/>
{/* <div className='p-5 bg-gray-200 px-10 rounded-lg absolute bottom-10 right-10'>
  <UserButton/>
</div> */}
<div className='absolute bottom-10 right-10'>
<Webcam height={80}
width={130}
className='rounded-2xl'
/>
</div>
     </div>
     <div className='mt-5 flex justify-center items-center'>
  {!enableMic ?<Button onClick={connectToServer} disabled={loading}>{loading && <Loader2Icon className='animate-spin'/>} Connect</Button>
  :<Button variant="destructive" onClick={disconnect} disabled={loading}>{loading && <Loader2Icon className='animate-spin'/>}Disconnect</Button>}
     </div>
     </div>
   
   
     <div className=''>
       <ChatBox conversation={conversation}
        enableFeedbackNotes={enableFeedback}
        coachingOption={DiscussionRoomData?.coachingOption}
        language={DiscussionRoomData?.language}
        />
      </div>
    </div>
    <div>
      <h2>{transcribe}</h2>
    </div>
      </div>
  
  )
}

export default DiscussionRoom