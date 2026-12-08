import React, { createContext, useContext, useState, useCallback } from "react";

const AICopilotContext = createContext(null);

export function AICopilotProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [assistantType, setAssistantType] = useState("copilot");
  const [contextData, setContextData] = useState(null);
  const [pageContext, setPageContext] = useState(null);

  const open = useCallback((opts = {}) => {
    if (opts.assistantType) setAssistantType(opts.assistantType);
    if (opts.context) setContextData(opts.context);
    if (opts.pageContext) setPageContext(opts.pageContext);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const toggle = useCallback(() => setIsOpen((v) => !v), []);

  const setContext = useCallback((ctx) => {
    setContextData(ctx);
  }, []);

  const value = {
    isOpen,
    open,
    close,
    toggle,
    assistantType,
    setAssistantType,
    contextData,
    setContext,
    pageContext,
    setPageContext,
  };

  return <AICopilotContext.Provider value={value}>{children}</AICopilotContext.Provider>;
}

export function useAICopilot() {
  const ctx = useContext(AICopilotContext);
  if (!ctx) {
    return {
      isOpen: false,
      open: () => {},
      close: () => {},
      toggle: () => {},
      assistantType: "copilot",
      setAssistantType: () => {},
      contextData: null,
      setContext: () => {},
      pageContext: null,
      setPageContext: () => {},
    };
  }
  return ctx;
}