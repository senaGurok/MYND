
import { createContext, useContext } from 'react';
import { ThemeContextType } from '../types/ui';

// Initial default context (will be overwritten by Provider)
export const ThemeContext = createContext<ThemeContextType>({} as any);

export const useTheme = () => useContext(ThemeContext);
