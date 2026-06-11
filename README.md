# Oficina Técnica IA · Chat Grupal de Agentes

MVP full-stack para coordinar una mesa técnica con agentes especializados en ingeniería, gestión de proyecto, riesgos regulatorios, costos, calidad documental y entregables.

## Funciones incluidas

- Sala de chat responsive con sidebar de agentes, historial y panel de contexto.
- Router por menciones (`@IC`, `@PM`, `@RG`, `@COST`, `@QA`, `@DOC`, `@todos`) e intención.
- Ejecución secuencial de especialistas y síntesis final de `@MOD`.
- Provider OpenAI-compatible para OpenAI y OpenRouter.
- Modelos, temperatura, estado y system prompt configurables por agente.
- Contexto compartido, resumen, decisiones, pendientes, riesgos y consultas abiertas.
- Persistencia JSON local intercambiable por una implementación de base de datos.
- Exportación de conversaciones a Markdown y copia de la síntesis.
- Modo demo claramente identificado cuando no existe una API key.

## Stack

- Next.js 16, React 19 y TypeScript estricto.
- Tailwind CSS 4 y componentes UI de estilo shadcn.
- Lucide React, Framer Motion y React Markdown.
- Route Handlers de Next.js en runtime Node.
- Almacenamiento JSON en `.data/store.json`.

## Instalación

```bash
npm install
copy .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Variables de entorno

### OpenAI

```env
DEFAULT_PROVIDER=openai
OPENAI_API_KEY=su_clave
OPENAI_BASE_URL=https://api.openai.com/v1
DEFAULT_AGENT_MODEL=gpt-4.1-mini
DEFAULT_MODERATOR_MODEL=gpt-4.1
```

### OpenRouter

```env
DEFAULT_PROVIDER=openrouter
OPENROUTER_API_KEY=su_clave
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
DEFAULT_AGENT_MODEL=openai/gpt-4.1-mini
DEFAULT_MODERATOR_MODEL=openai/gpt-4.1
```

Las claves se leen únicamente en el backend. Nunca se envían al navegador ni se guardan en `localStorage`.

## Pruebas rápidas

```text
@todos revisen si conviene reubicar la SE Hospicio considerando ingeniería, presupuesto, riesgos regulatorios, DIA, cronograma y control de cambios.

@IC revisa si hay restricciones técnicas para cerrar ingeniería de detalle si aún no se compran los equipos principales.

@PM arma acciones siguientes considerando que ingeniería básica está al 100% e ingeniería de detalle inicial al 40%.

@RG qué consultas formales deberíamos registrar si todavía falta acceso para estudio de suelos y resistividad.

@QA convierte esta respuesta en formato de informe ejecutivo con puntos técnicos y anexos.
```

Sin claves, `ENABLE_DEMO_MODE=true` genera respuestas estructuradas locales para validar el flujo. No representan análisis técnico real.

## Arquitectura

```text
app/api/chat             validación, orquestación y respuesta
app/api/conversations    conversaciones, contexto y preferencias
components/chat          interfaz de sala y paneles
components/ui            primitivas visuales
lib/agents               catálogo, prompts, router y orquestador
lib/llm                  contrato provider-agnostic y adaptadores
lib/memory               interfaz de persistencia JSON
lib/utils                exportación Markdown y utilidades
```

El flujo es: usuario → router → especialistas → moderador → actualización de memoria → UI.

## Referencias de diseño

- MultiAgent ChatLab: conversación grupal visual y mensajes identificados por agente.
- Agent Squad: clasificación de intención, selección de especialistas y contexto.
- LangGraph Agent Chat UI: separación UI/servidor y panel lateral de artefactos.
- LangGraph Swarm: historial compartido y handoff conceptual.
- Microsoft Agent Framework: workflow explícito, trazabilidad y futura aprobación humana.
- OpenAI Agents SDK JS/TS y Python: contratos de agentes, handoffs, guardrails y sesiones.
- Roundtable AI: ejecución de especialistas y consolidación.
- AgentPipe: salas, métricas y modelos por agente.
- AI Roundtable: personas técnicas y moderador.

La implementación adopta patrones, no código copiado de estos proyectos.

## Despliegue en Vercel

1. Importe este repositorio en Vercel.
2. Configure `OPENAI_API_KEY` o `OPENROUTER_API_KEY`.
3. Configure `DEFAULT_PROVIDER`, modelos y `APP_URL`.
4. Despliegue con el preset Next.js.

Vercel no ofrece disco persistente para funciones. Este MVP usa `/tmp` allí y conserva el estado activo en el cliente entre solicitudes, pero el historial puede perderse al recargar o cambiar de instancia. Para producción conecte el contrato de `lib/memory` a PostgreSQL, Supabase, Neon o Vercel Postgres.

## Limitaciones del MVP

- Los agentes se ejecutan secuencialmente.
- No hay autenticación ni aislamiento por usuario.
- La extracción de memoria usa secciones Markdown, no salida estructurada.
- No hay streaming ni cálculo normalizado de costos.
- JSON local no soporta concurrencia multiinstancia.

## Roadmap

### Fase 2

- PostgreSQL/Supabase y proyectos persistentes.
- Carga de PDF, Word y Excel.
- RAG, embeddings y base vectorial.
- Herramientas por agente, streaming, trazas y aprobaciones.

### Fases posteriores

- Matrices de riesgos, consultas, pendientes, cronograma y presupuesto.
- Revisión de memorias de cálculo y control de cambios.
- Login, roles, auditoría y exportación Word/PDF.

## Validación

```bash
npm run lint
npm run typecheck
npm run build
```
