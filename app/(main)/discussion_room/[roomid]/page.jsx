"use client"
import { Button } from '@/components/ui/button'
import {
  AImodel,
  getDiscussionRoom,
  getToken,
  saveDiscussionConversation,
} from '@/services/GlobalServices'
import { CoachingExpert } from '@/services/Options'
import { Loader2Icon } from 'lucide-react'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import ChatBox from './_components/ChatBox'
import { toast } from 'sonner'
import { UserContext } from '@/app/_context/UserContext'
import Webcam from 'react-webcam'

const STREAM_SAMPLE_RATE = 16_000;
const PCM_BYTES_PER_SAMPLE = 2;
const PCM_FRAME_DURATION_MS = 50;
const PCM_FRAME_BYTES = STREAM_SAMPLE_RATE * PCM_BYTES_PER_SAMPLE * PCM_FRAME_DURATION_MS / 1000;
const PCM_MIN_FRAME_BYTES = STREAM_SAMPLE_RATE * PCM_BYTES_PER_SAMPLE * 20 / 1000;
const WAV_HEADER_BYTES = 44;

function DiscussionRoom() {
  
    const {roomid} = useParams() 
  const [DiscussionRoomData, setDiscussionRoomData] = useState()
 const {setUserData} = useContext(UserContext)
  const [expert, setExpert] = useState()
 const [enableMic,setEnableMic] = useState(false)
 const [transcribe,setTranscribe] = useState(null)
 const [loading, setLoading]= useState(false)
 const [enableFeedback, setEnableFeedback] = useState(false)
 const[conversation,setConversation]=useState([])
 const conversationRef = useRef([])
 const recorder = useRef(null)
const streamingSocket = useRef(null)
 const microphoneStream = useRef(null)
 const audioElement = useRef(null)
const audioQueue = useRef([])
const activeAudioUrl = useRef(null)
const isAudioPlaying = useRef(false)
 const pcmBuffer = useRef(new Uint8Array(0))
 const audioSendQueue = useRef(Promise.resolve())

  const addConversationMessage = useCallback(message => {
    conversationRef.current = [...conversationRef.current, message];
    setConversation(conversationRef.current);
  }, []);

  const updateAssistantMessage = useCallback(content => {
    const messages = [...conversationRef.current];
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === "assistant") {
      messages[messages.length - 1] = { ...lastMessage, content };
    } else {
      messages.push({ role: "assistant", content });
    }
    conversationRef.current = messages;
    setConversation(messages);
  }, []);

  const playNextAudioChunk = useCallback(() => {
    const audio = audioElement.current;
    if (!audio || isAudioPlaying.current || audioQueue.current.length === 0) return;

    const url = audioQueue.current.shift();
    activeAudioUrl.current = url;
    isAudioPlaying.current = true;
    audio.src = url;
    audio.play().catch(error => {
      isAudioPlaying.current = false;
      activeAudioUrl.current = null;
      URL.revokeObjectURL(url);
      audio.removeAttribute("src");
      audio.load();
      if (error.name === "NotAllowedError") {
        toast.message("The browser blocked automatic speech playback.");
        audioQueue.current.forEach(queuedUrl => URL.revokeObjectURL(queuedUrl));
        audioQueue.current = [];
      } else {
        console.error("Unable to play synthesized speech:", error);
        toast.error("Generated speech audio could not be played.");
      }
      playNextAudioChunk();
    });
  }, []);

  const enqueueAudioChunk = useCallback(encodedAudio => {
    const binary = window.atob(encodedAudio);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    const audioBlob = new Blob([bytes], { type: "audio/mpeg" });
    audioQueue.current.push(URL.createObjectURL(audioBlob));
    playNextAudioChunk();
  }, [playNextAudioChunk]);

  const finishAudioChunk = useCallback(error => {
    const url = activeAudioUrl.current;
    if (!url) return;
    activeAudioUrl.current = null;
    isAudioPlaying.current = false;
    URL.revokeObjectURL(url);
    const audio = audioElement.current;
    audio?.removeAttribute("src");
    audio?.load();
    if (error) {
      console.error("Synthesized speech playback failed:", error);
      toast.error("Generated speech audio could not be played.");
    }
    playNextAudioChunk();
  }, [playNextAudioChunk]);

  useEffect(() => {
    let active = true;
    getDiscussionRoom(roomid)
      .then(room => {
        if (!active) return;
        setDiscussionRoomData(room);
        setExpert(CoachingExpert.find(item => item.name === room.expertName));
      })
      .catch(error => {
        if (active) toast.error(error.message || "Unable to load discussion room.");
      });
    return () => {
      active = false;
    };
  }, [roomid])


  const connectToServer = async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const endpoint = new URL("wss://streaming.assemblyai.com/v3/ws");
      endpoint.searchParams.set("sample_rate", STREAM_SAMPLE_RATE.toString());
      endpoint.searchParams.set("speech_model", "assemblyai-stt-3-7-realtime-agent");
      endpoint.searchParams.set("token", token);

      const socket = new WebSocket(endpoint.toString());
      streamingSocket.current = socket;
      socket.addEventListener("close", () => {
        if (streamingSocket.current !== socket) return;
        microphoneStream.current?.getTracks().forEach(track => track.stop());
        microphoneStream.current = null;
        recorder.current = null;
        streamingSocket.current = null;
        setEnableMic(false);
      });
      socket.addEventListener("message", event => {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch (error) {
          console.error("Unable to parse a speech recognition message:", error.message);
          return;
        }

        if (message.type === "Error") {
          console.error("AssemblyAI streaming error:", message.error);
          toast.error(message.error || "Speech recognition failed.");
          return;
        }

        if (message.type === "Turn" && typeof message.transcript === "string") {
          setTranscribe(message.transcript);
          if (message.end_of_turn && message.transcript.trim()) {
            addConversationMessage({
              role: "user",
              content: message.transcript,
            });
          }
        }
      });

      await new Promise((resolve, reject) => {
        const timeout = window.setTimeout(() => {
          cleanup();
          reject(new Error("Timed out connecting to speech recognition."));
        }, 15_000);
        const cleanup = () => {
          window.clearTimeout(timeout);
          socket.removeEventListener("open", handleOpen);
          socket.removeEventListener("error", handleError);
          socket.removeEventListener("close", handleClose);
        };
        const handleOpen = () => {
          cleanup();
          resolve();
        };
        const handleError = () => {
          cleanup();
          reject(new Error("Unable to connect to speech recognition."));
        };
        const handleClose = () => {
          cleanup();
          reject(new Error("Speech recognition closed before connecting."));
        };
        socket.addEventListener("open", handleOpen, { once: true });
        socket.addEventListener("error", handleError, { once: true });
        socket.addEventListener("close", handleClose, { once: true });
      });

      microphoneStream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      pcmBuffer.current = new Uint8Array(0);
      audioSendQueue.current = Promise.resolve();
      const RecordRTCInstance = (await import("recordrtc")).default;
      recorder.current = new RecordRTCInstance(microphoneStream.current, {
        type: "audio",
        mimeType: "audio/wav",
        recorderType: RecordRTCInstance.StereoAudioRecorder,
        timeSlice: 100,
        desiredSampRate: STREAM_SAMPLE_RATE,
        numberOfAudioChannels: 1,
        bufferSize: 1024,
        noWorker: true,
        audioBitsPerSecond: 128000,
        ondataavailable: blob => {
          audioSendQueue.current = audioSendQueue.current.then(async () => {
            if (socket.readyState !== WebSocket.OPEN) return;

            const bytes = new Uint8Array(await blob.arrayBuffer());
            const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
            const isWav =
              bytes.byteLength >= WAV_HEADER_BYTES &&
              String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
              String.fromCharCode(...bytes.subarray(8, 12)) === "WAVE" &&
              String.fromCharCode(...bytes.subarray(36, 40)) === "data" &&
              header.getUint16(22, true) === 1 &&
              header.getUint32(24, true) === STREAM_SAMPLE_RATE &&
              header.getUint16(34, true) === 16;
            const dataLength = isWav ? header.getUint32(40, true) : 0;
            if (!isWav || dataLength > bytes.byteLength - WAV_HEADER_BYTES) {
              throw new Error("Microphone recorder returned invalid 16 kHz PCM audio.");
            }

            const pcm = bytes.subarray(WAV_HEADER_BYTES, WAV_HEADER_BYTES + dataLength);
            const combined = new Uint8Array(pcmBuffer.current.byteLength + pcm.byteLength);
            combined.set(pcmBuffer.current);
            combined.set(pcm, pcmBuffer.current.byteLength);

            let offset = 0;
            while (combined.byteLength - offset >= PCM_FRAME_BYTES) {
              if (socket.readyState !== WebSocket.OPEN) break;
              socket.send(combined.subarray(offset, offset + PCM_FRAME_BYTES));
              offset += PCM_FRAME_BYTES;
              await new Promise(resolve => window.setTimeout(resolve, PCM_FRAME_DURATION_MS));
            }
            pcmBuffer.current = combined.slice(offset);
          }).catch(error => {
            console.error("Unable to stream microphone audio:", error.message);
            toast.error("Audio streaming failed. Please reconnect.");
            socket.close();
          });
        },
      });
      recorder.current.startRecording();
      setEnableMic(true);
      toast("Connected! You may start talking...");
    } catch (error) {
      console.error("Unable to start the voice session:", error);
      toast.error(error.message || "Unable to start the voice session.");
      microphoneStream.current?.getTracks().forEach(track => track.stop());
      microphoneStream.current = null;
      if (streamingSocket.current) {
        streamingSocket.current.close();
        streamingSocket.current = null;
      }
      setEnableMic(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      // Check if conversation array has items
      if (conversation.length > 0 && conversation[conversation.length - 1]?.role === 'user') {
        //Calling AI text Model to get response
        const lastTwoMsg = conversation.slice(-2);
        try {
          const voiceId = DiscussionRoomData?.expertName;
          if (!voiceId) {
            throw new Error("No speech voice is configured for this discussion.");
          }
          let streamedContent = "";
          const result = await AImodel(roomid, lastTwoMsg, voiceId, {
            onToken: content => {
              streamedContent += content;
              updateAssistantMessage(streamedContent);
            },
            onAudio: enqueueAudioChunk,
            onSpeechError: error => {
              console.error("Speech synthesis failed:", error);
              toast.error(error || "Speech could not be generated for this response.");
            },
          });
          setUserData(prev => ({ ...prev, credits: result.credits }));
          if (!streamedContent) {
            updateAssistantMessage(result.message.content);
          }
        } catch (error) {
          toast.error(error.message || "Unable to generate a response.");
        }
      }
    }
    fetchData();
  }, [
    addConversationMessage,
    conversation,
    DiscussionRoomData,
    enqueueAudioChunk,
    roomid,
    setUserData,
    updateAssistantMessage,
  ]);

  useEffect(() => () => {
    audioElement.current?.pause();
    if (activeAudioUrl.current) URL.revokeObjectURL(activeAudioUrl.current);
    audioQueue.current.forEach(url => URL.revokeObjectURL(url));
    audioQueue.current = [];
    activeAudioUrl.current = null;
    isAudioPlaying.current = false;
  }, []);

  const disconnect =async (e) => {
    e.preventDefault();
    setLoading(true);
  
   try {
     if (recorder.current) {
       await new Promise(resolve => recorder.current.stopRecording(resolve));
     }
     await audioSendQueue.current;
     const socket = streamingSocket.current;
     if (socket?.readyState === WebSocket.OPEN) {
       const remainingPcm = pcmBuffer.current;
       if (remainingPcm.byteLength >= PCM_MIN_FRAME_BYTES) {
         socket.send(remainingPcm);
         await new Promise(resolve => window.setTimeout(
           resolve,
           remainingPcm.byteLength / (STREAM_SAMPLE_RATE * PCM_BYTES_PER_SAMPLE) * 1000,
         ));
       }
       pcmBuffer.current = new Uint8Array(0);
       socket.send(JSON.stringify({ type: "Terminate" }));
       await new Promise(resolve => {
         const timeout = window.setTimeout(finish, 2000);
         const handleMessage = event => {
           try {
             if (JSON.parse(event.data).type === "Termination") finish();
           } catch {
             // Ignore non-JSON frames while waiting for session termination.
           }
         };
         function finish() {
           window.clearTimeout(timeout);
           socket.removeEventListener("message", handleMessage);
           resolve();
         }
         socket.addEventListener("message", handleMessage);
       });
     }
     socket?.close();
     await saveDiscussionConversation(roomid, conversationRef.current);
     setEnableFeedback(true);
     toast('Disconnected! Please generate feedback/notes')
   } catch (error) {
     toast.error(error.message || "Unable to save the conversation.");
   } finally {
     streamingSocket.current?.close();
     microphoneStream.current?.getTracks().forEach(track => track.stop());
     microphoneStream.current = null;
     recorder.current = null;
     streamingSocket.current = null;
     pcmBuffer.current = new Uint8Array(0);
     setEnableMic(false);
     setLoading(false);
   }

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
<audio
  ref={audioElement}
  preload="auto"
  onEnded={() => finishAudioChunk()}
  onError={event => finishAudioChunk(event.currentTarget.error)}
/>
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
  {!enableMic ?<Button onClick={connectToServer} disabled={loading || !DiscussionRoomData}>{loading && <Loader2Icon className='animate-spin'/>} Connect</Button>
  :<Button variant="destructive" onClick={disconnect} disabled={loading}>{loading && <Loader2Icon className='animate-spin'/>}Disconnect</Button>}
     </div>
     </div>
   
   
     <div className=''>
       <ChatBox conversation={conversation}
        enableFeedbackNotes={enableFeedback}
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