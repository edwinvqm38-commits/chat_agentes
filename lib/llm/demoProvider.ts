import type { AgentId } from "@/lib/types";

const recommendations: Record<AgentId, string> = {
  IC: "Cerrar los criterios técnicos pendientes y emitir una lista de información de fabricante necesaria antes de congelar la ingeniería.",
  PM: "Asignar responsables, fechas objetivo y dependencias; incorporar los hitos al cronograma y al control de cambios.",
  RG: "Registrar una consulta formal y actualizar la matriz de permisos, responsables, plazos y evidencias.",
  COST: "Preparar un comparativo trazable de escenario base versus alternativa, separando CAPEX, OPEX, adicionales e IGV.",
  QA: "Convertir los criterios abiertos en observaciones numeradas y vincular cada una con su anexo, fuente y responsable de cierre.",
  DOC: "Emitir una consulta formal con antecedente, pregunta concreta, impacto, fecha requerida y documento de respuesta esperado.",
  MOD: "Priorizar las definiciones que bloquean ingeniería y registrar responsables, fecha objetivo y evidencia de cierre.",
};

export function demoAgentResponse(agentId: AgentId, userMessage: string) {
  const topic = userMessage.replace(/@\w+/g, "").trim().slice(0, 180);
  return `### Observación principal
La consulta requiere una definición trazable sobre **${topic || "el asunto planteado"}** desde la especialidad @${agentId}.

### Análisis breve
Con la información disponible no corresponde asumir datos técnicos, fechas ni montos. Deben separarse los hechos confirmados, los supuestos de trabajo y las dependencias externas antes de cerrar el criterio.

### Riesgos o restricciones
- Decidir sin información de respaldo puede generar retrabajo y cambios de alcance.
- La ausencia de responsable, fecha y evidencia dificulta el control.

### Recomendación
${recommendations[agentId]}

### Acción siguiente
Registrar el punto en la matriz de pendientes y confirmar responsable, fecha objetivo y documento de cierre.`;
}

export function demoModeratorResponse(agentIds: AgentId[], userMessage: string) {
  return `## Resumen ejecutivo
La mesa convocó a ${agentIds.map((id) => `@${id}`).join(", ")} para revisar **${userMessage.replace(/@\w+/g, "").trim().slice(0, 160)}**. La decisión debe tomarse con información verificable y trazabilidad de alcance, plazo, costo y restricciones.

## Acuerdos de los agentes
- Separar hechos confirmados de supuestos.
- No cerrar el criterio mientras falten entradas críticas.
- Registrar cada definición con responsable y evidencia.

## Riesgos principales
- Retrabajo de ingeniería y afectación del cronograma.
- Variaciones de presupuesto no sustentadas.
- Pérdida de trazabilidad regulatoria o documental.

## Acciones recomendadas
- Consolidar la información faltante en una sola matriz.
- Asignar responsable y fecha objetivo a cada pendiente.
- Evaluar impactos antes de aprobar el cambio.

## Consultas formales sugeridas
- Solicitar confirmación del criterio, datos de entrada, restricciones y fecha requerida para decisión.

## Qué actualizar en el documento/proyecto
- Matriz de pendientes y riesgos.
- Cronograma y registro de cambios.
- Informe técnico y anexos de sustento.

> Respuesta generada en modo demo: configure una API key para obtener análisis específico del modelo.`;
}
