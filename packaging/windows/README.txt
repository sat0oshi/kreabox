KREABOX 2.3 - Windows portable
==============================

1. Extract the whole ZIP (keep all folders together).
2. Double-click Play.cmd.

That's it for the sandbox. To let the AI play God:

3. Install Ollama: https://ollama.com/download
4. Open a terminal (Windows key, type "cmd") and run:
       ollama pull qwen3.5:9b
   (about 6.5 GB, once)
5. Launch Play.cmd, click "Dieu IA" on the left, then "Créer un monde automatique".

Smaller GPU? Pull another model (for example qwen3.5:4b) and launch with:
       set KREABOX_MODEL=qwen3.5:4b
       Play.cmd

Saves are in %APPDATA%\KREAWORLD\saves
Source code, help and contributions: https://github.com/sat0oshi/kreabox

---

FR : extrais tout le ZIP et lance JOUER SANS IA.cmd. Pour l'IA, installe Ollama,
tape "ollama pull qwen3.5:9b" dans un terminal, puis lance JOUER AVEC IA.cmd.
