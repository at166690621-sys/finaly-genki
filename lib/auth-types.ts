export interface AuthUser {
  id: string;
  email: string;
  createdAt: string;
}

export interface CodeChallenge {
  email: string;
  testMode: boolean;
  expiresInSeconds: number;
  resendAfterSeconds: number;
}
