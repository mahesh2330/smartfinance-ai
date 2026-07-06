import os
import json
import logging
import google.generativeai as genai

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize gemini model if API key is provided
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
model_initialized = False

if GEMINI_API_KEY:
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model_initialized = True
        logger.info("Gemini API successfully configured.")
    except Exception as e:
        logger.error(f"Error configuring Gemini API: {e}")

class BaseAgent:
    def __init__(self, name: str, role: str):
        self.name = name
        self.role = role
        self.system_instruction = f"You are the {name}, an expert {role} in the SmartFinance AI personal finance system. Collaborate with other agents to provide deep financial advice. Always structure your advice clearly."

    def _call_gemini(self, prompt: str, schema_format: str = None) -> str:
        if model_initialized:
            try:
                # We use gemini-1.5-flash as default stable and fast model
                model = genai.GenerativeModel(
                    model_name="gemini-1.5-flash",
                    system_instruction=self.system_instruction
                )
                
                # If schema is expected as JSON, we request JSON structure
                generation_config = {}
                if schema_format == "json":
                    generation_config = {"response_mime_type": "application/json"}
                    
                response = model.generate_content(prompt, generation_config=generation_config)
                return response.text
            except Exception as e:
                logger.error(f"Gemini API execution error: {e}. Falling back to mock generator.")
        
        return self._generate_mock_response(prompt, schema_format)

    def _generate_mock_response(self, prompt: str, schema_format: str = None) -> str:
        # Implementation of Mock returns based on agent identity or prompt keywords
        logger.info(f"Generating mock response for {self.name}")
        prompt_lower = prompt.lower()
        
        if schema_format == "json":
            # Let's inspect prompt to see what agent wants
            if "categorize" in prompt_lower:
                # Mock categorization
                category = "Others"
                for cat in ["food", "shopping", "travel", "education", "bills", "entertainment", "health"]:
                    if cat in prompt_lower:
                        category = cat.capitalize()
                        break
                return json.dumps({
                    "category": category,
                    "confidence": 0.9,
                    "is_duplicate_potential": False,
                    "justification": f"Recognized '{category}' from the context of transaction description."
                })
            
            if "budget" in prompt_lower:
                return json.dumps({
                    "recommended_budgets": [
                        {"category": "Food", "amount": 400.0, "reason": "Based on average food expenses of ~15% of your income"},
                        {"category": "Shopping", "amount": 200.0, "reason": "Recommended discretionary spending limit"},
                        {"category": "Travel", "amount": 150.0, "reason": "Commuting and fuel allowance"},
                        {"category": "Bills", "amount": 600.0, "reason": "Covers utilities and recurring bills"},
                        {"category": "Entertainment", "amount": 100.0, "reason": "Leisure activities budget"}
                    ]
                })

            if "savings" in prompt_lower:
                return json.dumps({
                    "monthly_savings_target": 500.0,
                    "timeline_months": 10.0,
                    "strategies": [
                        "Automate a direct transfer to your savings account on payday.",
                        "Reduce Food or Dining out expenditures by cooking at home two extra days per week.",
                        "Review streaming and subscription bills to cancel unused services."
                    ],
                    "advice": "Setting a savings target of $500 monthly will hit your goal of $5,000 in 10 months comfortably based on your current cash flows."
                })
                
            if "insight" in prompt_lower or "predict" in prompt_lower:
                return json.dumps({
                    "predicted_next_month_expenses": 1450.0,
                    "increasing_reason": "Your dining out (Food) and retail shopping have increased by 18% over the past two weeks.",
                    "cost_cutting_opportunities": "Try setting lower caps on 'Shopping' and review active utilities.",
                    "trend_summary": "Spending is in an upward trend due to weekend leisure activities, but savings rate is stable."
                })
        
        # General chat or advice answers
        if "hello" in prompt_lower or "hi" in prompt_lower:
            return f"Hello! I am {self.name}, your {self.role}. How can I assist you with your finances today?"
        
        return (
            f"Here is an AI generated advice from {self.name}: "
            "To build strong financial health, practice the 50/30/20 rule: 50% for Needs, 30% for Wants, and 20% for Savings. "
            "Your transactions look healthy, but keeping category budgets active will protect you from impulse spending."
        )
