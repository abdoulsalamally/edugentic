"use client"
import { BlurFade } from '@/components/magicui/blur-fade';
import { Button } from '@/components/ui/button';
import { CoachingOptions } from '@/services/Options';
import { useUser } from '@stackframe/stack';
import Image from 'next/image';
import React from 'react'
import USerInputDialog from './USerInputDialog';
import ProfileDialog from './ProfileDialog';

function FeatureAssistants() {
  const user = useUser()


  console.log('CoachingOptions', CoachingOptions)
  

  return (
   <div>
    <div className='flex justify-between items-center'>
     <div>
        <h2 className='font-medium text-gray-500'>My workspace</h2>
        <h2 className='text-3xl font-bold'>Welcome back, {user?.displayName} </h2>
    </div>
    <ProfileDialog>
    <Button className="cursor-pointer">Profile</Button>
    </ProfileDialog>
    </div>

    <div className='grid grid-cols-2  lg:grid-cols-5 xl:grid-cols-5 gap-10 mt-10'>
        {CoachingOptions?.map((option, index) =>( 
             <BlurFade key={option.icon} delay={0.30 + index * 0.05} inView>
           <div key={index} className='p-3 bg-secondary rounded-3xl  flex flex-col items-center justify-center' >
            <USerInputDialog coachingOption={option} >
            <div key={index} className='flex flex-col items-center justify-center' >
              <Image src={option.icon}
              alt={option.name}
                width={150} 
                height={150} 
                className='h-[70px] w-[70px] hover:rotate-12 cursor-pointer transition-all'
                />
                <h2 className='mt-2'>{option.name}</h2>
            </div>
            </USerInputDialog>
            </div>
            </BlurFade>
            ))}
    </div>
   </div>

  )
}

export default FeatureAssistants