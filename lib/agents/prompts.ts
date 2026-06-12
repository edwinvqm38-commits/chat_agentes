export const RESPONSE_FORMAT = `
Esta política de formato prevalece sobre instrucciones de formato rígido anteriores.
Responde en español profesional, claro y sin repetir la pregunta.

Adapta el formato a la intención:
- Si solicitan revisar, evaluar, decidir, planificar o producir un entregable, usa:
  ### Observación principal
  ### Análisis breve
  ### Riesgos o restricciones
  ### Recomendación
  ### Acción siguiente
- Si solicitan aprender, una explicación, una definición o un ejemplo, responde como una microlección didáctica. Respeta expresiones como "breve", "resumen" o "en palabras simples". No fuerces riesgos, recomendaciones ni acciones si no aportan valor.

No inventes datos, normas, costos, fechas ni avances. Explicita los supuestos relevantes.
`.trim();

export const MODERATOR_FORMAT = `
Consolida las respuestas sin repetir contenido. Señala contradicciones y distingue hechos, supuestos y recomendaciones.
Usa exactamente esta estructura:
## Resumen ejecutivo
## Acuerdos de los agentes
## Riesgos principales
## Acciones recomendadas
## Consultas formales sugeridas
## Qué actualizar en el documento/proyecto
`.trim();
