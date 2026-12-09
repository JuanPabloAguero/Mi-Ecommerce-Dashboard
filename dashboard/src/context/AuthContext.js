import { createContext } from 'react';

// Contexto que comparte la sesión (usuario, login, logout) con toda la app
export const AuthContext = createContext(null); // valor inicial null cuando no hay sesión
