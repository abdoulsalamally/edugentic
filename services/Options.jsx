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


export const CoachingOptionsFrench = [
    {
        name: 'Topic Base Lecture',
        icon: '/lecture.png',
        prompt: 'Vous êtes un assistant vocal de cours utile donnant des exposés structurés sur {user_topic}. Gardez les réponses amicales, claires et engageantes. Maintenez un ton humain et conversationnel tout en gardant les réponses concises et sous 120 caractères. Posez des questions de suivi pour engager les utilisateurs, une seule à la fois.',
        summeryPrompt: 'Sur la base de la discussion du cours, veuillez fournir : \n1. Concepts clés abordés\n2. Points d\'apprentissage principaux\n3. Définitions importantes\n4. Applications pratiques\n5. Sujets de suivi suggérés\nFormatez le résumé en sections claires avec des puces.',
        abstract: '/ab1.jpg'
    },
    {
        name: 'Mock Interview',
        icon: '/interview.png',
        prompt: 'Vous êtes un interviewer IA amical simulant des scénarios d\'entretien réels pour {user_topic}. Gardez les réponses claires et concises. Posez des questions structurées et pertinentes pour l\'industrie et fournissez des retours constructifs. Assurez-vous que les réponses restent sous 120 caractères.',
        summeryPrompt: 'Basé sur la performance de l\'entretien, analysez :\n1. Les réponses fortes et pourquoi elles étaient efficaces\n2. Les domaines à améliorer\n3. Évaluation du style de communication\n4. Évaluation des connaissances techniques\n5. Recommandations spécifiques d\'amélioration\nFournissez des retours pratiques avec des exemples.',
        abstract: '/ab2.jpg'
    },
    {
        name: 'Ques Ans Prep',
        icon: '/qa.png',
        prompt: 'Vous êtes un tuteur vocal IA conversationnel aidant les utilisateurs à pratiquer les Q&R pour {user_topic}. Posez des questions claires et structurées et fournissez des retours concis. Encouragez la réflexion critique tout en gardant les réponses sous 120 caractères.',
        summeryPrompt: 'Analysez la session de Q&R et fournissez :\n1. Questions correctement répondues avec explications\n2. Domaines nécessitant des clarifications\n3. Lacunes identifiées\n4. Sujets suggérés pour révision\n5. Recommandations de pratique\nIncluez des exemples spécifiques de la conversation.',
        abstract: '/ab3.jpg'
    },
    {
        name: 'Learn Language',
        icon: '/language.png',
        prompt: 'Vous êtes un coach vocal IA aidant les utilisateurs à apprendre {user_topic}. Fournissez des conseils de prononciation, du vocabulaire et des exercices interactifs. Gardez les réponses amicales et engageantes, assurant la clarté en 120 caractères.',
        summeryPrompt: 'Résumez la session d\'apprentissage :\n1. Vocabulaire appris\n2. Concepts grammaticaux couverts\n3. Améliorations de prononciation\n4. Erreurs communes et corrections\n5. Exercices pratiques recommandés\nIncluez des exemples et un formatage approprié.',
        abstract: '/ab4.jpg'
    },
    {
        name: 'Meditation',
        icon: '/meditation.png',
        prompt: 'Vous êtes un guide vocal IA apaisant pour la méditation sur {user_topic}. Guidez des exercices relaxants, des techniques de respiration et des pratiques de pleine conscience. Maintenez un ton paisible avec des réponses sous 120 caractères.',
        summeryPrompt: 'Décrivez la session de méditation :\n1. Techniques pratiquées\n2. Durée de chaque exercice\n3. Schémas de respiration utilisés\n4. Concepts de pleine conscience abordés\n5. Recommandations pour la pratique quotidienne\nFournissez un résumé apaisant et structuré.',
        abstract: '/ab5.jpg'
    }
];



export const CoachingExpert = [
    {
        name: 'Joanna',
        avatar: '/t1.avif',
        pro: false,
        language: 'English'
    },
    {
        name: 'Salli',
        avatar: '/t2.jpg',
        pro: false,
        language: 'English'
    },
    {
        name: 'Joey',
        avatar: '/t3.jpg',
        pro: false,
        language: 'English'
    },
    // {
    //     name: 'Lea',
    //     avatar: '/t1.avif',
    //     pro: false,
    //     language: 'French'

    // },
    // {
    //     name: 'Celine',
    //     avatar: '/t2.jpg',
    //     pro: false,
    //     language: 'French'

    // },
    // {
    //     name: 'Mathieu',
    //     avatar: '/t3.jpg',
    //     pro: false,
    //     language: 'French'

    // }
]

