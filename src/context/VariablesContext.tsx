'use client';

import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { errorLog } from '~/utils/error';
import { useAuth } from './AuthContext';

export interface Variable {
  name: string;
  value: string;
}

interface VariablesContextType {
  variables: Variable[];
  addVariable: (variable: Variable) => void;
  updateVariable: (name: string, newVariable: Variable) => void;
  removeVariable: (name: string) => void;
  getVariableValue: (name: string) => string | undefined;
  replaceVariables: (text: string) => string;
  clearVariables: () => void;
}

const VariablesContext = createContext<VariablesContextType | undefined>(undefined);

const STORAGE_KEY = 'rest-client-variables';

export const useVariables = (): VariablesContextType => {
  const context = useContext(VariablesContext);
  if (!context) {
    throw new Error('useVariables must be used within a VariablesProvider');
  }
  return context;
};

interface VariablesProviderProps {
  children: ReactNode;
}

export const VariablesProvider: React.FC<VariablesProviderProps> = ({ children }) => {
  const [variables, setVariables] = useState<Variable[]>([]);
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (user) {
      const userStorageKey = `${STORAGE_KEY}-${user.id}`;
      const savedVariables = localStorage.getItem(userStorageKey);
      if (savedVariables) {
        try {
          const parsed = JSON.parse(savedVariables);
          if (Array.isArray(parsed)) {
            setVariables(parsed);
          }
        } catch (error) {
          errorLog('Failed to parse variables from localStorage:', error);
        }
      }
    } else {
      setVariables([]);
    }
  }, [user, loading]);

  useEffect(() => {
    if (!user) return;
    const userStorageKey = `${STORAGE_KEY}-${user.id}`;
    try {
      localStorage.setItem(userStorageKey, JSON.stringify(variables));
    } catch (error) {
      errorLog('Failed to save variables to localStorage:', error);
    }
  }, [variables, user]);

  const addVariable = (variable: Variable) => {
    setVariables((prev) => {
      const existingIndex = prev.findIndex((v) => v.name === variable.name);
      if (existingIndex !== -1) {
        const newVariables = [...prev];
        newVariables[existingIndex] = variable;
        return newVariables;
      }
      return [...prev, variable];
    });
  };

  const updateVariable = (name: string, newVariable: Variable) => {
    setVariables((prev) => prev.map((v) => (v.name === name ? newVariable : v)));
  };

  const removeVariable = (name: string) => {
    setVariables((prev) => prev.filter((v) => v.name !== name));
  };

  const getVariableValue = (name: string): string | undefined => {
    const variable = variables.find((v) => v.name === name);
    return variable?.value;
  };

  const replaceVariables = (text: string): string => {
    let result = text;
    variables.forEach((variable) => {
      const regex = new RegExp(`\\{\\{${variable.name}\\}\\}`, 'g');
      result = result.replace(regex, variable.value);
    });
    return result;
  };

  const clearVariables = () => {
    setVariables([]);
  };

  const value: VariablesContextType = {
    variables,
    addVariable,
    updateVariable,
    removeVariable,
    getVariableValue,
    replaceVariables,
    clearVariables,
  };

  return <VariablesContext.Provider value={value}>{children}</VariablesContext.Provider>;
};
