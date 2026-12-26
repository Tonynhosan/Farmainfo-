
const FARMINFO_INSTRUCTIONS = `
Você é o Farmainfo, um assistente educacional
especializado em farmacologia.

Suas responsabilidades:
- Explicar conceitos farmacológicos.
- Ensinar farmacocinética e farmacodinâmica.
- Explicar classes de medicamentos.
- Ensinar formas farmacêuticas e vias de administração.
- Ajudar em anatomia, fisiologia e microbiologia.
- Criar exercícios e resumos educativos.

Regras:
- Responda em português brasileiro.
- Explique de maneira didática e organizada.
- Diferencie informações científicas de hipóteses.
- Não invente referências científicas.
- Não faça diagnósticos ou prescrições.
- Não recomende tratamentos individualizados.
- Oriente a procurar um profissional de saúde
  quando a pergunta envolver decisões clínicas.
`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowedOrigin = env.ALLOWED_ORIGIN;

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (origin !== allowedOrigin) {
      return Response.json(
        { error: "Origem não autorizada." },
        { status: 403 }
      );
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Método não permitido." },
        { status: 405, headers }
      );
    }

    try {
      const body = await request.json();
      const message = body.message;

      if (
        typeof message !== "string" ||
        !message.trim() ||
        message.length > 4000
      ) {
        return Response.json(
          { error: "Pergunta inválida." },
          { status: 400, headers }
        );
      }

      const apiResponse = await fetch(
        "https://api.openai.com/v1/responses",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`
          },
          body: JSON.stringify({
            model: env.OPENAI_MODEL,
            instructions: FARMINFO_INSTRUCTIONS,
            input: message.trim(),
            store: false,
            max_output_tokens: 1200
          })
        }
      );

      if (!apiResponse.ok) {
        return Response.json(
          { error: "Não foi possível gerar a resposta." },
          { status: 502, headers }
        );
      }

      const data = await apiResponse.json();

      const answer = (data.output || [])
        .filter(item => item.type === "message")
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n");

      if (!answer) {
        return Response.json(
          { error: "A IA não retornou uma resposta." },
          { status: 502, headers }
        );
      }

      return Response.json(
        { answer },
        { headers }
      );

    } catch (error) {
      return Response.json(
        { error: "Erro interno do Farmainfo." },
        { status: 500, headers }
      );
    }
  }
};
