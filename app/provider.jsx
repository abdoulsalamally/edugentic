"use client";
import React, { Suspense, useEffect, useState } from "react";
import AuthProvider from "./AuthProvider";
import { toast } from "sonner";

function Provider({ children }) {
  const [isOnline, setIsOnline] = useState(
    typeof window !== "undefined" ? window.navigator.onLine : true
  );

  useEffect(() => {
    // Handle online status
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Back online!");
    };

    // Handle offline status
    const handleOffline = () => {
      setIsOnline(false);
      toast.error("You are offline. Please check your internet connection.");
    };

    // Add event listeners
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Check initial status
    if (!isOnline) {
      toast.error(
        "No internet connection. Please check your connection and try again."
      );
    }

    // Cleanup
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-t-[#263d32] border-solid"></div>
        </div>
      }
    >
      <AuthProvider>{children}</AuthProvider>
    </Suspense>
  );
}

export default Provider;
