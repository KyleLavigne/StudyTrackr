export interface User {
  readonly _id: string;
  readonly email: string;
}

export interface AuthResponse {
  readonly user: User;
  readonly token: string;
}

export interface Credentials {
  readonly email: string;
  readonly password: string;
}
