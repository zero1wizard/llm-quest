/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LLM_QUEST_OPENAI_API_KEY?: string;
  readonly VITE_LLM_QUEST_OPENAI_BASE_URL?: string;
  readonly VITE_LLM_QUEST_OPENAI_MODEL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
