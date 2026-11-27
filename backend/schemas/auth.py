from sqlmodel import SQLModel

# What /auth/login returns. "bearer" tells the client to send it as:
#   Authorization: Bearer <access_token>
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"
