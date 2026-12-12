import { trpc, trpcClient } from "@/lib/trpc";
import { AuthState } from "@/types/auth";
import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { resetAuthExpiration, setAuthExpiredHandler } from "@/lib/auth-session";
import { TRPCClientError } from "@trpc/client";


export const [AuthContext, useAuth] = createContextHook(() => {
  const router = useRouter();
  const [state, setState] = useState<AuthState & {
  loginIntent?: 'complaint' | 'awareness' | null;
}>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
    loginIntent: null,
  });

  useEffect(() => {
    let isMounted = true;
    
    const loadUser = async () => {
      try {
        const [userJson, token] = await Promise.all([
          AsyncStorage.getItem('user'),
          AsyncStorage.getItem('token'),
        ]);
        const savedIntent = await AsyncStorage.getItem('loginIntent'); // ✅ NEW
        if (!isMounted) return;
        
        if (userJson && token) {
          try {
            await trpcClient.auth.validateSession.query();
          } catch (error) {
            if (
              error instanceof TRPCClientError &&
              error.data?.code === "UNAUTHORIZED"
            ) {
              throw error;
            }
            console.error("[Auth] Could not validate saved session:", error);
          }
          if (!isMounted) return;
          const user = JSON.parse(userJson);
          setState(prev => ({
            ...prev, // ✅ keep loginIntent
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            loginIntent: savedIntent as 'complaint' | 'awareness' | null, // ✅ RESTORE
          }));
        } else {
          await AsyncStorage.multiRemove(['user', 'token']);
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
            loginIntent: null,
          });
        }
      } catch (error) {
        if (!isMounted) return;
        const isExpiredSession =
          error instanceof TRPCClientError && error.data?.code === "UNAUTHORIZED";
        if (isExpiredSession) {
          await AsyncStorage.multiRemove(['user', 'token', 'loginIntent']);
          router.replace('/');
        }
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: isExpiredSession ? null : 'Failed to load user data',
          loginIntent: null,
        });
      }
    };

    loadUser();
    
    return () => {
      isMounted = false;
    };
  }, [router]);
  const logout = useCallback(async () => {
    setState(prevState => ({ ...prevState, isLoading: true }));
    try {
      await AsyncStorage.multiRemove(['user', 'token', 'loginIntent']);
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        loginIntent: null,
      });
    } catch (error) {
      setState(prevState => ({
        ...prevState,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Logout failed',
      }));
    }
  }, []);

  useEffect(() => setAuthExpiredHandler(() => {
    void logout().finally(() => router.replace('/'));
  }), [logout, router]);

  const setLoginIntent = (intent: 'complaint' | 'awareness' | null) => {
    setState(prev => ({ ...prev, loginIntent: intent }));
    if (intent) {
      AsyncStorage.setItem('loginIntent', intent);
    } else {
      AsyncStorage.removeItem('loginIntent');
    }
  };
  const roleData = async (data:any) => {
    setState(prevState => ({ ...prevState, isLoading: true }));
    // ✅ get loginIntent from current state
    const intent = state.loginIntent;
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    await AsyncStorage.setItem('token', data.token);
    resetAuthExpiration();
    if (intent) {
      await AsyncStorage.setItem('loginIntent', intent);
    }
        setState(prev => ({
          ...prev, // ✅ keep loginIntent
          user: {
            ...data.user,
            role: (data.user.role as 'admin' | 'user' | undefined) || undefined,
          },
          isAuthenticated: true,
          isLoading: false,
          error: null,
        }));
  }
  const createVerify2FAMutation = trpc.auth.verify2FA.useMutation({
    onSuccess: async (data) => {
        console.log('2FA verification successful:', data);
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
        await AsyncStorage.setItem('token', data.token);
        resetAuthExpiration();
        setState(prev => ({
          ...prev, // ✅ keep loginIntent
          user: {
            ...data.user,
            role: (data.user.role as 'admin' | 'user' | undefined) || undefined,
          },
          isAuthenticated: true,
          isLoading: false,
          error: null,
        }));
    },
    onError: (error) => {
        console.error("2FA verification error:", error);
    },
});



  const clearError = () => {
    setState(prevState => ({ ...prevState, error: null }));
  };

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    loginIntent: state.loginIntent,
    setLoginIntent,
    createVerify2FAMutation,
    roleData,
    logout,
    clearError,
  };
});