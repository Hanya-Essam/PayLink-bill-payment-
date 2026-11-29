export interface EnviromentInterface {
  port: number;
  nodeEnv: string;
  postgressUri: string;
  jwtSecret: string;
  expiresIn: string;
  refreshTokenExpiration: string;
}