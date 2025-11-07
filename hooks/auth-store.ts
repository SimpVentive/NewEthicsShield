import { trpc } from "@/lib/trpc";
import { AuthState, LoginCredentials, OtpVerification } from "@/types/auth";
import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { tr } from "zod/v4/locales";


export const [AuthContext, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;
    
    const loadUser = async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (!isMounted) return;
        
        if (userJson) {
          const user = JSON.parse(userJson);
          setState({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } else {
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      } catch (error) {
        if (!isMounted) return;
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Failed to load user data',
        });
      }
    };

    loadUser();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setState(prevState => ({ ...prevState, isLoading: true, error: null }));
    try {
      const user = await authenticateUser(credentials);
      
      if (credentials.rememberMe) {
        await AsyncStorage.setItem('user', JSON.stringify(user));
      }
      console.log("User authenticated:", user);
      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      
      return user;
    } catch (error) {
      setState(prevState => ({
        ...prevState,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
      }));
      throw error;
    }
  };

  const verifyOtp = async (verification: OtpVerification) => {
    setState(prevState => ({ ...prevState, isLoading: true, error: null }));
    try {
      const user = await verifyOtpAuth(verification);
      
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      
      return user;
    } catch (error) {
      setState(prevState => ({
        ...prevState,
        isLoading: false,
        error: error instanceof Error ? error.message : 'OTP verification failed',
      }));
      throw error;
    }
  };
  

  const logout = async () => {
    setState(prevState => ({ ...prevState, isLoading: true }));
    try {
      await AsyncStorage.removeItem('user');
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      setState(prevState => ({
        ...prevState,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Logout failed',
      }));
    }
  };

  const createVerify2FAMutation = trpc.auth.verify2FA.useMutation({
    onSuccess: async (data) => {
        console.log('2FA verification successful:', data);
        await AsyncStorage.setItem('user', JSON.stringify(data.user));

        setState({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        });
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
    login,
    verifyOtp,
    createVerify2FAMutation,
    logout,
    clearError,
  };
});