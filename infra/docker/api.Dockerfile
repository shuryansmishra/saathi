FROM python:3.11-slim
WORKDIR /srv
COPY apps/api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY apps/api .
COPY packages /srv/packages
ENV PYTHONPATH=/srv:/srv/packages
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
