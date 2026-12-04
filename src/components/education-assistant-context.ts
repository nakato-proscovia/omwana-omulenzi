import { createContext, useContext } from "react";

type AssistantContextValue = {
  startConversation: () => void;
};

export const EducationAssistantContext = createContext<AssistantContextValue | null>(null);

export function useEducationAssistant(): AssistantContextValue {
  const context = useContext(EducationAssistantContext);
  if (!context) {
    throw new Error("useEducationAssistant must be used within EducationAssistantProvider.");
  }
  return context;
}
