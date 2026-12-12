"use client"
import { useUser } from '@stackframe/stack'
import React, { useEffect, useState } from 'react'
import { UserContext } from './_context/UserContext';
import { getAccount } from '@/services/GlobalServices';
import { toast } from 'sonner';

function AuthProvider({children}) {
  const user = useUser();
  const [userData, setUserData] = useState();

  useEffect(() => {
    let active = true;
    if (!user) {
      setUserData(undefined);
      return () => {
        active = false;
      };
    }

    getAccount()
      .then(account => {
        if (active) setUserData(account);
      })
      .catch(error => {
        if (active) {
          toast.error(error.message || "Unable to load your account.");
        }
      });

    return () => {
      active = false;
    };
  }, [user?.id, user?.primaryEmail, user?.displayName]);

  return (
    <UserContext.Provider value={{ userData, setUserData }}>
      {children}
    </UserContext.Provider>
  )
}

export default AuthProvider