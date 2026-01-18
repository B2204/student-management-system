from pydantic import BaseModel, EmailStr
from typing import Optional, List

class DepartmentBase(BaseModel):
    name: str

class DepartmentCreate(DepartmentBase):
    pass

class Department(DepartmentBase):
    id: int
    class Config:
        from_attributes = True

class StudentBase(BaseModel):
    roll_no: int
    name: str
    email: EmailStr
    phone: Optional[str] = None
    department_id: int
    year: int
    marks: float

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    department_id: Optional[int] = None
    year: Optional[int] = None
    marks: Optional[float] = None

class Student(StudentBase):
    department: Optional[Department] = None
    class Config:
        from_attributes = True

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    role: str = "Viewer"

class UserLogin(UserBase):
    password: str

class User(UserBase):
    id: int
    role: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
