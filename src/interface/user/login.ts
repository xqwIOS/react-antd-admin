/** user's role */
export type Role = 'guest' | 'admin';

export interface LoginParams {
  /** 用户名 */
  username: string;
  /** 用户密码 */
  password: string;
}

export interface LoginResult {
  /** auth token */
  access_token: string;
  user: {
    id: number;
    username: string;
    email: string;
    isActive: boolean;
  };
  role: Role;
}

export interface LogoutParams {
  token: string;
}

export interface LogoutResult {}
