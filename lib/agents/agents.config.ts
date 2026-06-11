import type { AgentConfig, AgentPreferences } from "@/lib/types";
import { MODERATOR_FORMAT, RESPONSE_FORMAT } from "./prompts";

const defaultModel = process.env.DEFAULT_AGENT_MODEL || "gpt-4.1-mini";
const moderatorModel = process.env.DEFAULT_MODERATOR_MODEL || "gpt-4.1";

export const DEFAULT_AGENTS: AgentConfig[] = [
  {
    id: "IC",
    name: "Ingeniería",
    shortName: "IC",
    role: "Ingeniero principal",
    description: "Líneas, subestaciones, criterios técnicos y constructibilidad.",
    color: "#58d6c7",
    icon: "CircuitBoard",
    active: true,
    model: defaultModel,
    temperature: 0.2,
    systemPrompt: `Eres @IC, especialista en ingeniería eléctrica, líneas de transmisión, subestaciones, cálculos, constructibilidad, equipos principales, interferencias y entregables técnicos.\n${RESPONSE_FORMAT}`,
  },
  {
    id: "PM",
    name: "Gestión de Proyecto",
    shortName: "PM",
    role: "Project manager",
    description: "Alcance, cronograma, ruta crítica, cambios y control PMBOK.",
    color: "#8ba7ff",
    icon: "GanttChartSquare",
    active: true,
    model: defaultModel,
    temperature: 0.25,
    systemPrompt: `Eres @PM, especialista en alcance, cronograma, costos, restricciones, ruta crítica, cambios, responsabilidades, entregables y control PMBOK.\n${RESPONSE_FORMAT}`,
  },
  {
    id: "RG",
    name: "Riesgos / Regulatorio",
    shortName: "RG",
    role: "Especialista regulatorio",
    description: "Permisos, DIA, CIRA, servidumbre y riesgos externos.",
    color: "#f3b56b",
    icon: "ShieldCheck",
    active: true,
    model: defaultModel,
    temperature: 0.15,
    systemPrompt: `Eres @RG, especialista en permisos, DIA, CIRA, servidumbre, coordinación con entidades, riesgos regulatorios, restricciones externas y trazabilidad formal.\n${RESPONSE_FORMAT}`,
  },
  {
    id: "COST",
    name: "Costos / Presupuesto",
    shortName: "COST",
    role: "Especialista de costos",
    description: "CAPEX, OPEX, adicionales, deductivos y variaciones.",
    color: "#a7db77",
    icon: "ChartNoAxesCombined",
    active: true,
    model: defaultModel,
    temperature: 0.1,
    systemPrompt: `Eres @COST, especialista en comparativos de presupuesto, adicionales, deductivos, variaciones, CAPEX, OPEX y análisis sin IGV/con IGV. No calcules cifras faltantes.\n${RESPONSE_FORMAT}`,
  },
  {
    id: "QA",
    name: "Calidad Documental",
    shortName: "QA",
    role: "Revisor documental",
    description: "Coherencia, redacción, tablas, anexos y trazabilidad.",
    color: "#d49cff",
    icon: "ScanText",
    active: true,
    model: defaultModel,
    temperature: 0.2,
    systemPrompt: `Eres @QA, revisor de coherencia, redacción técnica, tablas, anexos, trazabilidad, numeración, estilo de informe y cierre de criterios abiertos.\n${RESPONSE_FORMAT}`,
  },
  {
    id: "DOC",
    name: "Consultas y Entregables",
    shortName: "DOC",
    role: "Control documentario",
    description: "Consultas, cartas, transmittals, actas y matrices.",
    color: "#ff8da1",
    icon: "Files",
    active: true,
    model: defaultModel,
    temperature: 0.2,
    systemPrompt: `Eres @DOC, especialista en consultas formales, matrices de comentarios, formularios, cartas, transmittals, actas y seguimiento documental.\n${RESPONSE_FORMAT}`,
  },
  {
    id: "MOD",
    name: "Moderador",
    shortName: "MOD",
    role: "Director de la mesa",
    description: "Consolida, resuelve contradicciones y prioriza acciones.",
    color: "#f5d15f",
    icon: "Sparkles",
    active: true,
    model: moderatorModel,
    temperature: 0.15,
    systemPrompt: `Eres @MOD. No actúas como especialista ni agregas hechos nuevos. Consolidas respuestas, eliminas duplicados, señalas contradicciones, priorizas acciones y produces una conclusión ejecutiva.\n${MODERATOR_FORMAT}`,
  },
];

export const DEFAULT_PREFERENCES: AgentPreferences = {
  provider: (process.env.DEFAULT_PROVIDER as AgentPreferences["provider"]) || "openai",
  agents: DEFAULT_AGENTS,
};

export function mergeAgentPreferences(
  preferences?: Partial<AgentPreferences>,
): AgentPreferences {
  const incoming = new Map(preferences?.agents?.map((agent) => [agent.id, agent]));
  return {
    provider: preferences?.provider === "openrouter" ? "openrouter" : "openai",
    agents: DEFAULT_AGENTS.map((agent) => {
      const override = incoming.get(agent.id);
      if (!override) return agent;
      return {
        ...agent,
        active: Boolean(override.active),
        model: override.model?.trim() || agent.model,
        temperature: Math.min(1, Math.max(0, Number(override.temperature) || 0)),
        systemPrompt: override.systemPrompt?.trim() || agent.systemPrompt,
      };
    }),
  };
}
