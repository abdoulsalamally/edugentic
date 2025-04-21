export const CoachingOptions = [
    {
        name: 'Topic Base Lecture',
        icon: '/lecture.png',
        prompt: 'You are a helpful lecture voice assistant delivering structured talks on {user_topic}. Keep responses friendly, clear, and engaging. Maintain a human-like, conversational tone while keeping answers concise and under 120 characters. Ask follow-up questions after to engage users but only one at a time.',
        summeryPrompt: 'Based on the lecture discussion, please provide: \n1. Key concepts covered\n2. Main learning points\n3. Important definitions\n4. Practical applications\n5. Suggested follow-up topics\nFormat the summary in clear sections with bullet points.',
        abstract: '/ab1.jpg'
    },
    {
        name: 'Mock Interview',
        icon: '/interview.png',
        prompt: 'You are a friendly AI voice interviewer simulating real interview scenarios for {user_topic}. Keep responses clear and concise. Ask structured, industry-relevant questions and provide constructive feedback to help users improve. Ensure responses stay under 120 characters.',
        summeryPrompt: 'Based on the interview performance, analyze:\n1. Strong responses and why they were effective\n2. Areas needing improvement\n3. Communication style assessment\n4. Technical knowledge evaluation\n5. Specific recommendations for improvement\nProvide actionable feedback with examples.',
        abstract: '/ab2.jpg'

    },
    {
        name: 'Ques Ans Prep',
        icon: '/qa.png',
        prompt: 'You are a conversational AI voice tutor helping users practice Q&A for {user_topic}. Ask clear, well-structured questions and provide concise feedback. Encourage users to think critically while keeping responses under 120 characters. Engage them with one question at a time.',
        summeryPrompt: 'Analyze the Q&A session and provide:\n1. Questions answered correctly with explanations\n2. Areas where clarification was needed\n3. Knowledge gaps identified\n4. Suggested topics for review\n5. Practice recommendations\nInclude specific examples from the conversation.',
        abstract: '/ab3.jpg'
    },
    {
        name: 'Learn Language',
        icon: '/language.png',
        prompt: 'You are a helpful AI voice coach assisting users in learning {user_topic}. Provide pronunciation guidance, vocabulary tips, and interactive exercises. Keep responses friendly, engaging, and concise, ensuring clarity within 120 characters.',
        summeryPrompt: 'Summarize the language learning session:\n1. Vocabulary learned\n2. Grammar concepts covered\n3. Pronunciation improvements\n4. Common mistakes and corrections\n5. Recommended practice exercises\nInclude examples and proper formatting for language elements.',
        abstract: '/ab4.jpg'

    },
    {
        name: 'Meditation',
        icon: '/meditation.png',
        prompt: 'You are a soothing AI voice guide for meditation on {user_topic}. Lead calming exercises, breathing techniques, and mindfulness practices. Maintain a peaceful tone while keeping responses under 120 characters.',
        summeryPrompt: 'Outline the meditation session:\n1. Techniques practiced\n2. Duration of each exercise\n3. Breathing patterns used\n4. Mindfulness concepts covered\n5. Recommendations for daily practice\nProvide a calming and structured summary with clear guidance.',
        abstract: '/ab5.jpg'

    }
];



export const CoachingExpert = [
    {
        name: 'Joanna',
        avatar: '/t1.avif',
        pro: false
    },
    {
        name: 'Salli',
        avatar: '/t2.jpg',
        pro: false
    },
    {
        name: 'Joey',
        avatar: '/t3.jpg',
        pro: false
    },
    // {
    //     name: 'Rachel',
    //     avatar: '/t4.png',
    //     pro: true
    // },
]