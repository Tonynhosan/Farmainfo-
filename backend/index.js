export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders
      });
    }

    const headers = {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "GET") {
      return new Response(
        JSON.stringify({
          nome: "Farmainfo IA",
          status: "online",
          mensagem: "Backend iniciado com sucesso!"
        }),
        { headers }
      );
    }

    if (request.method === "POST") {
      return new Response(
        JSON.stringify({
          resposta: "Farmainfo IA recebeu sua pergunta!",
          status: "success"
        }),
        { headers }
      );
    }

    return new Response(
      JSON.stringify({ erro: "Método não permitido" }),
      { status: 405, headers }
    );
  }
};
