import datetime
from sqlalchemy.orm import Session
from database import SessionLocal, Base, engine, User, Income, Expense, Budget, SavingsGoal, Bill, Notification
import auth

def seed():
    db = SessionLocal()
    
    # 1. Clear database
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    print("Seeding database...")

    # 2. Add test user
    hashed_pwd = auth.get_password_hash("password123")
    user = User(
        email="user@test.com",
        hashed_password=hashed_pwd,
        full_name="Alex Mercer"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # 3. Add incomes
    today = datetime.date.today()
    last_month = today - datetime.timedelta(days=30)
    two_months_ago = today - datetime.timedelta(days=60)

    incomes = [
        # Current month
        Income(user_id=user.id, amount=4200.0, category="Salary", date=today.replace(day=1), description="Primary Job Paycheck"),
        Income(user_id=user.id, amount=450.0, category="Freelance", date=today - datetime.timedelta(days=5), description="UI Redesign Contract"),
        # Last month
        Income(user_id=user.id, amount=4200.0, category="Salary", date=last_month.replace(day=1), description="Primary Job Paycheck"),
        Income(user_id=user.id, amount=300.0, category="Freelance", date=last_month - datetime.timedelta(days=12), description="Logo Design"),
        # Two months ago
        Income(user_id=user.id, amount=4200.0, category="Salary", date=two_months_ago.replace(day=1), description="Primary Job Paycheck"),
    ]
    db.add_all(incomes)

    # 4. Add budgets
    current_month_str = today.strftime("%Y-%m")
    last_month_str = last_month.strftime("%Y-%m")
    
    budgets = [
        Budget(user_id=user.id, category="Food", amount=500.0, month=current_month_str),
        Budget(user_id=user.id, category="Shopping", amount=300.0, month=current_month_str),
        Budget(user_id=user.id, category="Bills", amount=800.0, month=current_month_str),
        Budget(user_id=user.id, category="Entertainment", amount=200.0, month=current_month_str),
        Budget(user_id=user.id, category="Travel", amount=150.0, month=current_month_str),

        Budget(user_id=user.id, category="Food", amount=500.0, month=last_month_str),
        Budget(user_id=user.id, category="Shopping", amount=300.0, month=last_month_str),
        Budget(user_id=user.id, category="Bills", amount=800.0, month=last_month_str),
    ]
    db.add_all(budgets)

    # 5. Add expenses
    expenses = [
        # Current month
        Expense(user_id=user.id, amount=12.50, category="Food", date=today - datetime.timedelta(days=1), description="Coffee & Pastry"),
        Expense(user_id=user.id, amount=110.00, category="Food", date=today - datetime.timedelta(days=2), description="Weekly Groceries"),
        Expense(user_id=user.id, amount=45.00, category="Travel", date=today - datetime.timedelta(days=4), description="Gas Refuel"),
        Expense(user_id=user.id, amount=120.00, category="Shopping", date=today - datetime.timedelta(days=8), description="Leather shoes"),
        Expense(user_id=user.id, amount=15.00, category="Bills", date=today - datetime.timedelta(days=10), description="Streaming subscription"),
        Expense(user_id=user.id, amount=135.00, category="Bills", date=today - datetime.timedelta(days=14), description="Electric utility"),
        Expense(user_id=user.id, amount=85.00, category="Entertainment", date=today - datetime.timedelta(days=18), description="Concert tickets"),

        # Last month
        Expense(user_id=user.id, amount=140.00, category="Food", date=last_month - datetime.timedelta(days=1), description="Bulk Groceries"),
        Expense(user_id=user.id, amount=85.00, category="Shopping", date=last_month - datetime.timedelta(days=4), description="Office Chair"),
        Expense(user_id=user.id, amount=15.00, category="Bills", date=last_month - datetime.timedelta(days=10), description="Streaming subscription"),
        Expense(user_id=user.id, amount=145.00, category="Bills", date=last_month - datetime.timedelta(days=14), description="Electric utility"),
        Expense(user_id=user.id, amount=50.00, category="Entertainment", date=last_month - datetime.timedelta(days=20), description="Movie Night & Drinks"),

        # Two months ago
        Expense(user_id=user.id, amount=90.00, category="Food", date=two_months_ago - datetime.timedelta(days=2), description="Dinner outing"),
        Expense(user_id=user.id, amount=15.00, category="Bills", date=two_months_ago - datetime.timedelta(days=10), description="Streaming subscription"),
        Expense(user_id=user.id, amount=120.00, category="Bills", date=two_months_ago - datetime.timedelta(days=14), description="Electric utility"),
    ]
    db.add_all(expenses)

    # 6. Add savings goals
    goals = [
        SavingsGoal(user_id=user.id, name="Emergency Buffer fund", target_amount=5000.0, current_amount=1500.0, target_date=today + datetime.timedelta(days=180)),
        SavingsGoal(user_id=user.id, name="Holiday Escape", target_amount=1200.0, current_amount=400.0, target_date=today + datetime.timedelta(days=90)),
    ]
    db.add_all(goals)

    # 7. Add recurring bills
    bills = [
        Bill(user_id=user.id, name="Premium Internet Fiber", amount=75.00, due_date=today + datetime.timedelta(days=2), recurrence="Monthly", is_paid=False),
        Bill(user_id=user.id, name="Gym Membership", amount=49.00, due_date=today + datetime.timedelta(days=7), recurrence="Monthly", is_paid=False),
        Bill(user_id=user.id, name="Cloud Server Backup", amount=15.00, due_date=today - datetime.timedelta(days=5), recurrence="Monthly", is_paid=True),
    ]
    db.add_all(bills)

    # 8. Add initial notifications
    notifications = [
        Notification(user_id=user.id, message="Welcome to SmartFinance AI! Setup your savings goals to receive agent advisement.", type="generic", is_read=False),
    ]
    db.add_all(notifications)

    db.commit()
    db.close()
    print("Database successfully seeded.")

if __name__ == "__main__":
    seed()
