import { UserButton } from '@stackframe/stack'
import Image from 'next/image'
import React from 'react'

function AppHeader() {
  return (
    <div className='p-3 shadow-sm flex justify-between items-center'>
        <Image src={'/logo.png'}
        width={185}
        height={25}
        alt="Edugentic"
        className="h-[25px] w-[185px] object-contain"
        />

        <UserButton/>
    </div>
  )
}

export default AppHeader