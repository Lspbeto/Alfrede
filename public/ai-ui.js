(() => {
  const $ = id => document.getElementById(id), ai = window.AlfredoAI;
  if (!ai) return;
  const dlg = $("aiDialog"), sel = $("aiModel"), st = $("aiStatus"), status = $("statusText");
  ai.models.forEach(m => { const o = document.createElement("option"); o.value = m.id; o.textContent = m.label + " • " + m.size; sel.append(o); });
  sel.value = ai.modelId;
  $("ollamaUrl").value = ai.ollamaUrl();
  $("aiHint").textContent = ai.isMobile()
    ? "A IA local foi bloqueada neste celular para evitar o erro de memória. Para conversar com IA neste aparelho, precisamos ligar o Alfredo a um serviço de IA hospedado no servidor."
    : ai.hasWebGPU()
    ? "A IA pode consumir muita memória. Em celulares, o modelo local fica bloqueado para evitar travamentos."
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
  if (ai.isMobile()) { $("aiActivate").disabled = true; $("aiActivate").textContent = "IA local indisponível neste celular"; }
  $("aiActivate").addEventListener("click", async () => {
    if (ai.isMobile()) { alert("A IA local está bloqueada neste celular para evitar falta de memória. A versão com IA hospedada ainda precisa ser configurada."); return; }
    const btn = $("aiActivate"); btn.disabled = true;
    dlg.close(); // fecha o diálogo na hora: o progresso aparece no topo e a tela continua utilizável
    try { await ai.activate(); status.textContent = "IA pronta ✔ • pode conversar"; }
    catch (e) { if (ai.release) await ai.release(); else ai.setEnabled(false); alert("Não foi possível ativar a IA: " + (/lost|memory|alloc|memória|pouca memória/i.test(String(e.message||e)) ? "memória insuficiente. A IA foi desligada para proteger o aparelho. Use o modo simples ou escolha o modelo Leve (0,5B) antes de tentar novamente." : (e.message || e))); }
    finally { btn.disabled = false; }
  });
})();
