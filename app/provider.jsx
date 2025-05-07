"use client";
import React, { Suspense, useEffect, useState } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import AuthProvider from "./AuthProvider";
import { Toaster, toast } from "sonner";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";

function Provider({ children }) {
  const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL);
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
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid"></div>
        </div>
      }
    >
      <ConvexProvider client={convex}>
        <AuthProvider>
          <PayPalScriptProvider
            options={{ "client-id": process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID }}
          >
            {children}
          </PayPalScriptProvider>
        </AuthProvider>
      </ConvexProvider>
      {/* <Toaster position="top-center" richColors /> */}
    </Suspense>
  );
}

export default Provider;
