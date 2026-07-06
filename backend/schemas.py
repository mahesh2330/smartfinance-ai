from pydantic import BaseModel, EmailStr
from datetime import datetime, date
from typing import Optional, List

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# Income Schemas
class IncomeBase(BaseModel):
    amount: float
    category: str
    date: date
    description: Optional[str] = None

class IncomeCreate(IncomeBase):
    pass

class IncomeResponse(IncomeBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

# Expense Schemas
class ExpenseBase(BaseModel):
    amount: float
    category: str
    date: date
    description: Optional[str] = None

class ExpenseCreate(ExpenseBase):
    pass

class ExpenseResponse(ExpenseBase):
    id: int
    user_id: int
    is_duplicate: bool

    class Config:
        from_attributes = True

# Budget Schemas
class BudgetBase(BaseModel):
    category: str
    amount: float
    month: str # YYYY-MM

class BudgetCreate(BudgetBase):
    pass

class BudgetResponse(BudgetBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

# Savings Goal Schemas
class SavingsGoalBase(BaseModel):
    name: str
    target_amount: float
    current_amount: Optional[float] = 0.0
    target_date: date

class SavingsGoalCreate(SavingsGoalBase):
    pass

class SavingsGoalResponse(SavingsGoalBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Bill Schemas
class BillBase(BaseModel):
    name: str
    amount: float
    due_date: date
    recurrence: str
    is_paid: Optional[bool] = False

class BillCreate(BillBase):
    pass

class BillResponse(BillBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

# Notification Schemas
class NotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    is_read: bool
    type: str
    created_at: datetime

    class Config:
        from_attributes = True

# AI Insight Schemas
class AIInsightResponse(BaseModel):
    id: int
    user_id: int
    summary: str
    details: str
    type: str
    created_at: datetime

    class Config:
        from_attributes = True

# Custom queries / replies
class UserQuestion(BaseModel):
    question: str

class AIChatResponse(BaseModel):
    response: str
    agent: str
