import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database import Expense, Income, AIInsight
from agents.base_agent import BaseAgent

class FinancialInsightsAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Financial Insights Agent",
            role="senior personal finance advisor and trend forecaster"
        )

    def generate_dashboard_insights(self, db: Session, user_id: int) -> dict:
        """
        Generate financial recommendations, predictions, and cost cutting suggestions.
        """
        incomes = db.query(Income).filter(Income.user_id == user_id).all()
        expenses = db.query(Expense).filter(Expense.user_id == user_id).all()

        total_income = sum(i.amount for i in incomes)
        total_expense = sum(e.amount for e in expenses)

        # Categorize expenses
        cat_map = {}
        for e in expenses:
            cat_map[e.category] = cat_map.get(e.category, 0.0) + e.amount

        # Highest spending category
        highest_cat = "N/A"
        highest_amount = 0.0
        if cat_map:
            highest_cat = max(cat_map, key=cat_map.get)
            highest_amount = cat_map[highest_cat]

        prompt = f"""
        Provide a comprehensive financial summary report.
        User data:
        Total Income: ${total_income:.2f}
        Total Expenses: ${total_expense:.2f}
        Highest Spending Category: "{highest_cat}" (${highest_amount:.2f})
        All Category breakdown: {json.dumps(cat_map)}

        Based on this, return a JSON response answering:
        1. Explain why spending is increasing or how they can balance their budget.
        2. Predict next month's total expenses based on previous data.
        3. Recommend specific cost-cutting opportunities.
        4. Suggest overall savings strategies.

        Return a JSON structure:
        {{
            "predicted_next_month_expenses": 1200.0,
            "increasing_reason": "Summary of spending changes.",
            "cost_cutting_opportunities": "Opportunities description.",
            "trend_summary": "Overall trend report."
        }}
        """

        result = self._call_gemini(prompt, schema_format="json")
        try:
            insights = json.loads(result)
        except Exception:
            # Fallback
            insights = {
                "predicted_next_month_expenses": round(total_expense * 1.05, 2) if total_expense > 0 else 1000.0,
                "increasing_reason": f"Highest concentration is currently in '{highest_cat}', which accounts for the bulk of outflows.",
                "cost_cutting_opportunities": f"Look to optimize your spending on '{highest_cat}' to save up to 10% next month.",
                "trend_summary": "Your savings rate is healthy, but monitoring discretionary items will stabilize cash flows."
            }

        return insights

    def answer_custom_question(self, db: Session, user_id: int, question: str) -> str:
        """
        Respond to user-specified queries using Gemini API.
        """
        incomes = db.query(Income).filter(Income.user_id == user_id).all()
        expenses = db.query(Expense).filter(Expense.user_id == user_id).all()
        
        # Summary details to feed the LLM
        summary_context = f"""
        User financial context:
        - Total income records count: {len(incomes)} (Sum: ${sum(i.amount for i in incomes):.2f})
        - Total expense records count: {len(expenses)} (Sum: ${sum(e.amount for e in expenses):.2f})
        """

        prompt = f"""
        Context:
        {summary_context}

        Question: "{question}"

        Provide a supportive, expert financial reply as an AI Assistant. Be clear, concise, and professional.
        """
        return self._call_gemini(prompt)
