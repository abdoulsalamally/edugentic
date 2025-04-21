"use client"
import { SignIn, UserButton } from "@stackframe/stack"; // Import signIn from Stack Auth
import Image from "next/image";
import { useContext } from "react";
import { UserContext } from "@/app/_context/UserContext"; // Assuming you have a UserContext
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  const { userData } = useContext(UserContext); // Access user data from context

  return (
    <div className='p-3 shadow-sm flex justify-between items-center'>
      <Image 
        src={'/logo.png'}
        width={160}
        height={200} 
        alt="logo"
      />
      
      {userData ? (
   <div className="flex justify-between items-center gap-2">
            <Link href="/dashboard">
        <Button 
          className="px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer"
        >
          Dashboard
        </Button>
        </Link>
        <UserButton /> 
    </div>
      ) : (
     
        <Link href="/auth/sign_in">
        <Button 
          className="px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer"
        >
          Get Started
        </Button>
        </Link>
      )}
    </div>
  );
}
