from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database import Bill, Notification
from agents.base_agent import BaseAgent

class BillReminderAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Bill Reminder Agent",
            role="accounts payable and bill monitoring assistant"
        )

    def scan_and_remind_bills(self, db: Session, user_id: int) -> int:
        """
        Scan unpaid bills due within the next 3 days and generate notifications.
        Returns the count of reminders created.
        """
        today = datetime.now().date()
        due_limit = today + timedelta(days=3)

        upcoming_bills = db.query(Bill).filter(
            Bill.user_id == user_id,
            Bill.is_paid == False,
            Bill.due_date >= today,
            Bill.due_date <= due_limit
        ).all()

        reminders_sent = 0
        for bill in upcoming_bills:
            msg = f"Reminder: Your bill '{bill.name}' of ${bill.amount:.2f} is due on {bill.due_date}."
            
            # Check if this notification already exists for today
            existing = db.query(Notification).filter(
                Notification.user_id == user_id,
                Notification.message == msg,
                Notification.is_read == False
            ).first()

            if not existing:
                noti = Notification(
                    user_id=user_id,
                    message=msg,
                    type="bill_reminder",
                    is_read=False
                )
                db.add(noti)
                reminders_sent += 1

        if reminders_sent > 0:
            db.commit()

        return reminders_sent
