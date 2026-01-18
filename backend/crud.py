from sqlalchemy.orm import Session
import models, schemas
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = pwd_context.hash(user.password)
    db_user = models.User(username=user.username, password_hash=hashed_password, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_students(db: Session, skip: int = 0, limit: int = 100, dept_id: int = None, search: str = None):
    query = db.query(models.Student)
    if dept_id:
        query = query.filter(models.Student.department_id == dept_id)
    if search:
        query = query.filter(models.Student.name.contains(search) | models.Student.email.contains(search))
    return query.offset(skip).limit(limit).all()

def get_student(db: Session, roll_no: int):
    return db.query(models.Student).filter(models.Student.roll_no == roll_no).first()

def create_student(db: Session, student: schemas.StudentCreate):
    db_student = models.Student(**student.dict())
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student

def update_student(db: Session, roll_no: int, student: schemas.StudentUpdate):
    db_student = get_student(db, roll_no)
    if db_student:
        for key, value in student.dict(exclude_unset=True).items():
            setattr(db_student, key, value)
        db.commit()
        db.refresh(db_student)
    return db_student

def delete_student(db: Session, roll_no: int):
    db_student = get_student(db, roll_no)
    if db_student:
        db.delete(db_student)
        db.commit()
        return True
    return False

def get_departments(db: Session):
    return db.query(models.Department).all()

def create_department(db: Session, dept: schemas.DepartmentCreate):
    db_dept = models.Department(name=dept.name)
    db.add(db_dept)
    db.commit()
    db.refresh(db_dept)
    return db_dept
