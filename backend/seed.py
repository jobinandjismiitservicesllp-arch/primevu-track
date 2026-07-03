"""Optional: seed the database with starter data. Run: python seed.py"""
from database import Base, engine, SessionLocal
import models

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.query(models.Employee).count() == 0:
    for name, desig in [
        ("Joseph", "Product Manager"),
        ("Amal", "VR/XR Lead"),
        ("Anson", "Robotics Lead"),
    ]:
        db.add(models.Employee(name=name, designation=desig))
    db.commit()
    print("Seeded 3 employees.")
else:
    print("Employees already present, skipping.")
db.close()
