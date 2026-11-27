import anthropic

from core.config import AI_MODEL
from schemas.ai import TodoSuggestion, TodoSuggestions

# Each AI feature = its own system prompt (its own "rules").
PARSE_PROMPT = """You turn a user's free text into todo items for a todo app.
Rules:
- One todo per distinct action. "gym and study" = two todos.
- title: short, starts with a verb, in the same language the user wrote.
- description: extra details (time, place, people) or null if there are none.
  Keep time words like "mañana" or "a las 7" here, the app has no due date field.
- Never invent tasks the user did not mention.
- If the text has no tasks, return an empty list."""

BREAKDOWN_PROMPT = """You break ONE todo into smaller subtasks for a todo app.
Rules:
- Return 3 to 7 subtasks, in the order they should be done.
- title: a concrete action that starts with a verb, doable in under one hour,
  in the same language as the todo.
- Each title must make sense alone in a todo list, so mention the main topic
  (e.g. "Calcular el RMSE del proyecto IS512", not just "Calcular el RMSE").
- description: one short practical tip, or null.
- If the todo is already small and simple, return an empty list."""

# Our own exception, like UserAlreadyExists
class AIError(Exception):
    def __init__(self, message: str, status_code: int = 503):
        super().__init__(message)
        self.status_code = status_code

class AIService:
    def __init__(self, client: anthropic.Anthropic):
        self.client = client

    def parse_todos(self, text: str) -> list[TodoSuggestion]:
        return self._ask_for_todos(PARSE_PROMPT, text)

    def breakdown_todo(self, title: str, description: str | None) -> list[TodoSuggestion]:
        # We send data from the data base, not only the user typed
        content = f"Todo: {title}\nDetails: {description or 'none'}"
        return self._ask_for_todos(BREAKDOWN_PROMPT, content)

    # ---------- Shared private helper ----------
    # The "_" means: only used inside this class.
    # Both features need the same call + error handling, so it lives here once.
    def _ask_for_todos(self, system_prompt: str, content: str) -> list[TodoSuggestion]:
        try:
            # messages.parse = messages.create + "answer using this mold".
            response = self.client.messages.parse(
                model=AI_MODEL,
                max_tokens=16000,
                system=system_prompt,
                messages=[{"role": "user", "content": content}],
                output_format=TodoSuggestions,
            )
        # Most specific errors first, the general one last.
        except anthropic.AuthenticationError as e:
            raise AIError("La API key de Anthropic no es válida", 500) from e
        except anthropic.RateLimitError as e:
            raise AIError("Demasiadas peticiones, espera unos segundos", 429) from e
        except anthropic.APIConnectionError as e:
            raise AIError("No se pudo conectar con Claude", 503) from e
        except anthropic.APIStatusError as e:
            raise AIError("Claude no pudo procesar la petición", 503) from e

        # Claude can decline a request. Always check before reading the result.
        if response.stop_reason == "refusal" or response.parsed_output is None:
            raise AIError("No pude convertir ese texto en tareas", 422)

        # parsed_output is already a TodoSuggestions object (validated by Pydantic).
        # Cut long titles to fit the database (max 200) and cap the list at 20.
        return [
            TodoSuggestion(title=t.title[:200], description=t.description)
            for t in response.parsed_output.todos[:20]
        ]