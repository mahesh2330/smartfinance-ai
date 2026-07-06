import json
from sqlalchemy.orm import Session
from database import Budget, Expense, Notification
from agents.base_agent import BaseAgent
from datetime import datetime

class BudgetPlanningAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Budget Planning Agent",
            role="personal budgeting planner and advisor"
        )

    def suggest_monthly_budgets(self, monthly_income: float) -> list:
        """
        Produce a proposed breakdown of budgets based on standard practices or income level.
        """
        prompt = f"""
        Given a monthly income of {monthly_income}, recommend a logical category-wise monthly budget split.
        Categories to use: Food, Shopping, Travel, Education, Bills, Entertainment, Health, Others.
        Ensure total recommended budget is <= income.
        Return a JSON object in this format:
        {{
            "recommended_budgets": [
                {{"category": "Food", "amount": 350.0, "reason": "Reason details"}},
                ...
            ]
        }}
        """
        result = self._call_gemini(prompt, schema_format="json")
        try:
            return json.loads(result).get("recommended_budgets", [])
        except Exception:
            # Fallback simple 50/30/20 budget
            return [
                {"category": "Food", "amount": monthly_income * 0.15, "reason": "Grocery and meal allowance"},
                {"category": "Shopping", "amount": monthly_income * 0.10, "reason": "Apparel and personal shopping"},
                {"category": "Travel", "amount": monthly_income * 0.08, "reason": "Transit and fuel budget"},
                {"category": "Bills", "amount": monthly_income * 0.35, "reason": "Rent, utilities, subscriptions"},
                {"category": "Entertainment", "amount": monthly_income * 0.10, "reason": "Leisure activities"},
                {"category": "Health", "amount": monthly_income * 0.07, "reason": "Medical and wellness"},
                {"category": "Others", "amount": monthly_income * 0.05, "reason": "Buffer categories"}
            ]

    def verify_budget_limits(self, db: Session, user_id: int, month_str: str) -> list:
        """
        Scan all active budgets for the current month and compare with actual expenses.
        Generate warning notifications if user exceeds 80% or 100%.
        """
        # Fetch budgets
        budgets = db.query(Budget).filter(
            Budget.user_id == user_id,
            Budget.month == month_str
        ).all()

        alerts = []

        for budget in budgets:
            # Calculate sum of expenses for this category & month
            # SQLite stores dates as strings/dates. We can filter dates starting with month_str (YYYY-MM)
            expenses_sum = db.query(Expense).filter(
                Expense.user_id == user_id,
                Expense.category == budget.category,
                Expense.date.like(f"{month_str}%")
            ).all()
            
            total_spent = sum(e.amount for e in expenses_sum)
            limit = budget.amount
            
            if limit <= 0:
                continue

            pct = (total_spent / limit) * 100
            
            # Check 100% threshold
            if pct >= 100:
                msg = f"Overspent! You have exceeded 100% of your {budget.category} budget (${total_spent:.2f} of ${limit:.2f})."
                self._create_notification_if_unique(db, user_id, msg, "budget_alert_100")
                alerts.append({"category": budget.category, "percentage": pct, "message": msg, "severity": "danger"})
            elif pct >= 80:
                msg = f"Warning! You have used {pct:.1f}% of your {budget.category} budget (${total_spent:.2f} of ${limit:.2f})."
                self._create_notification_if_unique(db, user_id, msg, "budget_alert_80")
                alerts.append({"category": budget.category, "percentage": pct, "message": msg, "severity": "warning"})

        return alerts

    def _create_notification_if_unique(self, db: Session, user_id: int, message: str, alert_type: str):
        # Prevent spamming the same notification content multiple times
        existing = db.query(Notification).filter(
            Notification.user_id == user_id,
            Notification.message == message,
            Notification.is_read == False
        ).first()
        
        if not existing:
            noti = Notification(
                user_id=user_id,
                message=message,
                type="budget_alert",
                is_read=False
            )
            db.add(noti)
            db.commit()
