from pydantic import BaseModel, Field

#What the frontend sends us:
class ParseRequest(BaseModel):
    #how much text one request can use
    text: str = Field(min_length=1, max_length=1000)

# The mold Claude must fill
# We clean the data 
class TodoSuggestion(BaseModel):
    title: str
    description: str | None = None

#Claude must return one object
class TodoSuggestions(BaseModel):
    todos: list[TodoSuggestion]