
import smtplib


server = smtplib.SMTP("smtp.gmail.com" , 587)

server.starttls()
server.login("inkflow.app2026@gmail.com" , "uwbgkkkxgrfivavu")

print("login success")
server.quit()