import type { Conversation } from "@/lib/types";

export function conversationToMarkdown(conversation: Conversation) {
  const context = conversation.context;
  const lines = [
    `# ${conversation.title}`,
    "",
    `Exportado: ${new Date().toLocaleString("es-PE")}`,
    "",
    "## Contexto del proyecto",
    context.baseContext || "_Sin contexto base._",
    "",
    "## Conversación",
    "",
  ];

  for (const message of conversation.messages) {
    const author =
      message.role === "user" ? "Usuario" : `@${message.agentId || "AGENTE"}`;
    lines.push(`### ${author}`, "", message.content, "");
  }

  lines.push(
    "## Memoria consolidada",
    "",
    "### Decisiones",
    ...context.decisions.map((item) => `- ${item}`),
    "",
    "### Pendientes",
    ...context.actionItems.map((item) => `- ${item}`),
    "",
    "### Riesgos",
    ...context.risks.map((item) => `- ${item}`),
    "",
    "### Consultas abiertas",
    ...context.openQuestions.map((item) => `- ${item}`),
  );

  return lines.join("\n");
}
