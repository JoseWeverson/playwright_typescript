import dotenv from 'dotenv';
dotenv.config();

export const env = {
  BASE_URL: process.env.BASE_URL as string,
  API_URL: process.env.API_URL as string,
  LOGIN_EMAIL: process.env.EMAIL as string,
  LOGIN_PASSWORD: process.env.PASSWORD as string,
  API_GITHUB: process.env.API_GITHUB as string,
  URL_GIT: process.env.URL_GIT as string,
};

if (!env.BASE_URL || !env.LOGIN_EMAIL || !env.LOGIN_PASSWORD) {
  throw new Error('Variáveis obrigatórias não configuradas no .env');
}