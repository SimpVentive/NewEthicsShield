import { trpc } from "@/lib/trpc";
import { AuthState } from "@/types/auth";
import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";


export const [AuthContext, useAuth] = createContextHook(() => {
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
        const userJson = await AsyncStorage.getItem('user');
        const savedIntent = await AsyncStorage.getItem('loginIntent'); // ✅ NEW
        if (!isMounted) return;
        
        if (userJson) {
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
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
            loginIntent: null,
          });
        }
      } catch {
        if (!isMounted) return;
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Failed to load user data',
          loginIntent: null,
        });
      }
    };

    loadUser();
    
    return () => {
      isMounted = false;
    };
  }, []);
  const setLoginIntent = (intent: 'complaint' | 'awareness' | null) => {
    setState(prev => ({ ...prev, loginIntent: intent }));
    AsyncStorage.setItem('loginIntent', intent);
  };
  const logout = async () => {
    setState(prevState => ({ ...prevState, isLoading: true }));
    try {
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('loginIntent');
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
  };
  const roleData = async (data:any) => {
    setState(prevState => ({ ...prevState, isLoading: true }));
    // ✅ get loginIntent from current state
    const intent = state.loginIntent;
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    await AsyncStorage.setItem('token', data.token);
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