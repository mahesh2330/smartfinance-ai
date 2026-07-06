from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, date
from typing import List, Optional

import database as db_module
from database import get_db, Base, engine, User, Income, Expense, Budget, SavingsGoal, Bill, Notification, AIInsight
import schemas
import auth
from agents import ExpenseTrackingAgent, BudgetPlanningAgent, SavingsAdvisorAgent, FinancialInsightsAgent, BillReminderAgent

# Initialize DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartFinance AI API", version="1.0.0")

# Allow CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate Agents
expense_agent = ExpenseTrackingAgent()
budget_agent = BudgetPlanningAgent()
savings_agent = SavingsAdvisorAgent()
insights_agent = FinancialInsightsAgent()
bill_agent = BillReminderAgent()

# ----------------- AUTH ROUTES -----------------

@app.post("/api/auth/register", response_model=schemas.UserResponse)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user_data.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = auth.get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        hashed_password=hashed_pwd,
        full_name=user_data.full_name
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/auth/login", response_model=schemas.Token)
def login(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not auth.verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/profile", response_model=schemas.UserResponse)
def get_profile(current_user: User = Depends(auth.get_current_user)):
    return current_user

@app.put("/api/auth/profile", response_model=schemas.UserResponse)
def update_profile(user_update: schemas.UserBase, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    current_user.email = user_update.email
    if user_update.full_name:
        current_user.full_name = user_update.full_name
    db.commit()
    db.refresh(current_user)
    return current_user


# ----------------- INCOME ROUTES -----------------

@app.get("/api/incomes", response_model=List[schemas.IncomeResponse])
def get_incomes(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    return db.query(Income).filter(Income.user_id == current_user.id).order_by(Income.date.desc()).all()

@app.post("/api/incomes", response_model=schemas.IncomeResponse)
def create_income(income: schemas.IncomeCreate, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    new_income = Income(
        user_id=current_user.id,
        amount=income.amount,
        category=income.category,
        date=income.date,
        description=income.description
    )
    db.add(new_income)
    db.commit()
    db.refresh(new_income)
    return new_income

@app.delete("/api/incomes/{income_id}")
def delete_income(income_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    item = db.query(Income).filter(Income.id == income_id, Income.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Income not found")
    db.delete(item)
    db.commit()
    return {"message": "Income deleted successfully"}


# ----------------- EXPENSE ROUTES -----------------

@app.get("/api/expenses", response_model=List[schemas.ExpenseResponse])
def get_expenses(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    return db.query(Expense).filter(Expense.user_id == current_user.id).order_by(Expense.date.desc()).all()

@app.post("/api/expenses", response_model=schemas.ExpenseResponse)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    # Run Agentic check for category recommendation & duplicates
    agent_result = expense_agent.categorize_and_check_duplicate(
        db, current_user.id, expense.amount, expense.description or "", expense.date.strftime("%Y-%m-%d")
    )
    
    # Use agent categorized title if category matches "Others" or user left it blank
    final_category = expense.category if expense.category and expense.category != "Others" else agent_result["category"]

    new_expense = Expense(
        user_id=current_user.id,
        amount=expense.amount,
        category=final_category,
        date=expense.date,
        description=expense.description,
        is_duplicate=agent_result["is_duplicate"]
    )
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    # Trigger budget threshold warning evaluation
    month_str = expense.date.strftime("%Y-%m")
    budget_agent.verify_budget_limits(db, current_user.id, month_str)

    return new_expense

@app.delete("/api/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    item = db.query(Expense).filter(Expense.id == expense_id, Expense.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(item)
    db.commit()
    return {"message": "Expense deleted successfully"}


# ----------------- BUDGET ROUTES -----------------

@app.get("/api/budgets", response_model=List[schemas.BudgetResponse])
def get_budgets(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    return db.query(Budget).filter(Budget.user_id == current_user.id).all()

@app.post("/api/budgets", response_model=schemas.BudgetResponse)
def create_budget(budget: schemas.BudgetCreate, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    # Overwrite if category & month budget exists
    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.category == budget.category,
        Budget.month == budget.month
    ).first()

    if existing:
        existing.amount = budget.amount
        db.commit()
        db.refresh(existing)
        return existing

    new_budget = Budget(
        user_id=current_user.id,
        category=budget.category,
        amount=budget.amount,
        month=budget.month
    )
    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)
    return new_budget

@app.get("/api/budgets/recommend")
def get_budget_recommendations(income: float):
    return budget_agent.suggest_monthly_budgets(income)

@app.delete("/api/budgets/{budget_id}")
def delete_budget(budget_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    item = db.query(Budget).filter(Budget.id == budget_id, Budget.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Budget not found")
    db.delete(item)
    db.commit()
    return {"message": "Budget deleted successfully"}


# ----------------- SAVINGS GOALS ROUTES -----------------

@app.get("/api/savings-goals", response_model=List[schemas.SavingsGoalResponse])
def get_savings_goals(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    return db.query(SavingsGoal).filter(SavingsGoal.user_id == current_user.id).all()

@app.post("/api/savings-goals", response_model=schemas.SavingsGoalResponse)
def create_savings_goal(goal: schemas.SavingsGoalCreate, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    new_goal = SavingsGoal(
        user_id=current_user.id,
        name=goal.name,
        target_amount=goal.target_amount,
        current_amount=goal.current_amount or 0.0,
        target_date=goal.target_date
    )
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)
    return new_goal

@app.put("/api/savings-goals/{goal_id}", response_model=schemas.SavingsGoalResponse)
def update_savings_goal(goal_id: int, current_amount: float, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    goal = db.query(SavingsGoal).filter(SavingsGoal.id == goal_id, SavingsGoal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Savings Goal not found")
    goal.current_amount = current_amount
    db.commit()
    db.refresh(goal)
    return goal

@app.get("/api/savings-goals/{goal_id}/analyze")
def analyze_savings_goal(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    return savings_agent.analyze_savings_goal(db, current_user.id, goal_id)

@app.delete("/api/savings-goals/{goal_id}")
def delete_savings_goal(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    item = db.query(SavingsGoal).filter(SavingsGoal.id == goal_id, SavingsGoal.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Savings goal not found")
    db.delete(item)
    db.commit()
    return {"message": "Savings goal deleted successfully"}


# ----------------- BILLS ROUTES -----------------

@app.get("/api/bills", response_model=List[schemas.BillResponse])
def get_bills(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    # Scan/Remind bills before returning
    bill_agent.scan_and_remind_bills(db, current_user.id)
    return db.query(Bill).filter(Bill.user_id == current_user.id).order_by(Bill.due_date.asc()).all()

@app.post("/api/bills", response_model=schemas.BillResponse)
def create_bill(bill: schemas.BillCreate, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    new_bill = Bill(
        user_id=current_user.id,
        name=bill.name,
        amount=bill.amount,
        due_date=bill.due_date,
        recurrence=bill.recurrence,
        is_paid=bill.is_paid or False
    )
    db.add(new_bill)
    db.commit()
    db.refresh(new_bill)
    return new_bill

@app.put("/api/bills/{bill_id}/pay", response_model=schemas.BillResponse)
def pay_bill(bill_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    bill = db.query(Bill).filter(Bill.id == bill_id, Bill.user_id == current_user.id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    
    bill.is_paid = True
    
    # Optional: Automatically record it as an expense in 'Bills' category
    expense = Expense(
        user_id=current_user.id,
        amount=bill.amount,
        category="Bills",
        date=date.today(),
        description=f"Payment for {bill.name}"
    )
    db.add(expense)
    db.commit()
    db.refresh(bill)
    return bill

@app.delete("/api/bills/{bill_id}")
def delete_bill(bill_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    item = db.query(Bill).filter(Bill.id == bill_id, Bill.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Bill not found")
    db.delete(item)
    db.commit()
    return {"message": "Bill deleted successfully"}


# ----------------- NOTIFICATION ROUTES -----------------

@app.get("/api/notifications", response_model=List[schemas.NotificationResponse])
def get_notifications(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    return db.query(Notification).filter(Notification.user_id == current_user.id).order_by(Notification.created_at.desc()).all()

@app.put("/api/notifications/{notification_id}/read")
def read_notification(notification_id: int, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    noti = db.query(Notification).filter(Notification.id == notification_id, Notification.user_id == current_user.id).first()
    if not noti:
        raise HTTPException(status_code=404, detail="Notification not found")
    noti.is_read = True
    db.commit()
    return {"message": "Notification marked as read"}

@app.put("/api/notifications/read-all")
def read_all_notifications(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    db.query(Notification).filter(Notification.user_id == current_user.id, Notification.is_read == False).update({Notification.is_read: True}, synchronize_session=False)
    db.commit()
    return {"message": "All notifications marked as read"}


# ----------------- AI AGENTS / GENERAL INSIGHT ENDPOINTS -----------------

@app.get("/api/ai/dashboard-insights")
def get_insights(db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    # Generates prediction, reason, cost-cutting tips, etc.
    return insights_agent.generate_dashboard_insights(db, current_user.id)

@app.post("/api/ai/chat", response_model=schemas.AIChatResponse)
def ai_chat(question: schemas.UserQuestion, db: Session = Depends(get_db), current_user: User = Depends(auth.get_current_user)):
    # Answers any user financial question
    response = insights_agent.answer_custom_question(db, current_user.id, question.question)
    return {
        "response": response,
        "agent": insights_agent.name
    }
