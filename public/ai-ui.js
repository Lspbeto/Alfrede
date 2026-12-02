(() => {
  const $ = id => document.getElementById(id), ai = window.AlfredoAI;
  if (!ai) return;
  const dlg = $("aiDialog"), sel = $("aiModel"), st = $("aiStatus"), status = $("statusText");
  ai.models.forEach(m => { const o = document.createElement("option"); o.value = m.id; o.textContent = m.label + " • " + m.size; sel.append(o); });
  sel.value = ai.modelId;
  $("ollamaUrl").value = ai.ollamaUrl();
  $("aiHint").textContent = ai.hasWebGPU()
    ? "A IA pode consumir muita memória. Em celulares, use somente o modelo Leve (0,5B). Se aparecer falta de memória, a IA será desligada para proteger o aparelho."
    : "Este navegador não tem WebGPU. Use Chrome/Edge atualizado, ou a alternativa com Ollama abaixo.";
  const refresh = () => {
    st.textContent = ai.progress || (ai.enabled() ? "IA ligada." : "IA desligada (modo simples).");
    status.textContent = (ai.loading && !ai.engine) ? "⏳ " + (ai.progress || "Carregando a IA…") : ai.engine ? "IA ativa • roda no aparelho" : (ai.enabled() ? "IA gratuita • toque em 🧠 para ativar" : "Modo simples • dados locais");
  };
  ai.onChange(refresh); refresh();
  $("openAiSettings").addEventListener("click", () => dlg.showModal());
  $("closeAiSettings").addEventListener("click", () => dlg.close());
  sel.addEventListener("change", () => { try { localStorage.removeItem("alfredo-ai-loaded"); } catch (_) {} ai.setModel(sel.value); });
  $("ollamaUrl").addEventListener("change", e => ai.setOllamaUrl(e.target.value.trim()));
  $("aiDisable").addEventListener("click", () => { if (ai.release) ai.release(); else ai.setEnabled(false); st.textContent = "IA desligada. Usando o modo simples."; });
  $("aiActivate").addEventListener("click", async () => {
    const btn = $("aiActivate"); btn.disabled = true;
    dlg.close(); // fecha o diálogo na hora: o progresso aparece no topo e a tela continua utilizável
    try { await ai.activate(); status.textContent = "IA pronta ✔ • pode conversar"; }
    catch (e) { ai.setEnabled(true); alert("Não foi possível ativar a IA: " + (/lost|memory|alloc/i.test(String(e.message||e)) ? "falta memória na placa de vídeo. Escolha o modelo Leve (0,5B) e tente de novo." : (e.message || e))); }
    finally { btn.disabled = false; }
  });
})();
