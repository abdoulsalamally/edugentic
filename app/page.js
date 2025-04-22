// "use client"
// import { SignIn, UserButton } from "@stackframe/stack"; // Import signIn from Stack Auth
// import Image from "next/image";
// import { useContext } from "react";
// import { UserContext } from "@/app/_context/UserContext"; // Assuming you have a UserContext
// import { Button } from "@/components/ui/button";
// import Link from "next/link";

// export default function Home() {
//   const { userData } = useContext(UserContext); // Access user data from context

//   return (
//     <div>

// <div className='p-3 shadow-sm flex justify-between items-center'>
//       <Image 
//         src={'/logo.png'}
//         width={160}
//         height={200} 
//         alt="logo"
//       />
      
//       {userData ? (
//    <div className="flex justify-between items-center gap-2">
//             <Link href="/dashboard">
//         <Button 
//           className="px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer"
//         >
//           Dashboard
//         </Button>
//         </Link>
//         <UserButton /> 
//     </div>
//       ) : (
     
//         <Link href="/auth/sign_in">
//         <Button 
//           className="px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer"
//         >
//           Get Started
//         </Button>
//         </Link>
//       )}
//     </div>

// <div className='flex flex-col justify-center items-center mt-15 text-center'>
//      <div>
//         <h2 className='font-medium text-gray-500'>Start for free</h2>
//         <h2 className='text-2xl lg:text-3xl font-bold'>Revolutionize Learning With</h2>
//         <h2 className='text-2xl lg:text-3xl font-bold'>AI-Powered Voice Agents 🎙️📚 </h2>

//     </div>
//     </div>
//     </div>
   
//   );
// }
"use client"
import React, { useContext } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Mic, BookOpenText, Rocket } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { UserContext } from "./_context/UserContext";
import { UserButton } from "@stackframe/stack";

const features = [
  {
    title: "Topic Base Lecture",
    icon: <BookOpenText className="h-6 w-6 text-primary" />,
    description: "Learn specific topics through interactive AI-driven voice lectures."
  },
  {
    title: "Interview Prep",
    icon: <Mic className="h-6 w-6 text-primary" />,
    description: "Practice interviews with an AI voice coach tailored to your domain."
  },
  {
    title: "Quiz Assistance",
    icon: <CheckCircle className="h-6 w-6 text-primary" />,
    description: "Answer quizzes, ask questions, and get instant feedback from the agent."
  },
  {
    title: "Language Learning",
    icon: <Rocket className="h-6 w-6 text-primary" />,
    description: "Improve pronunciation, fluency, and listening skills with natural conversations."
  },
  {
    title: "Meditation",
    icon: <Mic className="h-6 w-6 text-primary" />,
    description: "Relax and focus with guided meditation sessions powered by AI."
  },
  {
    title: "Take notes with AI",
    icon: <BookOpenText className="h-6 w-6 text-primary" />,
    description: "Capture and organize your thoughts effortlessly with AI-powered note-taking."
  }
];

const pricingPlans = [
  {
    title: "Free",
    price: "$0",
    features: ["5,000 Tokens","Limited experts","Basic LLM"]
  },
  {
    title: "Pro",
    price: "$10/mo",
    features: ["50,000 Tokens","Access to all available AI experts", "Access to Best LLMs"]
  },
  {
    title: "Enterprise",
    price: "Custom",
    features: ["Team collaboration", "Dedicated agent training", "Onboarding assistance","Priority support"]
  }
];

export default function Home() {

  const { userData } = useContext(UserContext); // Access user data from context
  return (
    <div className="min-h-screen w-full bg-white text-gray-900">
      {/* Navbar */}
      <header className="flex items-center justify-between px-6 py-4 border-b">
        <Image 
          src={'/logo.png'}
          width={160}
          height={200} 
          alt="logo"
        />
        <nav className="flex space-x-4">
          <a href="#features" className="hover:underline">Features</a>
          <a href="#pricing" className="hover:underline">Pricing</a>
          <a href="#contact" className="hover:underline">Contact</a>
        
             {userData ? (
              <div className="inline-block -mt-1">
                <UserButton/>

              </div>
   
  
      
   
      ) : (
     
        <Link href="/auth/sign_in">
        <Button 
          className=" bg-blue-500 text-white rounded-md cursor-pointer"
        >
          Get Started
        </Button>
        </Link>
      )}
        </nav>
      </header>

      {/* Hero */}
      <section className="text-center py-20 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="mb-4 inline-flex items-center text-sm bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
            🎉 Introducing Taking notes with AI
          </p>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Revolutionize Learning with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-500">
              AI-Powered Voice Agents
            </span>
            <span className="inline-block ml-2">🎙️📚</span>
          </h2>
          {userData ? (
   
   <Link href="/dashboard">
<Button 
 className="px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer"
>
Go to Dashboard

</Button>
</Link>


) : (

<Link href="/auth/sign_in">
<Button 
 className=" bg-blue-500 text-white rounded-md cursor-pointer"
>
 Get Started
</Button>
</Link>
)}
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 bg-gray-50 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold mb-10 text-center">What You Can Do</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="p-6">
                <CardContent>
                  <div className="mb-4">
                    {feature.icon}
                  
                  </div>
                  <div className="flex items-center">
                  <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                  {feature.title === "Take notes with AI" && (
                      <span className="ml-2 px-2 py-1 text-xs font-semibold text-white bg-blue-500 rounded-full">
                        New
                      </span>
                    )}
                    </div>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold mb-10 text-center">Pricing Plans</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pricingPlans.map((plan, index) => {
              if (plan.title === "Pro") {
                return (
                  <Card key={index} className="p-6 border-2 border-blue-500">
                    <CardContent>
                      <h4 className="text-2xl font-semibold mb-2">
                        {plan.title}
                        <span className="text-sm text-blue-500 ml-5">Recommended</span>
                      </h4>
                      <p className="text-gray-600 text-sm">Best for students & professionals!</p>
                      <p className="text-3xl font-bold mb-4">{plan.price}</p>
                      <ul className="space-y-2 mb-4">
                        {plan.features.map((f, i) => (
                          <li key={i} className="flex items-center">
                            <CheckCircle className="h-4 w-4 mr-2 text-green-500" /> {f}
                          </li>
                        ))}
                      </ul>
                      <Button variant="outline">Choose Plan</Button>
                    </CardContent>
                  </Card>
                );
              } else {
                return (
                  <Card key={index} className="p-6">
                    <CardContent>
                      <h4 className="text-2xl font-semibold mb-2">{plan.title}</h4>
                      <p className="text-3xl font-bold mb-4">{plan.price}</p>
                      <ul className="space-y-2 mb-4">
                        {plan.features.map((f, i) => (
                          <li key={i} className="flex items-center">
                            <CheckCircle className="h-4 w-4 mr-2 text-green-500" /> {f}
                          </li>
                        ))}
                      </ul>
                      <Button variant="outline">Choose Plan</Button>
                    </CardContent>
                  </Card>
                );
              }
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="py-8 bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-lg font-semibold mb-4">Edugentic</h4>
              {/* <Image 
                src={'/logo.png'}
                width={120}
                height={150} 
                alt="Edugentic Logo"
              /> */}
              <p className="text-sm text-gray-400">
                Revolutionizing learning with AI-powered voice agents.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:underline">Features</a></li>
                <li><a href="#pricing" className="hover:underline">Pricing</a></li>
                {/* <li><a href="#contact" className="hover:underline">Contact</a></li> */}
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
              <p className="text-sm text-gray-400">Phone: +257 61 085 970</p>
              <p className="text-sm text-gray-400">Email: abdelsalami2016@gmail.com</p>
              <div className="flex space-x-4 mt-4">
                <a href="#" className="hover:text-gray-400">Twitter</a>
                <a href="#" className="hover:text-gray-400">LinkedIn</a>
                <a href="#" className="hover:text-gray-400">GitHub</a>
              </div>
            </div>
          </div>
          <div className="mt-8 text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Edugentic. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
