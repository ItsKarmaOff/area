import React, { createContext, useContext, useState, ReactNode } from 'react';
import { KeyboardTypeOptions } from 'react-native';
import { InputFocusModal } from '~/components/ui/input-focus-modal';

export interface FieldMetadata {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  maxLength?: number;
  helperText?: string;
  secureTextEntry?: boolean;
}

interface InputFocusContextValue {
  currentField: FieldMetadata | null;
  openField: (field: FieldMetadata) => void;
  closeField: () => void;
}

const InputFocusContext = createContext<InputFocusContextValue | undefined>(undefined);

export const InputFocusProvider = ({ children }: { children: ReactNode }) => {
  const [currentField, setCurrentField] = useState<FieldMetadata | null>(null);

  const openField = (field: FieldMetadata) => {
    setCurrentField(field);
  };

  const closeField = () => {
    setCurrentField(null);
  };

  return (
    <InputFocusContext.Provider value={{ currentField, openField, closeField }}>
      {children}
      <InputFocusModal />
    </InputFocusContext.Provider>
  );
};

export const useInputFocus = () => {
  const context = useContext(InputFocusContext);
  if (!context) {
    throw new Error('useInputFocus must be used within InputFocusProvider');
  }
  return context;
};
