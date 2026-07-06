import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database import Expense
from agents.base_agent import BaseAgent

class ExpenseTrackingAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Expense Tracking Agent",
            role="expense tracking and categorization specialist"
        )

    def categorize_and_check_duplicate(self, db: Session, user_id: int, amount: float, description: str, date_str: str) -> dict:
        """
        Categorize transaction using AI and detect duplicates.
        """
        # 1. AI Categorization Prompt
        prompt = f"""
        Analyze the following transaction:
        Amount: {amount}
        Description: "{description}"
        Date: {date_str}

        Categorize this transaction into exactly one of these categories:
        - Food
        - Shopping
        - Travel
        - Education
        - Bills
        - Entertainment
        - Health
        - Others

        Return a JSON object with:
        "category": (one of the options above)
        "confidence": (0.0 to 1.0)
        "justification": (short explanation)
        """
        
        category_json = self._call_gemini(prompt, schema_format="json")
        
        try:
            ai_result = json.loads(category_json)
            category = ai_result.get("category", "Others")
        except Exception:
            category = "Others"
            ai_result = {"category": "Others", "confidence": 0.5, "justification": "Failed to parse AI output"}

        # 2. Duplicate Detection
        # Match transactions with the same amount and user_id, in a range of +/- 3 days
        date_obj = datetime.strptime(date_str, "%Y-%m-%d").date()
        start_date = date_obj - timedelta(days=3)
        end_date = date_obj + timedelta(days=3)
        
        duplicates = db.query(Expense).filter(
            Expense.user_id == user_id,
            Expense.amount == amount,
            Expense.date >= start_date,
            Expense.date <= end_date,
            Expense.description == description
        ).all()

        is_duplicate = len(duplicates) > 0

        return {
            "category": category,
            "is_duplicate": is_duplicate,
            "ai_details": ai_result
        }
