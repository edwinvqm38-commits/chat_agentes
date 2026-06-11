import type { AgentConfig, SpecialistAgentId } from "@/lib/types";

const SPECIALISTS: SpecialistAgentId[] = ["IC", "PM", "RG", "COST", "QA", "DOC"];

const intentKeywords: Record<SpecialistAgentId, string[]> = {
  IC: [
    "ingenier", "eléctric", "electr", "subestaci", "línea", "linea", "técnic",
    "detalle", "equipos", "construct", "interferencia", "cálculo", "calculo",
  ],
  PM: [
    "cronograma", "gestión", "gestion", "alcance", "ruta crítica", "ruta critica",
    "avance", "plazo", "responsable", "cambio", "pmbok", "plan",
  ],
  RG: [
    "permiso", "dia", "cira", "servidumbre", "legal", "regulator", "entidad",
    "acceso", "ambient", "predio", "riesgo externo",
  ],
  COST: [
    "costo", "presupuesto", "capex", "opex", "adicional", "deductivo", "igv",
    "precio", "económ", "economic", "variación", "variacion",
  ],
  QA: [
    "redacción", "redaccion", "informe", "anexo", "tabla", "coherencia",
    "numeración", "numeracion", "estilo", "revisar documento", "formato",
  ],
  DOC: [
    "consulta", "carta", "formulario", "entregable", "transmittal", "acta",
    "matriz de comentarios", "registro", "documental", "rfi",
  ],
};

export function routeToAgents(message: string, agents: AgentConfig[]) {
  const normalized = message.toLocaleLowerCase("es");
  const active = new Set(
    agents
      .filter((agent) => agent.active && agent.id !== "MOD")
      .map((agent) => agent.id as SpecialistAgentId),
  );

  if (/@todos\b/i.test(message)) {
    return SPECIALISTS.filter((id) => active.has(id));
  }

  const mentioned = SPECIALISTS.filter(
    (id) => active.has(id) && new RegExp(`@${id}\\b`, "i").test(message),
  );
  if (mentioned.length) return mentioned;

  const scores = SPECIALISTS.map((id) => ({
    id,
    score: intentKeywords[id].reduce(
      (total, keyword) => total + (normalized.includes(keyword) ? 1 : 0),
      0,
    ),
  }))
    .filter(({ id, score }) => active.has(id) && score > 0)
    .sort((a, b) => b.score - a.score);

  if (!scores.length) {
    return (["PM"] as SpecialistAgentId[]).filter((id) => active.has(id));
  }

  const topScore = scores[0].score;
  const isComplex =
    message.length > 220 ||
    scores.filter(({ score }) => score > 0).length >= 3 ||
    /\b(integral|multidisciplin|todos los frentes|impacto global)\b/i.test(message);

  return scores
    .filter(({ score }, index) => score === topScore || (isComplex && index < 4))
    .map(({ id }) => id)
    .slice(0, isComplex ? 4 : 2);
}
