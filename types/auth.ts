export type UserType = 'employee'|'vendor'|'contractor'|'supplier'|'customer'|'ex-employee'|'icc_member'|'presiding_officer'|'admin'|'ceo'|'chro'|'legal'|'case_manager';
export interface User {
  id: string;
  name: string;
  email?: string;
  mobile?: string;
  employee_number?: string;
  user_type: UserType;
  role?: 'admin' | 'user';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  employeeId?: string;
  mobile?: string;
  password?: string;
  rememberMe?: boolean;
  userType: UserType;
}

export interface OtpVerification {
  mobile: string;
  otp: string;
  userType: 'contractor' | 'customer' | 'ex_employee' | 'supplier' | 'vendor';
}
