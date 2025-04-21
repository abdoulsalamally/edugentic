import { UserContext } from '@/app/_context/UserContext'
import { useUser } from '@stackframe/stack'
import Image from 'next/image';
import React, { useContext } from 'react'

function Credits() {

    const {userData} = useContext(UserContext)
    const user=useUser();
  return (
    <div>
        <div>
            <Image src={user?.profileImageUrl}
            width={60} height={60}
            className='rounded-full'
            />
            <div>
              <h2>{user?.displayName}</h2>
              <h2>{user?.primaryEmail}</h2>
            </div>
        </div>
    </div>
  )
}

export default Credits