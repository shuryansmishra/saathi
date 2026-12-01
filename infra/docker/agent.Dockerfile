FROM python:3.11-slim
WORKDIR /srv
COPY apps/agent/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY apps/agent .
COPY packages /srv/packages
ENV PYTHONPATH=/srv:/srv/packages
CMD ["python", "bot.py"]
