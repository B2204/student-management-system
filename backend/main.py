from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import crud, models, schemas
from database import engine, get_db
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from io import StringIO
from fastapi.responses import StreamingResponse

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/departments/", response_model=schemas.Department)
def create_department(dept: schemas.DepartmentCreate, db: Session = Depends(get_db)):
    return crud.create_department(db, dept)

@app.get("/departments/", response_model=List[schemas.Department])
def read_departments(db: Session = Depends(get_db)):
    return crud.get_departments(db)

@app.post("/students/", response_model=schemas.Student)
def create_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    return crud.create_student(db, student)

@app.get("/students/", response_model=List[schemas.Student])
def read_students(skip: int = 0, limit: int = 100, dept_id: int = None, search: str = None, db: Session = Depends(get_db)):
    return crud.get_students(db, skip=skip, limit=limit, dept_id=dept_id, search=search)

@app.get("/students/{roll_no}", response_model=schemas.Student)
def read_student(roll_no: int, db: Session = Depends(get_db)):
    db_student = crud.get_student(db, roll_no)
    if db_student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return db_student

@app.put("/students/{roll_no}", response_model=schemas.Student)
def update_student(roll_no: int, student: schemas.StudentUpdate, db: Session = Depends(get_db)):
    return crud.update_student(db, roll_no, student)

@app.delete("/students/{roll_no}")
def delete_student(roll_no: int, db: Session = Depends(get_db)):
    success = crud.delete_student(db, roll_no)
    if not success:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"detail": "Student deleted"}

@app.get("/reports/stats")
def get_stats(db: Session = Depends(get_db)):
    all_students = db.query(models.Student).all()
    if not all_students:
        return {"total": 0, "pass": 0, "fail": 0, "avg": 0}
    
    total = len(all_students)
    pass_count = len([s for s in all_students if s.marks >= 40])
    avg_marks = sum([s.marks for s in all_students]) / total
    
    return {
        "total": total,
        "pass": pass_count,
        "fail": total - pass_count,
        "avg": round(avg_marks, 2)
    }

@app.get("/reports/export/csv")
def export_csv(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    data = []
    for s in students:
        data.append({
            "Roll No": s.roll_no,
            "Name": s.name,
            "Email": s.email,
            "Dept ID": s.department_id,
            "Year": s.year,
            "Marks": s.marks,
            "Status": "Pass" if s.marks >= 40 else "Fail"
        })
    df = pd.DataFrame(data)
    stream = StringIO()
    df.to_csv(stream, index=False)
    
    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=students_report.csv"
    return response
