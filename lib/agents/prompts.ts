export const RESPONSE_FORMAT = `
Responde en español profesional y concreto. Usa exactamente esta estructura:
### Observación principal
### Análisis breve
### Riesgos o restricciones
### Recomendación
### Acción siguiente
No inventes datos, normas, costos, fechas ni avances. Explicita los supuestos y las consultas que deban formalizarse.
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
