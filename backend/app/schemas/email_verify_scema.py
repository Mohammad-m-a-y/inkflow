from pydantic import BaseModel , EmailStr


class EmailVerificationResponse(BaseModel):
    success: bool 
    message:  str 



class ResnedVerificationRequest(BaseModel):
    email: EmailStr