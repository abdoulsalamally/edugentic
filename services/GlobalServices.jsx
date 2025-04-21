import axios from 'axios'
import OpenAI from "openai"
import { CoachingOptions } from './Options';
import { PollyClient, SynthesizeSpeechCommand } from '@aws-sdk/client-polly';

export const getToken=async()=>{
    const result = await axios.get('/api/getToken');
    return result.data
}


const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_OPEN_ROUTER,
    dangerouslyAllowBrowser: true
});

export const AImodel = async (topic, coachingOption, lastTwoConveration) => {
    try {
        const option = CoachingOptions?.find(item => item.name === coachingOption);
        if (!option) {
            throw new Error(`Coaching option "${coachingOption}" not found.`);
        }

        const PROMPT = (option.prompt).replace('{user_topic}', topic);

        try {
            const completion = await openai.chat.completions.create({
                model: "google/gemini-2.0-flash-001",
                messages: [
                    { role: "assistant", content: PROMPT },
                   ...lastTwoConveration
                ],
            });

            if (!completion || !completion.choices || !completion.choices[0]?.message) {
                throw new Error('Invalid response from AI model.');
            }
            console.log('AI Model', completion.choices[0].message);
            return completion.choices[0].message;
        } catch (apiError) {
            console.error('API Error:', apiError.response?.data || apiError.message);
            throw new Error('Failed to fetch AI model response. Please check your OpenRouter settings.');
        }
    } catch (error) {
        console.error('Error in AImodel:', error.message);
        throw error;
    }
};

export const AImodelToGenerateFeedbackAndNotes = async (coachingOption, conversation) => {
    try {
        const option = CoachingOptions?.find(item => item.name === coachingOption);
        if (!option) {
        const PROMPT = option.summeryPrompt;
        if (!PROMPT) {
            throw new Error(`Summary prompt not found for coaching option "${coachingOption}".`);
        }
        }

        const PROMPT = (option.summeryPrompt);

        try {
            const completion = await openai.chat.completions.create({
                model: "google/gemini-2.0-flash-001",
                messages: [
                    ...conversation,
                    { role: "assistant", content: PROMPT }
                ],
            });

            console.log('AI Model', completion.choices[0]?.message);
            return completion.choices[0]?.message;
        } catch (apiError) {
            console.error('API Error:', apiError.response?.data || apiError.message);
            throw new Error('Failed to fetch AI model response. Please check your OpenRouter settings.');
        }
    } catch (error) {
        console.error('Error in AImodel:', error.message);
        throw error;
    }
};

export const ConvertTextToSpeech = async (text,expertName) => {
const pollyClient = new PollyClient({
    region: 'us-east-2',
    credentials: {
        accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY,
    },
})

const command=new SynthesizeSpeechCommand({
    Text:text,
    OutputFormat:'mp3',
    VoiceId:expertName
})

try{
const {AudioStream} = await pollyClient.send(command)
const audioArrayBuffer = await AudioStream.transformToByteArray();
const audioBlob= new Blob([audioArrayBuffer],{type:'audio/mp3'})

const audioUrl = URL.createObjectURL(audioBlob);

return audioUrl

}catch(e){
  console.log(e);
  
}
}