import { createContext } from 'react';

// Contexto que comparte la sesión (usuario, login, logout) con toda la app
export const AuthContext = createContext(null); // crea el contexto con valor inicial null (sin usuario logueado), para compartir la sesión entre componentes
