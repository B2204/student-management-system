from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models

def init_db():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if departments exist
    if not db.query(models.Department).first():
        cs = models.Department(name="Computer Science")
        it = models.Department(name="Information Technology")
        ece = models.Department(name="Electronics")
        db.add_all([cs, it, ece])
        db.commit()
        
        # Add sample students
        s1 = models.Student(roll_no=101, name="John Doe", email="john@example.com", phone="1234567890", department_id=1, year=3, marks=85.5)
        s2 = models.Student(roll_no=102, name="Jane Smith", email="jane@example.com", phone="0987654321", department_id=2, year=2, marks=35.0)
        s3 = models.Student(roll_no=103, name="Bob Wilson", email="bob@example.com", phone="1122334455", department_id=1, year=4, marks=78.0)
        db.add_all([s1, s2, s3])
        db.commit()
    
    db.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized with sample data.")
