import os
from uuid import uuid4
from fastapi import UploadFile

UPLOAD_DIR = "uploads/posts"

def save_image(image_file: UploadFile | None) -> str | None:

    if image_file is None:
        return None

    try:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        ext = image_file.filename.split(".")[-1]
        filename = f"{uuid4()}.{ext}"
        path = os.path.join(UPLOAD_DIR, filename)

        with open(path, "wb") as buffer:
            content = image_file.file.read()
            buffer.write(content)

        image_file.file.close() 

        return path.replace("\\", "/")
    except Exception as e:
        print(f"Error saving image: {e}") # لاگ خطا
        return None


def delete_image(path: str | None):
    if path and os.path.exists(path):
        try:
            os.remove(path)
        except Exception as e:
            print(f"Error deleting image {path}: {e}")
        