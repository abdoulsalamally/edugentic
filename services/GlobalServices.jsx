import axios from 'axios'
import OpenAI from "openai"
import { CoachingOptions, CoachingOptionsFrench } from './Options';
import { PollyClient, SynthesizeSpeechCommand } from '@aws-sdk/client-polly';
import { toast } from 'sonner';

export const getToken=async()=>{
    const result = await axios.get('/api/getToken');
    return result.data
}


const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_OPEN_ROUTER,
    dangerouslyAllowBrowser: true
});

export const AImodel = async (topic, coachingOption,language, lastTwoConveration) => {
    try {

        if(language === 'English'){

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
        }
        else if(language === 'French'){

            const option = CoachingOptionsFrench?.find(item => item.name === coachingOption);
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
        }
        else{
           toast.error('Language not supported yet!') 
        }


    } catch (error) {
        console.error('Error in AImodel:', error.message);
        throw error;
    }
};

export const AImodelToGenerateFeedbackAndNotes = async (coachingOption, conversation,language) => {
    try {

        if(language==="English"){
   // Input validation
   if (!coachingOption || !conversation || !Array.isArray(conversation)) {
    throw new Error('Invalid inputs: coachingOption and conversation array are required');
}

// Find coaching option
const option = CoachingOptions?.find(item => item.name === coachingOption);
if (!option) {
    throw new Error(`Coaching option "${coachingOption}" not found.`);
}

// Get summary prompt
const PROMPT = option.summeryPrompt;
if (!PROMPT) {
    throw new Error(`Summary prompt not found for coaching option "${coachingOption}".`);
}

console.log('Processing conversation:', conversation); // Debug log

try {
    // Structure the conversation for the AI
    const messages = [
        { 
            role: "system", 
            content: "You are an AI assistant tasked with analyzing and summarizing the conversation. Provide a detailed summary following the given format." 
        },
        // Add the conversation history
        ...conversation.map(({ content, role }) => ({
            role: role === 'assistant' ? 'assistant' : 'user',
            content: content?.trim() || ''
        })).filter(msg => msg.content), // Remove empty messages
        // Add the summary prompt as the final instruction
        { 
            role: "user", 
            content: `Please analyze the above conversation and provide a summary following this format:\n${PROMPT}`
        }
    ];

    console.log('Sending to AI:', messages); // Debug log

    const completion = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: messages,
        temperature: 0.7, // Add some creativity
        max_tokens: 1000, // Allow longer summary
        presence_penalty: 0.6, // Encourage detailed responses
        frequency_penalty: 0.2 // Reduce repetition
    });

    if (!completion?.choices?.[0]?.message) {
        throw new Error('Invalid response from AI model: ' + JSON.stringify(completion));
    }

    console.log('AI Response:', completion.choices[0].message); // Debug log
    return completion.choices[0].message;

} catch (apiError) {
    console.error('API Error:', apiError.response?.data || apiError.message);
    throw new Error('Failed to generate summary. Please check your OpenRouter settings.');
}
        }
        else if(language==="French")
        {



               // Input validation
        if (!coachingOption || !conversation || !Array.isArray(conversation)) {
            throw new Error('Invalid inputs: coachingOption and conversation array are required');
        }

        // Find coaching option
        const option = CoachingOptionsFrench?.find(item => item.name === coachingOption);
        if (!option) {
            throw new Error(`Coaching option "${coachingOption}" not found.`);
        }

        // Get summary prompt
        const PROMPT = option.summeryPrompt;
        if (!PROMPT) {
            throw new Error(`Summary prompt not found for coaching option "${coachingOption}".`);
        }

        console.log('Processing conversation:', conversation); // Debug log

        try {
            // Structure the conversation for the AI
            const messages = [
                { 
                    role: "system", 
                    content: "Vous êtes un assistant IA chargé d'analyser et de résumer la conversation. Fournissez un résumé détaillé selon le format donné." 
                },
                // Ajouter l'historique de la conversation
                ...conversation.map(({ content, role }) => ({
                    role: role === 'assistant' ? 'assistant' : 'user',
                    content: content?.trim() || ''
                })).filter(msg => msg.content), // Supprimer les messages vides
                // Ajouter le prompt de résumé comme instruction finale
                { 
                    role: "user", 
                    content: `Veuillez analyser la conversation ci-dessus et fournir un résumé selon ce format:\n${PROMPT}`
                }
            ];

            console.log('Sending to AI:', messages); // Debug log

            const completion = await openai.chat.completions.create({
                model: "google/gemini-2.0-flash-001",
                messages: messages,
                temperature: 0.7, // Add some creativity
                max_tokens: 1000, // Allow longer summary
                presence_penalty: 0.6, // Encourage detailed responses
                frequency_penalty: 0.2 // Reduce repetition
            });

            if (!completion?.choices?.[0]?.message) {
                throw new Error('Invalid response from AI model: ' + JSON.stringify(completion));
            }

            console.log('AI Response:', completion.choices[0].message); // Debug log
            return completion.choices[0].message;

        } catch (apiError) {
            console.error('API Error:', apiError.response?.data || apiError.message);
            throw new Error('Failed to generate summary. Please check your OpenRouter settings.');
        }


        }
     
    } catch (error) {
        console.error('Error in AImodelToGenerateFeedbackAndNotes:', error);
        // Return a fallback response instead of throwing
        return {
            role: 'assistant',
            content: "I apologize, but I couldn't generate a summary at this time. Please try again or check the conversation content."
        };
    }
};

export const ConvertTextToSpeech = async (text,expertName,language) => {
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