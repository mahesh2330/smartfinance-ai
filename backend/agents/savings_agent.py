import json
from datetime import datetime
from sqlalchemy.orm import Session
from database import SavingsGoal, Expense, Income
from agents.base_agent import BaseAgent

class SavingsAdvisorAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Savings Advisor Agent",
            role="savings, goals, and wealth preservation strategist"
        )

    def analyze_savings_goal(self, db: Session, user_id: int, goal_id: int) -> dict:
        """
        Analyze progress on a specific savings goal, estimate timeline, and suggest actions.
        """
        goal = db.query(SavingsGoal).filter(SavingsGoal.user_id == user_id, SavingsGoal.id == goal_id).first()
        if not goal:
            return {"error": "Goal not found"}

        # Calculate average monthly income & expense for user to determine net savings capacity
        incomes = db.query(Income).filter(Income.user_id == user_id).all()
        expenses = db.query(Expense).filter(Expense.user_id == user_id).all()

        total_income = sum(i.amount for i in incomes)
        total_expense = sum(e.amount for e in expenses)
        
        # Monthly averages
        now = datetime.now()
        # Find unique months in transactions to compute averages
        months = set()
        for i in incomes:
            months.add(i.date.strftime("%Y-%m"))
        for e in expenses:
            months.add(e.date.strftime("%Y-%m"))
            
        num_months = max(len(months), 1)
        avg_monthly_surplus = max((total_income - total_expense) / num_months, 50.0) # Assume at least $50 surplus

        remaining_needed = max(goal.target_amount - goal.current_amount, 0.0)

        prompt = f"""
        Savings Goal: "{goal.name}"
        Target Amount: ${goal.target_amount}
        Current Amount: ${goal.current_amount}
        Remaining Amount Needed: ${remaining_needed}
        Target Date: {goal.target_date}
        User's Average Monthly Financial Surplus: ${avg_monthly_surplus:.2f}

        Based on these metrics, suggest savings strategies and estimate how long (in months) it will take to reach the goal.
        Return a JSON object in this format:
        {{
            "monthly_savings_target": 350.0,
            "timeline_months": 8.5,
            "strategies": [
                "Strategy 1...",
                "Strategy 2..."
            ],
            "advice": "Summary of saving viability."
        }}
        """

        result = self._call_gemini(prompt, schema_format="json")
        try:
            advice_data = json.loads(result)
        except Exception:
            # Fallback calculations
            target_monthly = remaining_needed / 6.0 if remaining_needed > 0 else 0
            timeline = (remaining_needed / avg_monthly_surplus) if avg_monthly_surplus > 0 else 99
            advice_data = {
                "monthly_savings_target": round(target_monthly, 2),
                "timeline_months": round(timeline, 1),
                "strategies": [
                    "Transfer a fixed percentage of income to savings immediately.",
                    "Review utility providers to optimize regular costs.",
                    "Cancel unused fitness, software, or media subscriptions."
                ],
                "advice": f"At your current average surplus of ${avg_monthly_surplus:.2f}/mo, it will take approximately {timeline:.1f} months to reach your target."
            }

        return advice_data
