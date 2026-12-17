# BlackBird
Over the air update infrastructure software.

[![BlackBird Frontend Build](https://github.com/ravi688/BlackBird/actions/workflows/frontend-build.yml/badge.svg)](https://github.com/ravi688/BlackBird/actions/workflows/frontend-build.yml)
![GitHub stars](https://img.shields.io/github/stars/ravi688/blackbird?style=social)
![GitHub stars](https://img.shields.io/github/forks/ravi688/blackbird?style=social)
[![GitHub stars](https://img.shields.io/github/issues/ravi688/blackbird?style=social)](https://github.com/ravi688/blackbird/issues)  
[![Project's Website](https://img.shields.io/badge/View%20-Website-665642?style=for-the-badge&logo=link&logoColor=white)](https://blackbird.ravisingh.xyz)

## Environment configuration
Create a `.env` file inside root directory. Put the following values inside it, pleases replace the passwords:
```
ADMIN_USERNAME='admin'
ADMIN_PASSWORD_HASH='example-hash'


POSTGRES_ADMIN_PASSWORD=admin_secret

BLACKBIRD_DB_USER='blackbird'
BLACKBIRD_DB_NAME='blackbird_db'
BLACKBIRD_DB_PASSWORD='secret'

R2_ACCOUNT_ID='your r2 account id'
R2_ACCESS_KEY_ID='your access key id for the r2 instance'
R2_SECRET_ACCESS_KEY='your secret access key id for the r2 instance'
```

For creating the admin password hash (`ADMIN_PASSWORD_HASH`), do this
```
python -c "from pwdlib import PasswordHash; print(PasswordHash.recommended().hash('YourPassword'))"
```
Now after creating the `.env` file, source it:
```
source .env
```

## Database
### Install postgres
```
sudou apt update
sudo apt install postgresql postgresql-contrib
```
### Initialize
```
sudo ./blackbird-db-init.sh
```
OR
```
sudo BLACKBIRD_DB_PASSWORD=override ./blackbird-db-init.sh
```

## Backend
```
cd blackbird/backend
python3 -m venv .python_env
source .python_env/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
You will have swag ui available at `http://localhost:8000/docs'`


## Frontend
```
cd blackbird/frontend/blackbird
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```
> [!NOTE]
> Make sure to run the following commands to build and perform lint checks for any type or semantic errors in your typescript code.
```
npm run build
npm run lint
```

## Docker
```
cd blackbird
docker compose up --build --force-recreate
```
### Cleaning docker volumes
Just in case something goes wrong, do this:
```
docker compose down -v
docker compose up --build --force-recreate
```

## License
MIT
