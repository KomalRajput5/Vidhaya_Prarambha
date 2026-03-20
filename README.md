# Vidhya Prarambh App

This is the backend repository for the Vidhya Prarambh application.

## Project Setup

To run this project in PyCharm without any version mismatches, you can configure your interpreter to install the dependencies listed below. A `requirements.txt` file has also been generated in the root directory for easier installation via `pip install -r requirements.txt` or by using PyCharm's automatic dependency resolution.

### Python Dependencies

Here is the exhaustive list of dependencies and their exact versions used in this project:

```text
alembic==1.16.5
annotated-types==0.7.0
anyio==4.10.0
bcrypt==4.0.1
certifi==2025.8.3
cffi==2.0.0
charset-normalizer==3.4.3
click==8.3.0
colorama==0.4.6
cryptography==46.0.1
distro==1.9.0
dnspython==2.8.0
ecdsa==0.19.1
email-validator==2.3.0
fastapi==0.117.1
greenlet==3.2.4
groq==0.32.0
h11==0.16.0
httpcore==1.0.9
httpx==0.28.1
idna==3.10
joblib==1.5.3
lxml==6.0.2
Mako==1.3.10
MarkupSafe==3.0.2
numpy==2.4.1
pandas==2.3.3
passlib==1.7.4
pyasn1==0.6.1
pycparser==2.23
pydantic==2.11.9
pydantic_core==2.33.2
PyPDF2==3.0.1
python-dateutil==2.9.0.post0   
python-docx==1.2.0
python-dotenv==1.1.1
python-jose==3.5.0
python-multipart==0.0.20       
pytz==2025.2
requests==2.32.5
rsa==4.9.1
scikit-learn==1.8.0
scipy==1.17.0
six==1.17.0
sniffio==1.3.1
SQLAlchemy==2.0.43
starlette==0.48.0
threadpoolctl==3.6.0
typing-inspection==0.4.1       
typing_extensions==4.15.0      
tzdata==2025.3
urllib3==2.5.0
uvicorn==0.36.0
```

### Setup Instructions (PyCharm)

1. Open the `c:\MiniProject-2` directory in PyCharm.
2. PyCharm should detect the project and may ask you to create a virtual environment.
3. Select or create a Python virtual environment (e.g., using `.venv`).
4. PyCharm will automatically notify you that `requirements.txt` has unmet dependencies and will prompt you to install them. Click **"Install requirements"** in the top banner.
   - *Alternatively, open the PyCharm terminal and run:*
     `pip install -r requirements.txt`
5. Once installed, run the backend using:
   `uvicorn app.main:app --reload`
